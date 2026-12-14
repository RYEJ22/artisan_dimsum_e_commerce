import type { ReactElement } from "react";
import Image from "next/image";
import { Tag } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { PROMO_BUNDLE_CONTENT } from "./home-content";
import { PromoBundleCta } from "./promo-bundle-cta";

export function PromoBundleSection(): ReactElement {
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16">
      <div className="rounded-[24px] bg-warning-container p-6 ink-outline md:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-7">
            <Badge variant="warning">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{PROMO_BUNDLE_CONTENT.badge}</span>
            </Badge>

            <h2 className="font-display text-[28px] font-semibold leading-[34px] text-balance text-ink md:text-[36px] md:leading-[44px]">
              {PROMO_BUNDLE_CONTENT.title}
            </h2>

            <p className="max-w-prose text-sm leading-6 text-ink-muted md:text-base md:leading-7">
              {PROMO_BUNDLE_CONTENT.description}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-semibold tabular-nums text-ink md:text-3xl">
                  {formatRupiah(PROMO_BUNDLE_CONTENT.price)}
                </span>
                <span className="text-sm text-ink-muted line-through tabular-nums">
                  {formatRupiah(PROMO_BUNDLE_CONTENT.compareAtPrice)}
                </span>
              </div>
              <PromoBundleCta />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-surface ink-outline">
              <Image
                src="/images/hero-dimsum.png"
                alt="Paket Hemat Keluarga Twin Kitchen isi 24 pcs dimsum dengan chili oil"
                fill
                sizes="(max-width: 1024px) 92vw, 440px"
                className="object-contain p-4"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
