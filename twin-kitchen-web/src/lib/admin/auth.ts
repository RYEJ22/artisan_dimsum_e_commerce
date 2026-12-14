import "server-only";

import { redirect } from "next/navigation";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AdminSession =
  | { readonly mode: "live"; readonly email: string }
  | { readonly mode: "preview"; readonly email: null };

export function isSupabaseAuthEnabled(): boolean {
  return readOptionalSupabasePublicEnv() !== null;
}

export function hasAdminRole(appMetadata: unknown): boolean {
  return (
    typeof appMetadata === "object" &&
    appMetadata !== null &&
    "role" in appMetadata &&
    appMetadata.role === "admin"
  );
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseAuthEnabled()) {
    return { mode: "preview", email: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !hasAdminRole(user.app_metadata)) {
      return null;
    }

    return {
      mode: "live",
      email: user.email ?? "admin@twinkitchen.id",
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
