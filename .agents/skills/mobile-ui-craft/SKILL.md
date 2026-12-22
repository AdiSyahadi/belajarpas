---
name: mobile-ui-craft
description: >-
  Guides production-grade mobile web UI engineering: thumb-zone ergonomics,
  48px touch targets, tactile touch micro-interactions without sticky-hover
  bugs, 60fps GPU-only panel motion, safe-area inset handling, iOS 16px input
  zoom prevention, scroll-snap carousels, and vestibular reduced-motion safety.
  Use whenever designing, auditing, or upgrading mobile responsiveness and
  touch ergonomics on BelajarPas or any web UI.
---

# Mobile Web UI Craft & Touch Micro-Interactions

Use this skill alongside `comic-strip-ui`, `frontend-design`, and `visual-qa-oracle` whenever building or refining mobile web views (`360px`–`430px` viewports).

Consult [mobile-checklist.md](./references/mobile-checklist.md) for the full CSS reference patterns and QA verification matrix.

## 1. Touch Ergonomics & Thumb-Zone Rules (Apple HIG + MD3 + WCAG 2.2)

1. **48px Target Floor & Safe Gutters**:
   - Every primary CTA, option card, and navigation button MUST have `min-height: 48px` (strict floor `>= 44×44px`) with at least `8px–12px` spacing between adjacent touch targets to prevent mis-taps.
2. **One-Handed Thumb-Zone Action Bar**:
   - For multi-step flows (e.g., 8-question quizzes), anchor the primary action row (`Sebelumnya` + `Panel Berikutnya`) to a bottom sticky thumb-zone bar on mobile (`<= 680px`) with `padding-bottom: calc(12px + env(safe-area-inset-bottom))`.
   - **Never** combine a heavy sticky header + sticky progress bar + sticky footer ("double-sticky clutter"). Keep the mobile topbar compact (`<= 56px`) and avoid fixed bottom bars on text-input forms where the virtual keyboard opens.
3. **Viewport & Safe Areas**:
   - Include `viewport-fit=cover` in `<meta name="viewport">` (NEVER disable user zoom with `maximum-scale=1`).
   - Use `min-height: 100dvh`, `overflow-x: clip` on `html, body`, and generous horizontal breathing space (`>= 16px` + room for `4px–5px` hard shadows) so `scrollWidth <= innerWidth`.

## 2. Tactile Touch Physics & Zero Sticky-Hover Bugs

1. **Instant Tap Response**:
   - Apply `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent` to all interactive elements (`button`, `a`, `input`, `[role="radio"]`) to eliminate 300ms tap delay and harsh native gray flashes.
2. **Guard Hover for Fine Pointers Only**:
   - Wrap ALL `:hover` rules inside `@media (hover: hover) and (pointer: fine)` so tapped buttons on touchscreens never remain stuck in a hover state.
   - Define crisp `:active` press feedback for touch (e.g., comic tactile stamp press `transform: translate(2px, 2px) scale(0.985)` + hard shadow shrink).
3. **Optional Guarded Haptic Micro-Feedback**:
   - On Android/supported browsers, trigger a tiny guarded pulse (`navigator.vibrate?.(10)` on option selection, `[12, 28, 16]` on milestone completion) ONLY when `prefers-reduced-motion` is not `reduce`. Silently no-op elsewhere.

## 3. Snappy 60fps Micro-Motion & Scroll Ergonomics

1. **GPU-Only Properties (`200ms–260ms`)**:
   - Animate **only** `transform` and `opacity` (e.g., comic panel entrance pop, selected badge snap, progress bar via `transform: scaleX(...)` instead of layout-thrashing `width`). Never exceed `300ms` for interactive feedback.
2. **Horizontal Scroll-Snap Strips (Instagram/Webtoon Feel — Zero Grid Blowout)**:
   - On narrow viewports (`<= 680px`), present 4-panel storytelling strips using `display: flex; flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x mandatory; width: 100%; max-width: 100%;` with `flex: 0 0 80%; min-width: 0;` per panel so the next panel peeks cleanly from the right edge.
   - **Critical CSS Grid Blowout Guard**: Whenever a horizontal scroll container lives inside a CSS Grid parent, ALWAYS set `grid-template-columns: minmax(0, 1fr)` on the grid parent AND `min-width: 0` on its children (`> *` and wrapper) — otherwise CSS Grid's default `min-width: auto` inflates the entire page to the sum of all horizontal panels and clips hero cards on mobile!
3. **iOS Input Anti-Zoom & Auto Step Scroll**:
   - Force `font-size: max(16px, 1rem)` on all `<input>`, `<textarea>`, and `<select>` controls so iOS Safari never auto-zooms on focus.
   - Scroll smoothly back to top on step/question transitions so users immediately see the new panel without manual scrolling.
4. **Vestibular Safety (`prefers-reduced-motion: reduce`)**:
   - Disable keyframe pops, badge bounces, transitions, smooth scrolling, and haptics under `@media (prefers-reduced-motion: reduce)`.

## 4. Mandatory Verification

1. Put mobile overrides and motion keyframes in a dedicated modular stylesheet (`src/styles/mobile.css`, `<= 400L`) so component CSS stays clean.
2. Run `npm run typecheck`, `npm test`, `npm run build`, `audit_ui_ux.mjs --staged`, and `audit_code_slop.mjs --staged`.
3. Verify `390×844` mobile & `1440×900` desktop layout integrity via `visual-qa-oracle` (zero horizontal overflow, zero sticky-bar occlusion, all touch targets `>= 44px`).
