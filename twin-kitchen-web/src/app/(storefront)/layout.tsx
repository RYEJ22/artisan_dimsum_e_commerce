import type { ReactElement, ReactNode } from "react";
import { CartDrawer } from "@/components/features/cart/cart-drawer";
import { MobileStickyCartBar } from "@/components/features/layout/mobile-sticky-cart-bar";
import { SiteFooter } from "@/components/features/layout/site-footer";
import { SiteHeader } from "@/components/features/layout/site-header";

export interface StorefrontLayoutProps {
  readonly children: ReactNode;
}

export default function StorefrontLayout({
  children,
}: StorefrontLayoutProps): ReactElement {
  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <MobileStickyCartBar />
    </div>
  );
}
