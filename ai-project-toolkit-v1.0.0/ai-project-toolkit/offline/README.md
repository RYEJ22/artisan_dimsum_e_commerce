# Offline pack (opsional)

`modern-web-guidance-guides/` berisi 210 panduan Markdown (sekitar 2 MB) milik skill `modern-web-guidance`. Skill itu mengambil panduan lewat CLI (`npx -y modern-web-guidance@latest search|retrieve`), jadi folder ini TIDAK dipasang secara default.

Pasang hanya bila perlu bekerja tanpa internet:

```bash
bash setup.sh --with-offline-guides /path/to/vicitech-repo
```

Folder dipasang ke `.claude/skills/modern-web-guidance/guides/`. Jangan baca massal. Cari satu file dengan `find .claude/skills/modern-web-guidance/guides -name "<id>.md"` dan buka hanya file itu.
