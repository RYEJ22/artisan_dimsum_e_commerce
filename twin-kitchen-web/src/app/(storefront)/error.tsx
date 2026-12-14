"use client";

import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";

export interface StorefrontErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function StorefrontError({
  reset,
}: StorefrontErrorProps): ReactElement {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">
        Halaman sedang terkendala
      </h1>
      <p className="text-sm leading-6 text-ink-muted">
        Maaf, terjadi kendala saat memuat katalog Twin Kitchen. Silakan muat ulang halaman ini.
      </p>
      <Button variant="primary" onClick={reset}>
        Coba Muat Ulang
      </Button>
    </section>
  );
}
