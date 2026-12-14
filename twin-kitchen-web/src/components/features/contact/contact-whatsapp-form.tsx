"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { CheckCircle2, ExternalLink, MessageCircle } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/format";
import {
  CONTACT_INQUIRY_TOPICS,
  type ContactInquiryTopic,
} from "./contact-content";

const TOPIC_VALUES: readonly [ContactInquiryTopic, ...ContactInquiryTopic[]] = [
  "acara_keluarga",
  "batch_frozen",
  "pickup_taraju",
  "lainnya",
];

const contactFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter agar tim kami mudah menyapa."),
  whatsapp: z
    .string()
    .trim()
    .regex(
      /^(\+62|62|0)8[1-9][0-9]{6,11}$/,
      "Masukkan nomor WhatsApp Indonesia aktif (contoh: 081234567890).",
    ),
  topic: z.enum(TOPIC_VALUES),
  message: z
    .string()
    .trim()
    .min(10, "Tulis pesan atau perkiraan porsi minimal 10 karakter.")
    .max(500, "Pesan maksimal 500 karakter."),
});

interface FieldErrors {
  readonly customerName?: string;
  readonly whatsapp?: string;
  readonly message?: string;
}

export interface ContactWhatsappFormProps {
  readonly storeWhatsappNumber: string;
}

export function ContactWhatsappForm({
  storeWhatsappNumber,
}: ContactWhatsappFormProps): ReactElement {
  const [customerName, setCustomerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [topic, setTopic] = useState<ContactInquiryTopic>("acara_keluarga");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSubmittedUrl(null);

    const parsed = contactFormSchema.safeParse({
      customerName,
      whatsapp,
      topic,
      message,
    });

    if (!parsed.success) {
      let nextCustomerNameError: string | undefined;
      let nextWhatsappError: string | undefined;
      let nextMessageError: string | undefined;

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "customerName" && !nextCustomerNameError) {
          nextCustomerNameError = issue.message;
        } else if (field === "whatsapp" && !nextWhatsappError) {
          nextWhatsappError = issue.message;
        } else if (field === "message" && !nextMessageError) {
          nextMessageError = issue.message;
        }
      }

      setErrors({
        ...(nextCustomerNameError ? { customerName: nextCustomerNameError } : {}),
        ...(nextWhatsappError ? { whatsapp: nextWhatsappError } : {}),
        ...(nextMessageError ? { message: nextMessageError } : {}),
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const topicLabel =
      CONTACT_INQUIRY_TOPICS.find((item) => item.value === parsed.data.topic)
        ?.label ?? "Pertanyaan Umum";

    const composedMessage = [
      `Halo Twin Kitchen! Saya *${parsed.data.customerName}* (${parsed.data.whatsapp}).`,
      `Keperluan: ${topicLabel}`,
      `Pesan: ${parsed.data.message}`,
    ].join("\n");

    const whatsappUrl = buildWhatsAppUrl(storeWhatsappNumber, composedMessage);
    setSubmittedUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setIsSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-[24px] bg-surface-alt/75 ink-outline p-6 md:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-2xl font-bold text-ink">
          Konsultasi Pesanan &amp; Acara Keluarga
        </h2>
        <p className="text-sm leading-6 text-ink-muted">
          Isi detail keperluan Anda untuk arisan, pengajian, atau pengiriman batch frozen. Klik kirim untuk langsung menyusun pesan ke WhatsApp dapur kami.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-name"
            className="text-sm font-semibold text-ink"
          >
            Nama Lengkap
          </label>
          <input
            id="contact-name"
            name="customerName"
            type="text"
            autoComplete="name"
            placeholder="Contoh: Teh Rina"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            aria-invalid={Boolean(errors.customerName)}
            aria-describedby={
              errors.customerName ? "contact-name-error" : undefined
            }
            className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          />
          {errors.customerName ? (
            <p
              id="contact-name-error"
              className="text-xs font-medium text-danger"
            >
              {errors.customerName}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-whatsapp"
            className="text-sm font-semibold text-ink"
          >
            Nomor WhatsApp Aktif
          </label>
          <input
            id="contact-whatsapp"
            name="whatsapp"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="081234567890"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            aria-invalid={Boolean(errors.whatsapp)}
            aria-describedby={
              errors.whatsapp ? "contact-whatsapp-error" : undefined
            }
            className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          />
          {errors.whatsapp ? (
            <p
              id="contact-whatsapp-error"
              className="text-xs font-medium text-danger"
            >
              {errors.whatsapp}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-topic" className="text-sm font-semibold text-ink">
          Keperluan
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={topic}
          onChange={(event) =>
            setTopic(event.target.value as ContactInquiryTopic)
          }
          className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {CONTACT_INQUIRY_TOPICS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="contact-message"
          className="text-sm font-semibold text-ink"
        >
          Detail Pesanan atau Pertanyaan
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          placeholder="Contoh: Mau pesan 5 Paket Keluarga kukus untuk acara arisan hari Minggu jam 10 pagi di Kecamatan Taraju."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className="w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-3 text-sm leading-6 text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        />
        {errors.message ? (
          <p
            id="contact-message-error"
            className="text-xs font-medium text-danger"
          >
            {errors.message}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        disabled={isSubmitting}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span>
          {isSubmitting ? "Menyiapkan WhatsApp..." : "Kirim Pesan via WhatsApp"}
        </span>
      </Button>

      {submittedUrl ? (
        <div
          role="status"
          className="flex flex-col gap-2.5 rounded-[16px] border border-success bg-success-container p-4 text-sm text-on-success-container"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="font-medium">
              Draft pesan WhatsApp untuk Twin Kitchen sudah siap. Jika tab WhatsApp tidak terbuka otomatis, silakan tekan tautan berikut:
            </p>
          </div>
          <a
            href={submittedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-ink bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt"
          >
            <span>Buka Chat WhatsApp Sekarang</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </form>
  );
}
