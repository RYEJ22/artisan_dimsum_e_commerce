import type { Metadata } from "next";
import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/features/admin/admin-login-form";
import { getAdminSession, isSupabaseAuthEnabled } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin Dapur | Twin Kitchen",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage(): Promise<ReactElement> {
  const supabaseEnabled = isSupabaseAuthEnabled();

  if (supabaseEnabled) {
    const existingSession = await getAdminSession();
    if (existingSession) {
      redirect("/admin");
    }
  }

  return <AdminLoginForm isSupabaseEnabled={supabaseEnabled} />;
}
