# TASK_STATE.md — Bounded Working Memory (O(1) <= 80 Lines)

## 1. ACTIVE RUNTIME
- **Active Branch**: `main`
- **Current Head**: `UNCOMMITTED`
- **Safety Checkpoint**: `NONE` (ready for initial commit)
- **Active Ticket**: `BELAJARPAS-3A`
- **Status**: `READY_FOR_COMMIT_AND_GITHUB_DEPLOY`
- **Touchpoint Whitelist** (Max 8 files):
  - `belajarpas/src/data/quizData.ts`
  - `belajarpas/src/lib/scoring.ts`
  - `belajarpas/src/styles/tokens.css`
  - `belajarpas/src/styles/components.css`
  - `belajarpas/src/components/QuizIntro.tsx`
  - `belajarpas/src/components/QuizQuestionView.tsx`
  - `belajarpas/src/components/LeadForm.tsx`
  - `belajarpas/src/components/ResultView.tsx`

---

## 2. REPOSITORY KNOWLEDGE BANK
- **Project**: BelajarPas — Kuis Gaya Belajar (Tes Praktik Loker AI-DEV).
- **Brief Source**: `3. SOAL TUGAS PRAKTEK LOKER AI-DEV (AI Product & Web Developer) [NAMA ANDA].docx`
- **Stack**: Vite 6 + React 19 + TypeScript (strict) + Vitest (`belajarpas/`), GitHub Pages CI (`.github/workflows/deploy-pages.yml`).
- **Relevant Skills**: `frontend-design`, `visual-qa-oracle`, `bootstrap-guardrails`.
- **Gatekeepers**: `scripts/audit_task_state.mjs`, `scripts/audit_ui_ux.mjs`, `scripts/audit_arch_graph.mjs`, `scripts/audit_ci_integrity.mjs`, `scripts/audit_code_slop.mjs`
- **Git Hooks**: `.git/hooks/pre-commit` + `.git/hooks/pre-push`

---

## 3. DISCRETE STEP LEDGER
- [x] Read full 22-page brief `.docx` and extract all deliverables & weights.
- [x] Bootstrap guardrails + create tailored `AGENTS.md`, `TASK_STATE.md`, and `.agents/rules/`.
- [x] Build BelajarPas 3A app (8 questions, dummy lead form, results + tips) & GitHub Pages workflow.
- [x] Pass `tsc --noEmit`, 9 Vitest unit/DOM tests, `vite build`, and all 5 guardrail audits.
- [x] Preview server live at `http://127.0.0.1:4173/`; note Chrome DevTools remote debugging unavailable for automated browser QA.

---

## 4. SPRINT COMPACTED ARCHIVE
- *(Completed phases will be archived here as 1-line summaries with commit hashes.)*
