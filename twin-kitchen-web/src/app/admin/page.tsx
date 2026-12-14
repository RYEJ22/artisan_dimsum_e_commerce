import type { Metadata } from "next";
import type { ReactElement } from "react";
import { AdminDashboardClient } from "@/components/features/admin/admin-dashboard-client";
import { requireAdminSession } from "@/lib/admin/auth";
import { getAdminDashboardData } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin Dapur | Twin Kitchen Taraju",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage(): Promise<ReactElement> {
  const session = await requireAdminSession();
  const initialData = await getAdminDashboardData(session);

  return <AdminDashboardClient initialData={initialData} />;
}
