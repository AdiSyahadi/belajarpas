---
description: Aturan desain UI/UX komik strip (gaya minimalis ala Tahilalats), standar Mobile Web UI & touch micro-interactions, anti-AI-slop, modularitas kode, dan Visual QA dual-viewport untuk BelajarPas 3A & 3B.
---

# UI Craft, Comic-Strip Aesthetic, Mobile Touch Standards & Visual QA Rules

## 1. Arah Estetika Wajib: Minimalist Comic-Strip UI (`comic-strip-ui`)
Semua tampilan UI BelajarPas (3A Kuis & 3B+ Landing Page) wajib mengikuti `.agents/skills/comic-strip-ui/SKILL.md`:
- **Gaya Visual**: Terinspirasi komik strip digital Indonesia ala **Tahilalats** — bersih, flat, kocak *deadpan*, dan *relatable* bagi siswa SMA & mahasiswa.
- **Aturan Orisinalitas (Wajib)**: Gunakan karakter vektor minimalis **100% orisinal** (maskot pelajar bermata titik sederhana "Si Pas"). Dilarang menjiplak atau memakai aset/nama berhak cipta pihak ketiga.
- **Bingkai & Bayangan**: Garis tinta hitam `3px solid #18181B` + hard offset shadow tanpa blur (`4px–5px`), efek tekan taktil (`translate(2px, 2px)`).
- **Palet Flat Pop Kontras Tinggi**: Kanvas kertas (`#FFFDF5`), panel putih (`#FFFFFF`), aksen Sunny Yellow (`#FFE156` + tinta hitam `#18181B`), pastel flat per gaya belajar (Mint Visual, Periwinkle Auditori, Peach Kinestetik), dan Coral (`#FF6B6B`) khusus plot-twist/error.
- **Tipografi**: `Fredoka` (judul/panel) + `Plus Jakarta Sans` (isi/opsi/form). Hindari font superhero bergerigi (`Bangers`) dan klise "ZAP! POW!".
- **Dilarang**: Gradien neon/ungu, dark glassmorphism, arbitrary pixel classes (`p-[13px]`), *badge/pill soup*, atau statistik palsu.
- **Angka**: Wajib gunakan `tabular-nums` pada nomor panel (`01/08`), persentase progres, dan skor hasil.

## 2. Standar Mobile Web UI & Touch Micro-Interactions (`mobile-ui-craft`)
Semua tampilan mobile (`<= 680px`) wajib mengikuti `.agents/skills/mobile-ui-craft/SKILL.md`:
- **Target Sentuh & Jarak**: Target sentuh utama `>= 48px` (batas minimum ketat `>= 44×44px`) dengan jarak antar kontrol `>= 8px–12px`.
- **Thumb-Zone Ergonomics**: Letakkan tombol aksi langkah kuis pada sticky bottom action bar di mobile dengan `padding-bottom: calc(12px + env(safe-area-inset-bottom))`; hindari *double-sticky clutter* dan jangan pasang sticky bar menutupi keyboard di halaman input form.
- **Zero Sticky-Hover & Instant Tap**: Wajib `touch-action: manipulation` dan `-webkit-tap-highlight-color: transparent` pada kontrol interaktif. Bungkus seluruh aturan `:hover` dalam `@media (hover: hover) and (pointer: fine)` dan pakai `:active` untuk respons sentuh instan.
- **Micro-Effects 60fps GPU-Only**: Animasikan hanya `transform` dan `opacity` (`<= 260ms`, termasuk progress bar memakai `scaleX`, panel masuk `panelPop`, dan snap pilihan). Opsional haptic micro-feedback (`navigator.vibrate`) hanya jika didukung dan `prefers-reduced-motion` tidak aktif.
- **Mobile Browser Hygiene**: Viewport memakai `viewport-fit=cover` (dilarang `maximum-scale=1`), seluruh `<input>` minimal `font-size: max(16px, 1rem)` (mencegah auto-zoom iOS Safari), root memakai `overflow-x: clip`, dan strip 4-panel menggunakan horizontal scroll-snap carousel di mobile dengan hint geser yang jelas.
- **Vestibular Safety**: Hormati `@media (prefers-reduced-motion: reduce)` dengan mematikan animasi, transisi, scroll-snap keras, dan haptic.

## 3. Aksesibilitas & Modularitas Kode (`audit_code_slop.mjs`)
- Elemen semantik (`<main>`, `<header>`, `<section>`, `<button>`, `<form>`, `<label for="...">`), kontras teks `>= 4.5:1`, `aria-hidden="true"` pada SVG dekoratif, `aria-label` pada tombol ikon.
- File produksi baru `<= 400` baris (pisah CSS ke `tokens.css`, `components.css`, `mobile.css`); fungsi/komponen baru `<= 65` baris; nol `console.log`/`debugger`/`@ts-ignore`/`any`.

## 4. Mandatory Visual QA Back-Pressure (`visual-qa-oracle`)
- Sebelum melaporkan UI selesai: lolos `audit_ui_ux.mjs --staged`, `audit_code_slop.mjs --staged`, unit/DOM tests, dan verifikasi dual-viewport **Desktop (`1440×900`)** & **Mobile (`390×844`)** (nol horizontal overflow, nol overlap, nol teks terpotong, nol error console, semua touch target `>= 44px`).
