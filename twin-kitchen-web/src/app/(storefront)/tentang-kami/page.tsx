import type { Metadata } from "next";
import type { ReactElement } from "react";
import {
  ArrowRight,
  Flame,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Snowflake,
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import {
  ABOUT_HALAL_PILLARS,
  ABOUT_HERO_CONTENT,
  ABOUT_LOGISTICS_CARDS,
} from "@/components/features/about/about-content";
import { Dimsum3DLoader } from "@/components/features/three/dimsum-3d-loader";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Cerita dapur keluarga Twin Kitchen di Taraju, Tasikmalaya. Dimsum buatan tangan setiap pagi dengan 100% bahan halal, tanpa babi, tanpa mirin, dan tanpa pengawet.",
};

function PillarIcon({ pillarKey }: { readonly pillarKey: string }): ReactElement {
  if (pillarKey === "source") {
    return <Leaf className="h-6 w-6" aria-hidden="true" />;
  }
  if (pillarKey === "pure") {
    return <ShieldCheck className="h-6 w-6" aria-hidden="true" />;
  }
  return <Utensils className="h-6 w-6" aria-hidden="true" />;
}

export default function TentangKamiPage(): ReactElement {
  return (
    <>
      {/* Hero Story Split */}
      <section className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col items-start gap-4 lg:col-span-6">
            <Badge variant="success">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ABOUT_HERO_CONTENT.badge}</span>
            </Badge>

            <h1 className="font-display text-3xl font-bold leading-tight text-balance text-ink md:text-[52px] md:leading-[58px]">
              {ABOUT_HERO_CONTENT.headline}
            </h1>

            <p className="max-w-prose text-pretty text-sm leading-6 text-ink-muted md:text-base md:leading-7">
              {ABOUT_HERO_CONTENT.description}
            </p>

            <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row sm:items-center">
              <ButtonLink href="/#menu" variant="primary" size="lg">
                <span>{ABOUT_HERO_CONTENT.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/kontak" variant="secondary" size="lg">
                {ABOUT_HERO_CONTENT.secondaryCta}
              </ButtonLink>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 lg:col-span-6">
            <div className="h-[340px] w-full sm:h-[420px] lg:h-[460px]">
              <Dimsum3DLoader variant="about" />
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-surface px-4 py-2 text-xs font-semibold text-ink ink-outline md:px-5 md:text-sm">
              <span className="inline-flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <span>{ABOUT_HERO_CONTENT.stageCaption}</span>
              </span>
              <Badge variant="warning">{ABOUT_HERO_CONTENT.stageTag}</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pilar Bahan Halal & Dapur Bersih */}
      <section className="border-y border-ink bg-surface-low py-12 md:py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 md:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-[28px] font-semibold leading-[34px] text-balance text-ink md:text-[36px] md:leading-[44px]">
              {ABOUT_HALAL_PILLARS.title}
            </h2>
            <p className="mt-2 text-pretty text-sm leading-6 text-ink-muted md:text-base md:leading-7">
              {ABOUT_HALAL_PILLARS.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {ABOUT_HALAL_PILLARS.items.map((item) => {
              const iconToneClass =
                item.tone === "success"
                  ? "bg-success-container text-on-success-container"
                  : item.tone === "warning"
                    ? "bg-warning-container text-on-warning-container"
                    : "bg-accent-container text-on-accent-container";

              return (
                <article
                  key={item.key}
                  className="flex h-full flex-col gap-3 rounded-[20px] bg-surface p-6 ink-outline"
                >
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-full ink-outline ${iconToneClass}`}
                  >
                    <PillarIcon pillarKey={item.key} />
                  </span>
                  <h3 className="font-display text-xl font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-pretty text-sm leading-6 text-ink-muted">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pengiriman D2C Taraju & Luar Kota */}
      <section className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-12 md:px-6 md:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-[28px] font-semibold leading-[34px] text-balance text-ink md:text-[36px] md:leading-[44px]">
              {ABOUT_LOGISTICS_CARDS.title}
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-ink-muted md:text-base">
              {ABOUT_LOGISTICS_CARDS.subtitle}
            </p>
          </div>
          <Badge variant="neutral">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Kec. Taraju, Kab. Tasikmalaya 46474</span>
          </Badge>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {ABOUT_LOGISTICS_CARDS.items.map((card, idx) => (
            <article
              key={card.badge}
              className="flex h-full flex-col gap-3 rounded-[20px] bg-surface-alt/75 p-6 ink-outline"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant={idx === 0 ? "warning" : "success"}>
                  {idx === 0 ? (
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{card.badge}</span>
                </Badge>
              </div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {card.title}
              </h3>
              <p className="text-pretty text-sm leading-6 text-ink-muted">
                {card.description}
              </p>
            </article>
          ))}
        </div>

        <div className="flex justify-start pt-2">
          <ButtonLink href="/#menu" variant="primary" size="lg">
            <span>Pesan Dimsum Sekarang</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
