import type { ReactElement } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { HERO_CONTENT } from "@/components/features/home/home-content";
import { Dimsum3DLoader } from "@/components/features/three/dimsum-3d-loader";
import styles from "./hero-twin-kitchen.module.css";

export function HeroTwinKitchen(): ReactElement {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col items-center gap-5 px-4 pb-12 pt-8 text-center md:gap-6 md:px-6 md:pb-16 md:pt-12">
      <Badge variant="success">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <span>{HERO_CONTENT.halalPill}</span>
      </Badge>

      {/* 3-Layer Editorial Sandwich with interactive 3D Layer 2 */}
      <div className={styles.sandwichStage}>
        <h1 className={`${styles.wordmark} ${styles.wordmarkBack}`}>
          {HERO_CONTENT.brandWordmark}
        </h1>

        <div className={styles.foodLayer}>
          <Dimsum3DLoader variant="hero" />
        </div>

        <span
          aria-hidden="true"
          className={`${styles.wordmark} ${styles.wordmarkFront}`}
        >
          {HERO_CONTENT.brandWordmark}
        </span>
      </div>

      {/* Status pill beneath visual */}
      <div className="inline-flex items-center gap-2 rounded-full border-2 border-charcoal-ink bg-surface px-4 py-1.5 text-xs font-semibold tabular-nums text-ink cartoon-pill-shadow md:px-5 md:py-2 md:text-sm">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
          aria-hidden="true"
        />
        <span>{HERO_CONTENT.statusPill}</span>
      </div>

      <p className="max-w-2xl text-pretty text-sm leading-6 text-ink-muted md:text-base md:leading-7">
        {HERO_CONTENT.subheadline}
      </p>

      <div className="flex w-full max-w-md flex-col gap-3 pt-1 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
        <ButtonLink href="/#menu" variant="secondary" size="lg">
          {HERO_CONTENT.secondaryCta}
        </ButtonLink>
        <ButtonLink href="/#menu" variant="primary" size="lg">
          <span>{HERO_CONTENT.primaryCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </section>
  );
}
