# Comic-Strip UI Design System Reference (BelajarPas)

## 1. Canonical Color Tokens (Flat Pop + High Contrast)

| Token | Hex | Role | Contrast Note |
| :--- | :--- | :--- | :--- |
| `--comic-paper` | `#FFFDF5` | Page canvas (warm comic paper) | `#18181B` ink = `17.5:1` |
| `--comic-surface` | `#FFFFFF` | Panel & speech bubble fill | `#18181B` ink = `17.8:1` |
| `--comic-ink` | `#18181B` | Primary text, `3px` outlines, hard shadows | Pure crisp vector ink |
| `--comic-ink-soft` | `#3F3F46` | Secondary copy & panel captions | `> 10:1` on white/paper |
| `--comic-yellow` | `#FFE156` | Primary CTA, active highlight, header stamp | Always pair with `#18181B` text |
| `--comic-yellow-hover` | `#FFD426` | Hover state for primary CTA | Always pair with `#18181B` text |
| `--comic-mint` | `#A7F3D0` | Visual style panel & score bar fill (`#0D9488` bar) | Dark ink `#18181B` |
| `--comic-periwinkle` | `#DDD6FE` | Auditori style panel & score bar fill (`#4F46E5` bar) | Dark ink `#18181B` |
| `--comic-peach` | `#FED7AA` | Kinestetik style panel & score bar fill (`#D97706` bar) | Dark ink `#18181B` |
| `--comic-coral` | `#FF6B6B` | Plot-twist badge / error accent (`#B91C1C` text) | High visibility |

## 2. Border, Shadow & Gutter Rhythm

- **Panel Border**: `3px solid var(--comic-ink)`
- **Panel Radius**: `14px` (friendly modern webcomic frame; speech bubbles `18px`)
- **Hard Shadow (Resting)**: `5px 5px 0 var(--comic-ink)` on major cards, `4px 4px 0 var(--comic-ink)` on buttons/options
- **Hard Shadow (Pressed/Active)**: `transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--comic-ink);`
- **Overflow Safety**: Always leave at least `6px` horizontal breathing margin inside mobile containers so `5px` right-side hard shadows never exceed `window.innerWidth`.
- **Subtle Comic Paper Dots**: Optional `radial-gradient(rgba(24, 24, 27, 0.08) 1.25px, transparent 1.25px)` at `20px 20px` background-size on `body` only (never behind body text inside white panels).

## 3. Speech Bubble Pattern (Overflow-Safe)

- Anchor bubble tail inside a dedicated `margin-bottom: 18px` gap using a crisp inline SVG or dual-border CSS triangle (`::before` black border `#18181B`, `::after` white fill `#FFFFFF`), positioned cleanly on the bottom-left (`left: 28px`) above the mascot or left-side beside the mascot on desktop.
- Keep bubble padding generous (`18px 22px`) so text never touches the thick `3px` ink border.

## 4. Original Deadpan Mascot ("Si Pas") Guidelines

- **Geometry**: Rounded bean/pill head, uniform `3px` `#18181B` stroke, two small `3px` radius black dot eyes, minimal flat line or tiny surprised `o` mouth.
- **Zero Copyright Risk**: Original student character wearing simple Indonesian high-school/campus casual wear (t-shirt / hoodie).
- **Expression Variants**:
  1. `confused` — staring blankly at thick open textbook with tiny sweat drop (Intro / Q1–Q4).
  2. `thinking` — hand on chin, tiny floating `?` bubble (Q5–Q8).
  3. `secret` — holding a sealed yellow result envelope with poker face (Lead Form).
  4. `visual` — wearing square glasses holding a colorful mind-map card (Result: Visual).
  5. `auditori` — wearing chunky over-ear headphones with simple musical notes (Result: Auditori).
  6. `kinestetik` — holding pencil & mini paper rocket/experiment block with tiny motion lines (Result: Kinestetik).

## 5. Typography Scale

- **Display / Panel Headings**: `'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif` (weights `600`, `700`)
- **Body / Options / Forms / Metrics**: `'Plus Jakarta Sans', system-ui, sans-serif` (weights `500`, `600`, `700`)
- **Numbers**: Always apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) on panel counters (`01 / 08`), percentages (`63%`), and score tallies.
