import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";
import { Fredoka, Space_Mono, Spline_Sans } from "next/font/google";
import { CartProvider } from "@/components/features/cart/cart-provider";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const splineSans = Spline_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-spline-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Twin Kitchen — Dimsum Keluarga Taraju",
    template: "%s | Twin Kitchen",
  },
  description:
    "Gigitan Hangat, Bahagia Sekeluarga. Dimsum buatan tangan setiap pagi dari dapur keluarga di Taraju, Tasikmalaya dengan 100% bahan halal, siap santap & frozen vakum.",
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): ReactElement {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${splineSans.variable} ${spaceMono.variable}`}
    >
      <body className="min-h-dvh bg-surface font-sans text-ink antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
