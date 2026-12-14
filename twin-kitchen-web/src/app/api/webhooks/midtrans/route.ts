import { NextResponse, type NextRequest } from "next/server";
import { midtransWebhookSchema } from "@/lib/checkout/schema";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { createAdminClient } from "@/lib/supabase/admin";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON webhook payload." },
      { status: 400 },
    );
  }

  const parsed = midtransWebhookSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Malformed Midtrans webhook payload." },
      { status: 400 },
    );
  }

  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  const publicEnv = readOptionalSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serverKey || !publicEnv || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Server payment or database credentials are not configured." },
      { status: 503 },
    );
  }

  const payload = parsed.data;
  const isSignatureValid = verifyMidtransSignature({
    orderId: payload.order_id,
    statusCode: payload.status_code,
    grossAmount: payload.gross_amount,
    signatureKey: payload.signature_key,
    serverKey,
  });

  if (!isSignatureValid) {
    return NextResponse.json(
      { error: "Invalid Midtrans webhook signature." },
      { status: 403 },
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: order, error: fetchError } = await supabaseAdmin
    .from("orders")
    .select("*")
    .eq("order_code", payload.order_id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json(
      { error: "Database lookup failed." },
      { status: 500 },
    );
  }

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const reportedGross = Math.round(Number(payload.gross_amount));
  if (!Number.isFinite(reportedGross) || reportedGross !== order.total_amount) {
    return NextResponse.json(
      { error: "Gross amount mismatch." },
      { status: 400 },
    );
  }

  const transactionStatus = payload.transaction_status.toLowerCase();
  const fraudStatus = payload.fraud_status?.toLowerCase();

  const isPaidStatus =
    transactionStatus === "settlement" ||
    (transactionStatus === "capture" &&
      fraudStatus !== "challenge" &&
      fraudStatus !== "deny");

  if (isPaidStatus) {
    const nextOrderStatus =
      order.order_status === "cancelled" ? "new" : order.order_status;

    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "paid",
        order_status: nextOrderStatus,
        midtrans_transaction_id:
          payload.transaction_id ?? order.midtrans_transaction_id,
      })
      .eq("id", order.id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update paid order." },
        { status: 500 },
      );
    }

    const { error: rpcError } = await supabaseAdmin.rpc("deduct_order_stock", {
      p_order_id: order.id,
    });

    if (rpcError) {
      console.error(
        `[midtrans-webhook] deduct_order_stock error for ${order.order_code}:`,
        rpcError.message,
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (transactionStatus === "expire") {
    if (order.payment_status !== "paid") {
      await supabaseAdmin
        .from("orders")
        .update({
          payment_status: "expired",
          order_status: "cancelled",
          midtrans_transaction_id:
            payload.transaction_id ?? order.midtrans_transaction_id,
        })
        .eq("id", order.id);
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (
    transactionStatus === "cancel" ||
    transactionStatus === "deny" ||
    (transactionStatus === "capture" && fraudStatus === "deny")
  ) {
    if (order.payment_status !== "paid") {
      await supabaseAdmin
        .from("orders")
        .update({
          payment_status: "failed",
          order_status: "cancelled",
          midtrans_transaction_id:
            payload.transaction_id ?? order.midtrans_transaction_id,
        })
        .eq("id", order.id);
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (payload.transaction_id && !order.midtrans_transaction_id) {
    await supabaseAdmin
      .from("orders")
      .update({ midtrans_transaction_id: payload.transaction_id })
      .eq("id", order.id);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
