import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

export interface MidtransSnapItemInput {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly quantity: number;
}

export interface CreateMidtransSnapInput {
  readonly orderCode: string;
  readonly grossAmount: number;
  readonly shippingZoneName: string;
  readonly shippingFee: number;
  readonly customerName: string;
  readonly customerWhatsapp: string;
  readonly shippingAddress: string;
  readonly finishUrl: string;
  readonly items: readonly MidtransSnapItemInput[];
}

export interface CreateMidtransSnapResult {
  readonly token: string;
  readonly redirectUrl: string;
}

export interface VerifyMidtransSignatureInput {
  readonly orderId: string;
  readonly statusCode: string;
  readonly grossAmount: string;
  readonly signatureKey: string;
  readonly serverKey: string;
}

export function isMidtransConfigured(): boolean {
  const key = process.env.MIDTRANS_SERVER_KEY;
  return typeof key === "string" && key.trim().length > 0;
}

function getMidtransSnapApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

function truncateMidtransName(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 50) {
    return trimmed;
  }
  return `${trimmed.slice(0, 47)}...`;
}

export async function createMidtransSnapTransaction(
  input: CreateMidtransSnapInput,
): Promise<CreateMidtransSnapResult> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    throw new Error("Missing MIDTRANS_SERVER_KEY environment variable.");
  }

  const itemDetails = input.items.map((item) => ({
    id: item.id,
    price: item.price,
    quantity: item.quantity,
    name: truncateMidtransName(item.name),
  }));

  if (input.shippingFee > 0) {
    itemDetails.push({
      id: "SHIPPING",
      price: input.shippingFee,
      quantity: 1,
      name: truncateMidtransName(`Ongkir: ${input.shippingZoneName}`),
    });
  }

  const payload = {
    transaction_details: {
      order_id: input.orderCode,
      gross_amount: input.grossAmount,
    },
    item_details: itemDetails,
    customer_details: {
      first_name: input.customerName.slice(0, 50),
      phone: input.customerWhatsapp,
      shipping_address: {
        first_name: input.customerName.slice(0, 50),
        phone: input.customerWhatsapp,
        address: input.shippingAddress.slice(0, 200),
      },
    },
    callbacks: {
      finish: input.finishUrl,
      error: input.finishUrl,
      pending: input.finishUrl,
    },
  };

  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
  const response = await fetch(
    `${getMidtransSnapApiBaseUrl()}/snap/v1/transactions`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    },
  );

  const rawBody: unknown = await response.json().catch(() => null);

  if (!response.ok || !rawBody || typeof rawBody !== "object") {
    throw new Error(
      `Midtrans Snap API request failed with status ${response.status}.`,
    );
  }

  const token =
    "token" in rawBody && typeof rawBody.token === "string"
      ? rawBody.token
      : "";
  const redirectUrl =
    "redirect_url" in rawBody && typeof rawBody.redirect_url === "string"
      ? rawBody.redirect_url
      : "";

  if (!token) {
    throw new Error("Midtrans Snap response did not contain a snap token.");
  }

  return { token, redirectUrl };
}

export function verifyMidtransSignature({
  orderId,
  statusCode,
  grossAmount,
  signatureKey,
  serverKey,
}: VerifyMidtransSignatureInput): boolean {
  if (!orderId || !statusCode || !grossAmount || !serverKey) {
    return false;
  }

  if (!/^[a-fA-F0-9]{128}$/.test(signatureKey)) {
    return false;
  }

  const expectedHex = createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedHex, "hex");
  const actualBuffer = Buffer.from(signatureKey.toLowerCase(), "hex");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}
