import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Leaf } from "lucide-react";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";
import { BRAND_STORY_CONTENT } from "./home-content";

export function BrandStorySection(): ReactElement {
  return (
    <section
      id="tentang-kami"
      className="border-y border-ink bg-surface-low py-12 md:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <TwinDumplingsMark size={34} />
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Dapur Keluarga Taraju
              </span>
            </div>

            <h2 className="font-display text-[28px] font-semibold leading-[34px] text-balance text-ink md:text-[36px] md:leading-[44px]">
              {BRAND_STORY_CONTENT.heading}
            </h2>

            <p className="max-w-prose text-pretty text-sm leading-6 text-ink-muted md:text-base md:leading-7">
              {BRAND_STORY_CONTENT.body}
            </p>

            <div className="pt-1">
              <Link
                href="/tentang-kami"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-ink ink-outline transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                <span>Baca Cerita Lengkap</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="flex flex-col gap-4 rounded-[20px] bg-surface p-6 ink-outline">
              <div className="flex items-center gap-2.5">
                <Leaf className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-ink">
                  {BRAND_STORY_CONTENT.halalTitle}
                </h3>
              </div>

              <ul className="flex flex-col gap-3">
                {BRAND_STORY_CONTENT.points.map((point) => (
                  <li key={point.title} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <span className="text-sm leading-6 text-ink-muted">
                      <strong className="font-semibold text-ink">
                        {point.title}:
                      </strong>{" "}
                      {point.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
