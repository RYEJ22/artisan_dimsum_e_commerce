"use client";

import { useRef, useState, type ReactElement } from "react";
import { ChevronLeft, ChevronRight, MessageSquarePlus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type {
  ReviewProductOption,
  ReviewsSummaryData,
} from "@/lib/reviews/types";
import { ReviewCard } from "./review-card";
import { ReviewFormDrawer } from "./review-form-drawer";

export interface ReviewsSectionProps {
  readonly summary: ReviewsSummaryData;
  readonly productOptions: readonly ReviewProductOption[];
}

type ReviewFilterId =
  | "all"
  | "siomay-ayam-udang"
  | "hakau-udang-utuh"
  | "lumpia-kulit-tahu"
  | "chili-oil-toples-150g";

const REVIEW_FILTER_CHIPS: readonly {
  readonly id: ReviewFilterId;
  readonly label: string;
  readonly dotClass?: string;
}[] = [
  { id: "all", label: "Semua" },
  {
    id: "siomay-ayam-udang",
    label: "Siomay Ayam",
    dotClass: "bg-warning",
  },
  {
    id: "hakau-udang-utuh",
    label: "Hakau Udang",
    dotClass: "bg-accent",
  },
  {
    id: "lumpia-kulit-tahu",
    label: "Lumpia Tahu",
    dotClass: "bg-success",
  },
  {
    id: "chili-oil-toples-150g",
    label: "Chili Oil",
    dotClass: "bg-danger",
  },
];

export function ReviewsSection({
  summary,
  productOptions,
}: ReviewsSectionProps): ReactElement {
  const [selectedFilter, setSelectedFilter] = useState<ReviewFilterId>("all");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const filteredReviews =
    selectedFilter === "all"
      ? summary.reviews
      : summary.reviews.filter(
          (review) => review.productSlug === selectedFilter,
        );

  function scrollTrack(direction: -1 | 1): void {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const distance = Math.max(280, Math.round(track.clientWidth * 0.78));
    track.scrollBy({
      left: direction * distance,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section
      id="ulasan"
      aria-labelledby="reviews-heading"
      className="border-t-2 border-charcoal-ink bg-surface-container-low py-16"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 md:px-6">
        {/* Header Section */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 self-start rounded-full border-2 border-charcoal-ink bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink cartoon-pill-shadow">
              <Star
                className="h-4 w-4 fill-warning text-warning"
                aria-hidden="true"
              />
              {summary.averageRating !== null && summary.totalCount > 0 ? (
                <span className="tabular-nums">
                  {summary.averageRating.toFixed(1)} / 5.0 · {summary.totalCount}{" "}
                  ulasan terverifikasi
                </span>
              ) : (
                <span>Belum ada ulasan · Jadilah yang pertama</span>
              )}
            </div>

            <h2
              id="reviews-heading"
              className="font-headline text-3xl font-bold leading-tight text-ink sm:text-4xl"
            >
              Ulasan &amp; Rating Pelanggan
            </h2>
            <p className="max-w-xl text-sm leading-6 text-ink-muted sm:text-base">
              Cerita jujur dari keluarga di Taraju dan pelanggan luar kota setelah mencicipi dimsum hangat serta kemasan frozen Twin Kitchen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {filteredReviews.length > 1 ? (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Geser ulasan ke kiri"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal-ink bg-surface text-ink cartoon-pill-shadow transition-colors hover:bg-warning-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(1)}
                  aria-label="Geser ulasan ke kanan"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal-ink bg-surface text-ink cartoon-pill-shadow transition-colors hover:bg-warning-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <Button
              variant="primary"
              size="md"
              onClick={() => setIsDrawerOpen(true)}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>Beri Rating</span>
            </Button>
          </div>
        </div>

        {/* Filter Chips */}
        <div
          role="group"
          aria-label="Filter ulasan berdasarkan menu"
          className="flex flex-wrap items-center gap-2"
        >
          {REVIEW_FILTER_CHIPS.map((chip) => {
            const isSelected = selectedFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedFilter(chip.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-charcoal-ink px-4 py-2 text-xs font-semibold cartoon-pill-shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:text-sm ${
                  isSelected
                    ? "bg-charcoal-ink text-surface"
                    : "bg-surface text-ink hover:bg-surface-container"
                }`}
              >
                {chip.dotClass ? (
                  <span
                    className={`h-2.5 w-2.5 rounded-full border border-ink ${chip.dotClass}`}
                    aria-hidden="true"
                  />
                ) : null}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontal Rolling Cards or Empty State */}
        {summary.totalCount === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-[24px] border-2 border-charcoal-ink bg-surface p-8 text-center cartoon-card-shadow md:p-10">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-ink bg-warning-container text-ink">
              <Star
                className="h-6 w-6 fill-warning text-warning"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="font-display text-xl font-bold text-ink">
                Belum Ada Ulasan yang Dipublikasikan
              </h3>
              <p className="max-w-md text-sm leading-6 text-ink-muted">
                Rating rata-rata dan ulasan hanya dihitung dari masukan pelanggan yang sudah disetujui. Sudah mencicipi dimsum kami? Bagikan kesan Anda sekarang!
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsDrawerOpen(true)}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>Beri Rating Sekarang</span>
            </Button>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[20px] border border-border bg-surface p-8 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              Belum ada ulasan untuk kategori menu ini
            </p>
            <p className="text-sm text-ink-muted">
              Pilih filter &ldquo;Semua&rdquo; atau jadilah yang pertama memberi rating untuk menu ini.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSelectedFilter("all")}
              >
                Tampilkan Semua Ulasan
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsDrawerOpen(true)}
              >
                Beri Rating
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              ref={trackRef}
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto no-scrollbar px-2 py-6"
            >
              {filteredReviews.map((review, index) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  tiltDirection={index % 2 === 0 ? "left" : "right"}
                />
              ))}
            </div>

            {filteredReviews.length > 1 ? (
              <div className="flex items-center justify-end gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={() => scrollTrack(-1)}
                  aria-label="Geser ulasan ke kiri"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal-ink bg-surface text-ink cartoon-pill-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(1)}
                  aria-label="Geser ulasan ke kanan"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-charcoal-ink bg-surface text-ink cartoon-pill-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <ReviewFormDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        productOptions={productOptions}
      />
    </section>
  );
}
