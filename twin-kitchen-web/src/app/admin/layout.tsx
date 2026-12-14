import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";

export const metadata: Metadata = {
  title: "Panel Admin Dapur | Twin Kitchen",
  robots: {
    index: false,
    follow: false,
  },
};

export interface AdminLayoutProps {
  readonly children: ReactNode;
}

export default function AdminLayout({
  children,
}: AdminLayoutProps): ReactElement {
  return <div className="min-h-dvh bg-surface text-ink">{children}</div>;
}
