# AGENTS.md — BelajarPas (Tes Praktik AI Product & Web Developer)

> Project-local rules extending global `engineering-guardrails`. Always ground decisions in the official brief: `3. SOAL TUGAS PRAKTEK LOKER AI-DEV (AI Product & Web Developer) [NAMA ANDA].docx`.

## 1. Project Scope & Deliverables
- **Product**: **BelajarPas — Kuis Gaya Belajar** (fiktif, target siswa SMA & mahasiswa).
- **Visual Direction (Active)**: **Indonesian Minimalist Comic-Strip UI** terinspirasi gaya komik strip **Tahilalats** (4-panel slice-of-life, karakter vektor minimalis bermata titik ekspresi *deadpan* 100% orisinal, warna flat pop kontras tinggi, garis tinta hitam tebal `3px`, hard shadow tanpa blur, balon dialog bersih, dan tipografi rounded yang ramah pelajar) dengan standar **Mobile-First Touch Craft** (thumb-zone sticky action bar, micro-interactions 60fps, zero sticky-hover bug, safe-area inset, dan anti-zoom iOS `16px`).
- **Phase 1 (Current — Bagian 3A, Wajib, 35%)**: Mini quiz web app di `belajarpas/` (live di GitHub Pages `https://adisyahadi.github.io/belajarpas/`):
  1. **8 pertanyaan** gaya belajar (Visual / Auditori / Kinestetik), interaktif & ringan.
  2. **Formulir dummy nama & email** yang diisi *sebelum* hasil ditampilkan (tanpa login, tanpa database real).
  3. **Halaman hasil gaya belajar** (Visual, Auditori, atau Kinestetik) lengkap dengan skor/ringkasan & tips belajar singkat yang aplikatif.
- **Phase 2 (Next — Bagian 3B/3B+, 20% + Nilai Plus)**: Rencana landing page + halaman live bergaya komik strip yang terhubung ke kuis 3A.
- **Phase 3 (Bagian 1, 2, 4 & Nilai Tambah)**: Simulasi tracking (Meta Pixel & UTM dengan domain contoh), refleksi, dan pengisian dokumen.

## 2. Active Workspace Rules & Skills
- **Rules**:
  - `.agents/rules/belajarpas-spec.md` — Kontrak produk, alur kuis, privasi, orisinalitas ilustrasi, dan batas lingkup tes.
  - `.agents/rules/ui-craft-and-qa.md` — Standar desain komik strip anti-AI-slop, mobile touch ergonomics, aksesibilitas, modularitas, dan Visual QA dual-viewport.
- **Mandatory Skills for UI Work**:
  - `comic-strip-ui` (`.agents/skills/comic-strip-ui/SKILL.md`) — Sistem desain komik strip ala Tahilalats, balon dialog, panel 4-kotak, dan maskot vektor orisinal.
  - `mobile-ui-craft` (`.agents/skills/mobile-ui-craft/SKILL.md`) — Standar mobile web UI proper: thumb-zone ergonomis, target sentuh `>= 48px`, micro-interactions 60fps GPU-only, proteksi sticky-hover, safe-area inset, dan swipeable comic strip.
  - `frontend-design` — Disiplin craft UI, ritme visual, dan larangan AI slop.
  - `visual-qa-oracle` (`1440×900` desktop & `390×844` mobile) — Verifikasi layout & overflow safety sebelum menyatakan UI selesai.

## 3. Mandatory Verification Gates
Jalankan gate berikut sebelum commit / melapor selesai:
1. `node scripts/audit_task_state.mjs` — Bounded memory (`<= 80L`, `<= 3500B`) & Git sync.
2. `node scripts/audit_ui_ux.mjs --staged` — Token, `tabular-nums`, a11y, `overflow-x: clip`, touch target `>= 44px`.
3. `node scripts/audit_arch_graph.mjs` — Validasi eksistensi file touchpoint di disk.
4. `node scripts/audit_code_slop.mjs --staged` — File baru `<= 400L`, fungsi baru `<= 65L`, nol `console.log`/`debugger`.
5. `node scripts/audit_ci_integrity.mjs` — Anti-cheat static contract check.
6. Stack verification di `belajarpas/`: `npm run typecheck`, `npm test`, `npm run build`.

## 4. Working Memory Discipline
- Baca `TASK_STATE.md` di awal sesi dan perbarui di setiap transisi langkah.
- Jaga `TASK_STATE.md` ketat `<= 80` baris dan `<= 3500` byte, maksimal `8` file touchpoint aktif.
- Minta persetujuan user atas rencana (Shift-Left Planning) sebelum melakukan redesign/perubahan multi-file produksi.
