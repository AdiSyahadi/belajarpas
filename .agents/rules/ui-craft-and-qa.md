---
description: Aturan desain UI/UX craft, anti-AI-slop, modularitas kode, dan Visual QA dual-viewport untuk BelajarPas 3A & 3B.
---

# UI Craft, Modularity & Visual QA Rules

## 1. Anti-"AI Slop UI" Standards (`frontend-design`)
- **Satu Arah Estetika yang Jelas**: Gunakan palet terang yang hangat/edukatif, kontras teks tajam (`>= 4.5:1`), 1 warna aksen primer yang disiplin, serta token CSS terpusat (`:root` variables).
- **Dilarang**:
  - Gradien ungu/pelangi neon klise atau dark glassmorphism generik.
  - Nilai utilitas/ukuran acak non-token (seperti `p-[13px]`, `w-[317px]`).
  - *Badge/pill soup* (membungkus setiap kalimat dalam chip/pill).
  - Angka/statistik palsu yang tidak berdasar.
- **Tipografi & Angka**: Wajib gunakan `font-variant-numeric: tabular-nums` (`tabular-nums`) pada nomor soal (`1/8`), persentase progres, dan skor hasil.

## 2. Aksesibilitas & Mobile-First Invariants
- Gunakan elemen semantik (`<main>`, `<header>`, `<section>`, `<button>`, `<form>`, `<label for="...">`).
- Semua tombol ikon saja wajib punya `aria-label`.
- Semua target sentuh (tombol opsi jawaban, CTA, navigasi) wajib `>= 44×44px` di viewport mobile.
- Gunakan `overflow-x: clip` pada root (`html`/`body`), **JANGAN** `overflow-x: hidden`.
- Hormati `@media (prefers-reduced-motion: reduce)` dan hanya animasikan properti ramah compositor (`transform`, `opacity`).

## 3. Modularitas Kode (`audit_code_slop.mjs`)
- File produksi baru `<= 400` baris.
- Fungsi/komponen baru `<= 65` baris (pisahkan data pertanyaan, logika scoring, komponen tampilan, dan styling ke modul terpisah).
- Dilarang meninggalkan `console.log`, `debugger`, atau komentar/kode mati di produksi.
- Dilarang menambahkan `@ts-ignore` atau penurunan tipe ke `any`.

## 4. Mandatory Visual QA Back-Pressure (`visual-qa-oracle`)
- Sebelum melaporkan UI 3A atau 3B selesai:
  1. Jalankan `node scripts/audit_ui_ux.mjs` (harus `0` pelanggaran).
  2. Verifikasi visual & geometri DOM pada dua viewport:
     - **Desktop**: `1440 × 900`
     - **Mobile**: `390 × 844`
  3. Pastikan `hasHorizontalOverflow === false`, nol overlap antar kartu/teks, nol teks terpotong, nol error console/pageerror, dan semua touch target mobile `>= 44px`.
  4. Simpan screenshot bukti demo (untuk Bagian 3A) rapi sesuai arahan user, dan hindari file sampah sementara di workspace.
