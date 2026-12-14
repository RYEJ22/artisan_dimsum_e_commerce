import type { Metadata } from "next";
import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck, Utensils } from "lucide-react";
import { MENU_CATEGORIES } from "@/components/features/home/home-content";
import { ProductCard } from "@/components/features/menu/product-card";
import { ProductDetailActions } from "@/components/features/menu/product-detail-actions";
import { Badge } from "@/components/ui/badge";
import { getProductBySlug } from "@/lib/data/storefront";

export interface ProductDetailPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProductBySlug(slug);

  if (!result) {
    return {
      title: "Menu Tidak Ditemukan | Twin Kitchen",
      description: "Menu dimsum yang Anda cari tidak tersedia di katalog Twin Kitchen.",
    };
  }

  return {
    title: `${result.product.name} | Twin Kitchen Taraju`,
    description: result.product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps): Promise<ReactElement> {
  const { slug } = await params;
  const result = await getProductBySlug(slug);

  if (!result) {
    notFound();
  }

  const { product, relatedProducts, storeSettings, isSampleData } = result;
  const categoryLabel =
    MENU_CATEGORIES.find((cat) => cat.id === product.category)?.label ??
    "Menu Dimsum";

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6 md:py-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-ink-muted"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-md px-1 font-medium text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          Beranda
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <Link
          href="/#menu"
          className="inline-flex min-h-11 items-center rounded-md px-1 font-medium text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          Menu
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="px-1 font-semibold text-ink">{product.name}</span>
      </nav>

      <section className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
        <div className="md:col-span-6">
          <div className="relative overflow-hidden rounded-[28px] bg-surface-alt ink-outline p-6 md:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <Badge variant="neutral">{categoryLabel}</Badge>
              <div className="flex flex-wrap items-center gap-2">
                {product.highlightBadge ? (
                  <Badge variant="warning">{product.highlightBadge}</Badge>
                ) : null}
                {isSampleData ? (
                  <Badge variant="sample">Data Sampel Pratinjau</Badge>
                ) : null}
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-border bg-surface p-4">
              <Image
                src={product.imagePath}
                alt={product.imageAlt}
                width={720}
                height={540}
                priority
                sizes="(max-width: 768px) 92vw, 540px"
                className="mx-auto h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 md:col-span-6">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-base leading-7 text-ink-muted">
              {product.description}
            </p>
          </div>

          <ProductDetailActions
            product={product}
            whatsappNumber={storeSettings.whatsappNumber}
            operationalHours={storeSettings.operationalHours}
            frozenBatchSchedule={storeSettings.frozenBatchSchedule}
          />
        </div>
      </section>

      <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-[20px] bg-surface-alt/75 ink-outline p-6">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink bg-success-container text-on-success-container">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Komposisi &amp; Bahan Halal
            </h2>
          </div>
          <p className="text-sm leading-6 text-ink-muted">{product.ingredients}</p>
          <p className="rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-xs font-medium text-ink">
            Komitmen Dapur Keluarga Taraju: 100% bahan halal, tanpa babi, tanpa mirin, dan tanpa pengawet kimia.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-[20px] bg-surface-alt/75 ink-outline p-6">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink bg-warning-container text-on-warning-container">
              <Utensils className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Saran Penyajian &amp; Simpan
            </h2>
          </div>
          <p className="text-sm leading-6 text-ink-muted">
            {product.servingSuggestion}
          </p>
          <p className="rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-xs font-medium text-ink">
            Butuh porsi besar untuk acara keluarga, pengajian, atau arisan di Tasikmalaya?{" "}
            <Link
              href="/kontak"
              className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              Konsultasi pesanan acara di sini
            </Link>
            .
          </p>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="mt-14 border-t border-border pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Cocok Dinikmati Bersama
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Lengkapi meja makan keluarga dengan varian favorit lainnya dari Twin Kitchen.
              </p>
            </div>
            <Link
              href="/#menu"
              className="inline-flex min-h-11 items-center rounded-full border border-ink bg-surface px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-alt"
            >
              Lihat Semua Menu
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} compact />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
