# AI Project Toolkit (Ringkasan Bahasa Indonesia)

Satu set aturan, prosedur kerja (SOP), dan kode referensi untuk AI coding assistant (Claude Code, Codex, Antigravity, Gemini CLI, Cursor, Windsurf, GitHub Copilot, dan chat web). Kamu cukup mengisi beberapa formulir sekali. Skrip mengubahnya ke format tiap tool.

## Mulai cepat

```bash
# 1. Isi fakta satu baris (nama, bahasa, warna, domain)
cp toolkit.config.example toolkit.config      # lalu edit

# 2. Pasang ke project
bash setup.sh --config toolkit.config /path/ke/project-kamu

# 3. Di project: isi formulir sisanya, cek, lalu generate
cd /path/ke/project-kamu
#    buka docs/FILL-ME-FIRST.md dan ikuti langkahnya
bash scripts/check-placeholders.sh --list
bash scripts/sync-ai-rules.sh
```

## Yang kamu isi

| Formulir | Fungsi |
|---|---|
| `toolkit.config` | Fakta proyek yang diisi sekali. Mengisi penanda `{{KEY}}` di semua file |
| `docs/ai/CORE_CONTEXT.md` | Tujuan, stack, struktur folder, akses data, batasan (dimuat di tiap sesi AI) |
| `PRODUCT.md`, `DESIGN.md` | Pengguna, gaya bahasa, dan token desain |
| `docs/ROADMAP.md` | Modul, jadwal, dan Definition of Done (satu-satunya sumber status modul) |
| `docs/business/` | Blueprint, PRD, roadmap produk untuk proposal dan pitch (opsional) |

Penanda: `{{KEY}}` berasal dari `toolkit.config`. `[Teks dalam kurung]` adalah bagian kosong yang kamu isi sendiri. `[TBD]` menandai angka yang belum kamu punya; jangan ditebak.

## Yang tetap (dikelola toolkit)

Standar kode, 22 SOP, kode referensi, dan skrip. Perbarui dengan `bash setup.sh --update /path/ke/project`; salinan lama disimpan sebagai `.bak`. Formulirmu tidak pernah ditimpa.

## Catatan

- Stack bawaan: Next.js App Router, TypeScript, Tailwind CSS, Supabase. Bagian standar yang spesifik stack perlu kamu ubah bila stack-mu berbeda.
- Skill terbundel (modern-web-guidance, humanizer, security-audit, dan skill keuangan) disalin tanpa perubahan beserta lisensinya. Lihat `THIRD-PARTY-LICENSES.md`.
- Opsi: `--no-skills`, `--with-offline-guides`, `--with-hero`.
- Sebelum mempublikasikan fork-mu, isi `{{YEAR}}` dan `{{LICENSE_HOLDER}}` di `LICENSE`.

Dokumentasi lengkap ada di `README.md` (bahasa Inggris).
