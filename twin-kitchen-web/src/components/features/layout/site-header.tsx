import type { ReactElement } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";
import { CartTriggerButton } from "./cart-trigger-button";
import { MobileNavDrawer, type NavItem } from "./mobile-nav-drawer";

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/#menu", label: "Menu" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/kontak", label: "Kontak" },
];

export function SiteHeader(): ReactElement {
  return (
    <header className="sticky top-3 z-40 px-4 md:top-4 md:px-6 pointer-events-none">
      <div className="pointer-events-auto mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 rounded-full border-2 border-charcoal-ink bg-surface px-3.5 cartoon-pill-shadow md:px-6">
        <div className="flex items-center gap-2">
          <MobileNavDrawer items={NAV_ITEMS} />
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-full px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <TwinDumplingsMark
              size={36}
              className="transition-transform duration-150 ease-out group-hover:-translate-y-0.5"
            />
            <div className="flex flex-col">
              <span className="font-title text-lg font-semibold leading-none text-ink md:text-xl">
                Twin Kitchen
              </span>
              <span className="hidden text-xs font-medium text-ink-muted sm:block">
                Dimsum Keluarga Taraju
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <CartTriggerButton />
          <ButtonLink href="/#menu" variant="primary" size="md" className="hidden sm:inline-flex">
            Pesan Sekarang
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
