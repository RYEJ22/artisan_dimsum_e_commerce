"use client";

import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export interface NavItem {
  readonly href: string;
  readonly label: string;
}

export interface MobileNavDrawerProps {
  readonly items: readonly NavItem[];
}

export function MobileNavDrawer({ items }: MobileNavDrawerProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!isOpen && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka menu navigasi"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-low text-ink ink-outline transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setIsOpen(false);
          }
        }}
        className="m-0 mr-auto h-dvh max-h-none w-72 border-0 border-r border-ink bg-surface p-0 text-ink backdrop:bg-ink/45"
      >
        <div className="flex h-full flex-col gap-6 p-6">
          <header className="flex items-center justify-between border-b border-border pb-4">
            <h2 id={titleId} className="font-display text-xl font-semibold text-ink">
              Twin Kitchen
            </h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup menu navigasi"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface ink-outline text-ink hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          <nav aria-label="Navigasi mobile" className="flex flex-col gap-2">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-11 items-center rounded-xl px-3 font-display text-lg font-medium text-ink transition-colors duration-150 hover:bg-surface-alt"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <p className="mt-auto text-xs leading-5 text-ink-muted">
            Dapur Keluarga Kecamatan Taraju, Kabupaten Tasikmalaya 46474. 100% bahan halal, tanpa babi, tanpa mirin, tanpa pengawet.
          </p>
        </div>
      </dialog>
    </>
  );
}
