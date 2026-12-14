"use client";

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { CheckCircle2, Star, X } from "lucide-react";
import { submitReviewAction } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import {
  INITIAL_SUBMIT_REVIEW_STATE,
  type ReviewProductOption,
} from "@/lib/reviews/types";
import styles from "./review-drawer.module.css";

export interface ReviewFormDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly productOptions: readonly ReviewProductOption[];
}

export function ReviewFormDrawer({
  isOpen,
  onClose,
  productOptions,
}: ReviewFormDrawerProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  const [state, formAction, isPending] = useActionState(
    submitReviewAction,
    INITIAL_SUBMIT_REVIEW_STATE,
  );
  const [rating, setRating] = useState<number>(5);
  const [tasteMetric1Score, setTasteMetric1Score] = useState<number>(5);
  const [tasteMetric2Score, setTasteMetric2Score] = useState<number>(5);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!isOpen && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className={styles.drawer}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-ink bg-surface-low px-5 py-4">
          <div className="flex items-center gap-2">
            <Star
              className="h-5 w-5 fill-warning text-warning"
              aria-hidden="true"
            />
            <h2
              id={titleId}
              className="font-display text-xl font-semibold text-ink"
            >
              Beri Rating &amp; Ulasan
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel tulis ulasan"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface ink-outline text-ink transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <form
          action={formAction}
          className="flex flex-1 flex-col justify-between gap-5 overflow-y-auto p-5"
        >
          <div className="flex flex-col gap-4">
            {/* Hidden anti-spam honeypot field */}
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only"
            />

            <input type="hidden" name="rating" value={rating} />
            <input
              type="hidden"
              name="tasteMetric1Label"
              value="Tekstur & Isian"
            />
            <input
              type="hidden"
              name="tasteMetric1Score"
              value={tasteMetric1Score}
            />
            <input
              type="hidden"
              name="tasteMetric2Label"
              value="Rasa & Aroma"
            />
            <input
              type="hidden"
              name="tasteMetric2Score"
              value={tasteMetric2Score}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-product"
                className="text-sm font-semibold text-ink"
              >
                Menu yang Dinilai
              </label>
              <select
                id="review-product"
                name="productId"
                defaultValue={productOptions[0]?.id ?? ""}
                aria-invalid={Boolean(state.fieldErrors?.productId)}
                className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                {productOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
              {state.fieldErrors?.productId ? (
                <p className="text-xs font-medium text-danger">
                  {state.fieldErrors.productId}
                </p>
              ) : null}
            </div>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="text-sm font-semibold text-ink">
                Rating Keseluruhan
              </legend>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => {
                  const isActive = value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`Beri ${value} bintang`}
                      aria-pressed={rating === value}
                      onClick={() => setRating(value)}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        isActive
                          ? "border-ink bg-warning-container"
                          : "border-border bg-surface hover:border-ink"
                      }`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          isActive
                            ? "fill-warning text-warning"
                            : "fill-transparent text-ink-muted"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-sm font-semibold tabular-nums text-ink">
                  {rating}/5
                </span>
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="review-customer-name"
                  className="text-sm font-semibold text-ink"
                >
                  Nama Anda
                </label>
                <input
                  id="review-customer-name"
                  name="customerName"
                  type="text"
                  required
                  placeholder="Contoh: Teh Rina"
                  aria-invalid={Boolean(state.fieldErrors?.customerName)}
                  className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                />
                {state.fieldErrors?.customerName ? (
                  <p className="text-xs font-medium text-danger">
                    {state.fieldErrors.customerName}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="review-order-code"
                  className="text-sm font-semibold text-ink"
                >
                  Kode Pesanan (Opsional)
                </label>
                <input
                  id="review-order-code"
                  name="orderCode"
                  type="text"
                  placeholder="TK-2026-AB12"
                  aria-invalid={Boolean(state.fieldErrors?.orderCode)}
                  className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 font-mono text-sm uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                />
                {state.fieldErrors?.orderCode ? (
                  <p className="text-xs font-medium text-danger">
                    {state.fieldErrors.orderCode}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-[16px] border border-border bg-surface-alt/70 p-3.5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Tekstur &amp; Isian ({tasteMetric1Score}/5)
                </span>
                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      aria-pressed={tasteMetric1Score === score}
                      onClick={() => setTasteMetric1Score(score)}
                      className={`inline-flex h-11 min-w-9 flex-1 items-center justify-center rounded-lg border text-xs font-bold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        tasteMetric1Score === score
                          ? "border-ink bg-ink text-surface"
                          : "border-border bg-surface text-ink hover:border-ink"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Rasa &amp; Aroma ({tasteMetric2Score}/5)
                </span>
                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      aria-pressed={tasteMetric2Score === score}
                      onClick={() => setTasteMetric2Score(score)}
                      className={`inline-flex h-11 min-w-9 flex-1 items-center justify-center rounded-lg border text-xs font-bold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        tasteMetric2Score === score
                          ? "border-ink bg-ink text-surface"
                          : "border-border bg-surface text-ink hover:border-ink"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-comment"
                className="text-sm font-semibold text-ink"
              >
                Ceritakan Pengalaman Rasa
              </label>
              <textarea
                id="review-comment"
                name="comment"
                rows={4}
                required
                placeholder="Contoh: Siomay ayam udangnya kerasa banget dagingnya, kulitnya lembut dan chili oilnya wangi pas buat keluarga."
                aria-invalid={Boolean(state.fieldErrors?.comment)}
                className="w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-3 text-sm leading-6 text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
              {state.fieldErrors?.comment ? (
                <p className="text-xs font-medium text-danger">
                  {state.fieldErrors.comment}
                </p>
              ) : null}
            </div>

            {state.status === "success" ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded-[14px] border border-success bg-success-container p-3.5 text-xs leading-5 text-on-success-container"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p className="font-medium">{state.message}</p>
              </div>
            ) : null}

            {state.status === "error" && state.message ? (
              <div
                role="alert"
                className="rounded-[14px] border border-danger bg-danger-container p-3.5 text-xs font-medium leading-5 text-on-danger-container"
              >
                {state.message}
              </div>
            ) : null}
          </div>

          <div className="border-t border-border pt-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isPending}
            >
              {isPending ? "Mengirim Ulasan..." : "Kirim Ulasan"}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
