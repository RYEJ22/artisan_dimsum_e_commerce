/**
 * Format angka menjadi Rupiah sesuai DESIGN.md:
 * tanpa spasi setelah Rp dan tanpa desimal (contoh: Rp18.000).
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp${safe.toLocaleString("id-ID")}`;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}
