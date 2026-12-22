---
description: Aturan desain UI/UX komik strip (gaya minimalis ala Tahilalats), anti-AI-slop, modularitas kode, dan Visual QA dual-viewport untuk BelajarPas 3A & 3B.
---

# UI Craft, Comic-Strip Aesthetic & Visual QA Rules

## 1. Arah Estetika Wajib: Minimalist Comic-Strip UI (`comic-strip-ui`)
Semua tampilan UI BelajarPas (3A Kuis & 3B+ Landing Page) wajib mengikuti skill `.agents/skills/comic-strip-ui/SKILL.md`:
- **Gaya Visual**: Terinspirasi komik strip digital Indonesia ala **Tahilalats** — bersih, flat, kocak *deadpan*, dan *relatable* bagi siswa SMA & mahasiswa.
- **Aturan Orisinalitas (Wajib)**: Gunakan karakter vektor minimalis **100% orisinal** (maskot pelajar bermata titik sederhana "Si Pas"). Dilarang keras menjiplak, menempel aset berhak cipta, atau memakai nama/logo komik pihak ketiga.
- **Bingkai & Bayangan**: Garis tinta hitam tegas `3px solid #18181B` + hard offset shadow tanpa blur (`4px 4px 0 #18181B` / `5px 5px 0 #18181B`), efek tekan tombol taktil (`translate(2px, 2px)`).
- **Palet Flat Pop Kontras Tinggi**: Kanvas kertas komik (`#FFFDF5`), panel putih (`#FFFFFF`), aksen primer Sunny Yellow (`#FFE156` dengan teks hitam `#18181B`), warna pastel flat per gaya belajar (Mint Visual, Periwinkle Auditori, Peach Kinestetik), dan Coral (`#FF6B6B`) khusus punchline/error.
- **Tipografi**: Gunakan rounded sans yang ramah dan mudah dibaca (`Fredoka` untuk judul/panel + `Plus Jakarta Sans` untuk isi & opsi). **Hindari** font komik superhero bergerigi (`Bangers`) dan klise "ZAP! POW!".
- **Dilarang**:
  - Gradien neon/ungu klise, dark glassmorphism, atau drop-shadow kabur.
  - Nilai utilitas/ukuran acak non-token (seperti `p-[13px]`, `w-[317px]`).
  - *Badge/pill soup* atau angka/statistik palsu yang tidak berdasar.
- **Tipografi & Angka**: Wajib gunakan `font-variant-numeric: tabular-nums` (`tabular-nums`) pada nomor panel (`01/08`), persentase progres, dan skor hasil.

## 2. Aksesibilitas & Mobile-First Invariants
- Gunakan elemen semantik (`<main>`, `<header>`, `<section>`, `<button>`, `<form>`, `<label for="...">`).
- Kontras teks minimal `>= 4.5:1` (di atas kuning/pastel wajib pakai tinta gelap `#18181B`).
- Semua ilustrasi SVG dekoratif diberi `aria-hidden="true"`; semua tombol ikon saja wajib punya `aria-label`.
- Semua target sentuh (tombol opsi jawaban, CTA, navigasi) wajib `>= 44×44px` di viewport mobile.
- Gunakan `overflow-x: clip` pada root (`html`/`body`), **JANGAN** `overflow-x: hidden`. Pastikan ruang kanan container cukup untuk hard shadow `5px` agar tidak memicu horizontal overflow di mobile `390px`.
- Hormati `@media (prefers-reduced-motion: reduce)` dan hanya animasikan properti ringan (`transform`, `opacity`).

## 3. Modularitas Kode (`audit_code_slop.mjs`)
- File produksi baru `<= 400` baris (pisah CSS ke `tokens.css` & `components.css`, pisah SVG maskot ke `ComicMascot.tsx`).
- Fungsi/komponen baru `<= 65` baris.
- Dilarang meninggalkan `console.log`, `debugger`, `@ts-ignore`, atau `any`.

## 4. Mandatory Visual QA Back-Pressure (`visual-qa-oracle`)
- Sebelum melaporkan UI 3A atau 3B selesai:
  1. Jalankan `node scripts/audit_ui_ux.mjs --staged` & `node scripts/audit_code_slop.mjs --staged` (`0` pelanggaran).
  2. Verifikasi visual & geometri DOM pada dua viewport: **Desktop (`1440×900`)** & **Mobile (`390×844`)**.
  3. Pastikan `hasHorizontalOverflow === false`, nol overlap balon dialog/kartu/teks, nol teks terpotong, nol error console, dan semua touch target mobile `>= 44px`.
