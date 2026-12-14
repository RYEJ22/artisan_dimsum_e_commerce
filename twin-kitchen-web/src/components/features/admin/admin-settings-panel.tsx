"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  AdminShippingZone,
  AdminStoreSettings,
} from "@/lib/admin/types";

export interface AdminSettingsSubmitInput {
  readonly whatsappNumber: string;
  readonly operationalHours: string;
  readonly pickupAddress: string;
  readonly frozenBatchSchedule: string;
  readonly zoneFees: readonly { readonly id: string; readonly flatFee: number }[];
}

export interface AdminSettingsPanelProps {
  readonly storeSettings: AdminStoreSettings;
  readonly shippingZones: readonly AdminShippingZone[];
  readonly isPending: boolean;
  readonly onSave: (input: AdminSettingsSubmitInput) => void;
}

export function AdminSettingsPanel({
  storeSettings,
  shippingZones,
  isPending,
  onSave,
}: AdminSettingsPanelProps): ReactElement {
  const [whatsappNumber, setWhatsappNumber] = useState(
    storeSettings.whatsappNumber,
  );
  const [operationalHours, setOperationalHours] = useState(
    storeSettings.operationalHours,
  );
  const [pickupAddress, setPickupAddress] = useState(
    storeSettings.pickupAddress,
  );
  const [frozenBatchSchedule, setFrozenBatchSchedule] = useState(
    storeSettings.frozenBatchSchedule,
  );
  const [zoneFeeMap, setZoneFeeMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const zone of shippingZones) {
      initial[zone.id] = String(zone.flatFee);
    }
    return initial;
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const zoneFees = shippingZones.map((zone) => {
      const parsed = Number.parseInt(zoneFeeMap[zone.id] ?? "0", 10);
      return {
        id: zone.id,
        flatFee: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
      };
    });

    onSave({
      whatsappNumber,
      operationalHours,
      pickupAddress,
      frozenBatchSchedule,
      zoneFees,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-3xl flex-col gap-6 rounded-[24px] bg-surface-alt/75 ink-outline p-6"
    >
      <div className="flex flex-col gap-1 border-b border-border pb-4">
        <h2 className="font-display text-2xl font-bold text-ink">
          Pengaturan Dapur &amp; Zona Taraju
        </h2>
        <p className="text-sm text-ink-muted">
          Perubahan nomor WhatsApp, jam buka, jadwal batch frozen, serta tarif flat ongkos kirim otomatis tampil di halaman publik dan checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-wa"
            className="text-sm font-semibold text-ink"
          >
            Nomor WhatsApp Dapur (628...)
          </label>
          <input
            id="admin-wa"
            type="tel"
            inputMode="numeric"
            value={whatsappNumber}
            onChange={(event) => setWhatsappNumber(event.target.value)}
            className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-hours"
            className="text-sm font-semibold text-ink"
          >
            Jam Operasional
          </label>
          <input
            id="admin-hours"
            type="text"
            value={operationalHours}
            onChange={(event) => setOperationalHours(event.target.value)}
            className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="admin-address"
          className="text-sm font-semibold text-ink"
        >
          Alamat Pick-up Dapur Taraju
        </label>
        <input
          id="admin-address"
          type="text"
          value={pickupAddress}
          onChange={(event) => setPickupAddress(event.target.value)}
          className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="admin-batch"
          className="text-sm font-semibold text-ink"
        >
          Jadwal Batch Frozen
        </label>
        <input
          id="admin-batch"
          type="text"
          value={frozenBatchSchedule}
          onChange={(event) => setFrozenBatchSchedule(event.target.value)}
          className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        />
      </div>

      <fieldset className="flex flex-col gap-3 border-t border-border pt-4">
        <legend className="font-display text-lg font-bold text-ink">
          Tarif Ongkir Flat Zona Taraju (Rp)
        </legend>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {shippingZones.map((zone) => (
            <div
              key={zone.id}
              className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-surface p-3.5"
            >
              <label
                htmlFor={`zone-fee-${zone.id}`}
                className="text-xs font-semibold text-ink"
              >
                {zone.name}
              </label>
              <input
                id={`zone-fee-${zone.id}`}
                type="number"
                min={0}
                step={1000}
                value={zoneFeeMap[zone.id] ?? "0"}
                onChange={(event) =>
                  setZoneFeeMap((prev) => ({
                    ...prev,
                    [zone.id]: event.target.value,
                  }))
                }
                className="min-h-11 w-full rounded-[10px] border-[1.5px] border-ink bg-surface-low px-3 py-2 text-sm font-semibold tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-start">
        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{isPending ? "Menyimpan..." : "Simpan Pengaturan"}</span>
        </Button>
      </div>
    </form>
  );
}
