"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogIn } from "lucide-react";
import { signInAdminAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";

export interface AdminLoginFormProps {
  readonly isSupabaseEnabled: boolean;
}

export function AdminLoginForm({
  isSupabaseEnabled,
}: AdminLoginFormProps): ReactElement {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    setIsPending(true);

    try {
      const result = await signInAdminAction({ email, password });
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kendala saat masuk. Silakan coba lagi.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
      <div className="flex flex-col gap-6 rounded-[28px] bg-surface-alt/85 ink-outline p-6 md:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <TwinDumplingsMark size={56} />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold text-ink">
              Masuk Panel Admin Dapur
            </h1>
            <p className="text-sm text-ink-muted">
              Khusus pengelola dapur Twin Kitchen Kecamatan Taraju.
            </p>
          </div>
          {!isSupabaseEnabled ? (
            <Badge variant="sample">Mode Pratinjau (Auth Ditunda)</Badge>
          ) : null}
        </div>

        {!isSupabaseEnabled ? (
          <div className="flex flex-col gap-4 rounded-[18px] border-[1.5px] border-ink bg-warning-container p-5 text-sm leading-6 text-on-warning-container">
            <p>
              Autentikasi Supabase belum diaktifkan karena variabel{" "}
              <code className="font-mono text-xs font-semibold">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              belum disetel. Anda bisa langsung melihat dan menguji antarmuka Panel Admin dalam Mode Pratinjau.
            </p>

            <div className="flex flex-col gap-2.5">
              <ButtonLink href="/admin" variant="primary" size="lg" fullWidth>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Masuk Mode Pratinjau Admin</span>
              </ButtonLink>
              <ButtonLink href="/" variant="secondary" size="md" fullWidth>
                <span>Kembali ke Beranda</span>
              </ButtonLink>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-login-email"
                className="text-sm font-semibold text-ink"
              >
                Email Admin
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@twinkitchen.id"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-login-password"
                className="text-sm font-semibold text-ink"
              >
                Kata Sandi
              </label>
              <input
                id="admin-login-password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
            </div>

            {errorMessage ? (
              <p
                role="alert"
                className="rounded-[12px] border border-danger bg-danger-container px-3.5 py-2.5 text-xs font-medium text-on-danger-container"
              >
                {errorMessage}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isPending}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{isPending ? "Memverifikasi..." : "Masuk ke Panel"}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
