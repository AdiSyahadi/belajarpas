---
name: comic-strip-ui
description: >-
  Guides the design and implementation of Indonesian minimalist comic-strip web
  UIs inspired by Tahilalats (4-panel slice-of-life pacing, deadpan minimalist
  vector characters, flat pop colors, crisp thick black ink borders, hard
  zero-blur shadows, clean speech bubbles, and rounded comic typography). Use
  whenever building or restyling BelajarPas quiz screens, landing pages, or
  illustrative UI components in comic-strip style.
---

# Comic-Strip Web UI (Minimalist Indonesian Webcomic Style)

Use this skill alongside `mobile-ui-craft`, `frontend-design`, and `visual-qa-oracle` whenever designing or restyling web interfaces in an Indonesian minimalist comic-strip aesthetic inspired by **Tahilalats** (Mindblowon-style deadpan humor and 4-panel pacing).

> **Originality Rule**: Adopt the *visual grammar* (minimalist geometry, dot eyes, flat color fills, uniform ink lines, 4-panel comic pacing, deadpan Indonesian micro-copy). **Never** copy, trace, or impersonate copyrighted characters, logos, or existing comic strips.

## 1. Core Visual Grammar

Consult [design-system.md](./references/design-system.md) for exact CSS custom properties, speech bubble geometry, and SVG mascot rules.

1. **Crisp Ink Outlines & Zero-Blur Hard Shadows**:
   - Frame major panels, buttons, inputs, and speech bubbles with uniform black ink (`3px solid #18181B`) and hard offset shadows (`4px 4px 0 #18181B` or `5px 5px 0 #18181B`, **never** soft blurry shadows).
   - Interactive press feedback: shift down-right (`translate(2px, 2px)`) while shrinking shadow offset (`2px 2px 0 #18181B`) for a tactile printed-sticker feel.
2. **Flat Pop Colors with Mood-Driven Panels**:
   - Warm comic-paper canvas (`#FFFDF5`) with crisp white panels (`#FFFFFF`) for primary reading surfaces.
   - Use **flat solid fills** (zero gradients, zero glassmorphism): Sunny Yellow (`#FFE156`) for primary CTAs & active selections, plus muted comic pastels per learning style (Mint Sky `#A7F3D0` for Visual, Soft Periwinkle `#DDD6FE` for Auditori, Warm Peach `#FED7AA` for Kinestetik) and Punchline Coral (`#FF6B6B`) reserved strictly for dramatic twists/errors.
   - Maintain `>= 4.5:1` text contrast everywhere (use `#18181B` dark ink on bright yellow/pastels—never white text on yellow).
3. **Typography (Clean Rounded Sans — Not Superhero Jagged Fonts)**:
   - Avoid western "ZAP! POW!" jagged fonts (`Bangers`). Indonesian digital webcomics favor clean, friendly rounded sans-serifs: pair **`Fredoka`** (display headings, panel numbers, speech-bubble headers) with **`Plus Jakarta Sans`** (questions, options, forms, and `tabular-nums` metrics).
4. **4-Panel Narrative Pacing & Speech Bubbles**:
   - Structure storytelling sections (Intro / Landing Hero / How It Works) as numbered **comic panels** (`PANEL 01` – `PANEL 04`) moving from relatable daily student struggle to a playful deadpan twist + CTA.
   - Use clean white oval/rounded-rectangle **speech bubbles** (`border: 3px solid #18181B`) with crisp CSS/SVG pointer tails anchored near an original minimalist SVG student mascot.
5. **Original Minimalist Vector Mascot ("Si Pas")**:
   - Draw lightweight inline SVG characters using simple rounded geometry, uniform `3px` `#18181B` strokes, tiny solid dot eyes, deadpan/flat mouths, and expressive minimal props (highlighter/glasses for Visual, headphones for Auditori, notebook/action motion lines for Kinestetik).

## 2. Implementation Workflow

1. Define/verify all comic tokens in `belajarpas/src/styles/tokens.css` (zero magic pixel values in JSX).
2. Keep SVG character illustrations modular in a dedicated component (`belajarpas/src/components/ComicMascot.tsx`, `<= 400` lines, each expression helper `<= 65` lines) with `aria-hidden="true"` when purely decorative.
3. Frame interactive quiz flows cleanly so humor enhances—never obstructs—readability:
   - Intro: 4-panel relatable study strip + clear primary CTA.
   - Quiz 1–8: Comic panel header (`PANEL 01/08`) + speech-bubble question + 3 tactile comic option buttons (`>= 44px` height).
   - Lead Form: "Plot Twist" sealed-envelope panel with clear demo disclaimer and labeled thick-bordered inputs.
   - Result: Punchline reveal panel with tailored mascot, `tabular-nums` comic score bars, and 4 mini-panel study tips.
4. Respect `@media (prefers-reduced-motion: reduce)` and `overflow-x: clip` on `html, body`.

## 3. Mandatory Verification

After implementing or updating comic-strip UI:
1. Run `npm run typecheck`, `npm test`, and `npm run build` in `belajarpas/`.
2. Run `node scripts/audit_ui_ux.mjs --staged` and `node scripts/audit_code_slop.mjs --staged` (0 violations).
3. Run `visual-qa-oracle` across desktop (`1440×900`) and mobile (`390×844`) — specifically verify hard shadows & speech-bubble tails never trigger horizontal overflow (`scrollWidth <= innerWidth`) and mobile buttons stay `>= 44×44px`.
