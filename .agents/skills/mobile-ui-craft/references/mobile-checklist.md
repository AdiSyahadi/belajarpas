# Mobile Web UI Engineering Checklist & Patterns

## 1. Required `<head>` Viewport
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```
Never add `maximum-scale=1` or `user-scalable=no` (violates WCAG zoom accessibility).

## 2. Touch Hygiene Baseline
```css
button,
a,
input,
[role='radio'] {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

input,
textarea,
select {
  font-size: max(16px, 1rem); /* Prevents iOS Safari auto-zoom */
}
```

## 3. Sticky-Hover Protection + Tactile Active Press
```css
.btn:active:not(:disabled) {
  transform: translate(2px, 2px) scale(0.985);
  box-shadow: 1px 1px 0 var(--comic-ink);
}

@media (hover: hover) and (pointer: fine) {
  .btn-primary:hover:not(:disabled) {
    background-color: var(--comic-yellow-hover);
    transform: translate(1px, 1px);
    box-shadow: 3px 3px 0 var(--comic-ink);
  }
}
```

## 4. Thumb-Zone Sticky Quiz Action Bar (Mobile Only)
- Position: `position: sticky; bottom: 0; z-index: 15;` (or fixed bottom docked bar with content bottom padding so final option is never occluded).
- Safe area: `padding: 12px 16px calc(12px + env(safe-area-inset-bottom));`
- Keep primary button (`flex: 1`) on the right (natural right-thumb reach) and secondary back button (`min-width: 112px`) on the left.

## 5. GPU-Accelerated Progress & Panel Motion
- Progress bar fill uses `transform: scaleX(var(--progress))` with `transform-origin: left center` (zero layout recalculation).
- Panel entrance uses `@keyframes panelPop` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`) animating `opacity` + `transform: translateY(8px) scale(0.985)`.
- Selected option badge uses `@keyframes badgePop` (`200ms`) animating `transform: scale(...)`.
- Under `@media (prefers-reduced-motion: reduce)`, disable all animations, transitions, and smooth scroll snaps.
