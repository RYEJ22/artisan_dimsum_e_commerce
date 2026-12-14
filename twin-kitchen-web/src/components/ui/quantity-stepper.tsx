"use client";

import type { ReactElement } from "react";
import { Minus, Plus } from "lucide-react";

export interface QuantityStepperProps {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly onChange: (nextValue: number) => void;
  readonly itemLabel: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 20,
  onChange,
  itemLabel,
}: QuantityStepperProps): ReactElement {
  const canDecrement = value > min;
  const canIncrement = value < max;

  return (
    <div
      className="inline-flex items-center rounded-full bg-surface border-2 border-charcoal-ink p-0.5"
      role="group"
      aria-label={`Atur jumlah ${itemLabel}`}
    >
      <button
        type="button"
        disabled={!canDecrement}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label={`Kurangi jumlah ${itemLabel}`}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        disabled={!canIncrement}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label={`Tambah jumlah ${itemLabel}`}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
