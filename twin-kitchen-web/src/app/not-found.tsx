import type { ReactElement } from "react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound(): ReactElement {
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-lg flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <span className="font-mono text-sm text-ink-muted">404</span>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Halaman tidak ditemukan
      </h1>
      <p className="text-sm leading-6 text-ink-muted">
        Menu atau halaman yang Anda cari mungkin sudah dipindahkan. Yuk kembali ke beranda Twin Kitchen.
      </p>
      <ButtonLink href="/" variant="primary">
        Kembali ke Beranda
      </ButtonLink>
    </main>
  );
}
