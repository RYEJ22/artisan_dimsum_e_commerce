import type { ReactElement } from "react";
import { ShieldCheck, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ApprovedReviewItem } from "@/lib/reviews/types";

export interface ReviewCardProps {
  readonly review: ApprovedReviewItem;
  readonly tiltDirection: "left" | "right";
}

function formatReviewDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "Baru saja";
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function ReviewCard({
  review,
  tiltDirection,
}: ReviewCardProps): ReactElement {
  const tiltClass =
    tiltDirection === "left"
      ? "md:-rotate-1 md:hover:rotate-0 md:focus-within:rotate-0 motion-reduce:rotate-0"
      : "md:rotate-1 md:hover:rotate-0 md:focus-within:rotate-0 motion-reduce:rotate-0";

  return (
    <article
      className={`flex w-[min(86vw,340px)] shrink-0 snap-start flex-col justify-between gap-4 rounded-[22px] bg-surface ink-outline p-5 transition-transform duration-150 ease-out ${tiltClass}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5"
            aria-label={`Rating ${review.rating} dari 5 bintang`}
          >
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const isFilled = starIndex <= review.rating;
              return (
                <Star
                  key={starIndex}
                  className={`h-4 w-4 ${
                    isFilled
                      ? "fill-warning text-warning"
                      : "fill-transparent text-border"
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          {review.isVerifiedBuyer ? (
            <Badge variant="success">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Pembeli Terverifikasi
            </Badge>
          ) : null}
        </div>

        <span className="self-start rounded-full border border-ink bg-surface-alt px-3 py-0.5 text-xs font-semibold text-ink">
          {review.productName}
        </span>

        <p className="text-sm leading-6 text-ink">
          &ldquo;{review.comment}&rdquo;
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-between gap-1.5 rounded-[10px] border border-border bg-surface-low px-2.5 py-1.5 text-xs">
            <span className="truncate text-ink-muted">
              {review.tasteMetric1Label}
            </span>
            <span className="shrink-0 font-bold tabular-nums text-ink">
              {review.tasteMetric1Score}/5
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5 rounded-[10px] border border-border bg-surface-low px-2.5 py-1.5 text-xs">
            <span className="truncate text-ink-muted">
              {review.tasteMetric2Label}
            </span>
            <span className="shrink-0 font-bold tabular-nums text-ink">
              {review.tasteMetric2Score}/5
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-display text-sm font-bold text-ink">
            {review.customerName}
          </span>
          <time
            dateTime={review.createdAt}
            className="text-ink-muted tabular-nums"
          >
            {formatReviewDate(review.createdAt)}
          </time>
        </div>
      </div>
    </article>
  );
}
