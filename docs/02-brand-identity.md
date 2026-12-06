# 02 — Brand Identity

## Name and story

**Huurbaken** = *huur* (rent) + *baken* (beacon, a fixed landmark that guides you safely to shore).

Brand idea: **"A fixed point for owners of rented property."** Selling a rented home is usually complicated: tenants, low valuations, viewings. Huurbaken is the calm, reliable beacon that guides the owner to a simple sale.

Brand values: **Reliable · Clear · Fair · Personal**

## Logo concept

- **Mark:** a simple house shape (pitched roof) whose roof peak becomes a **beacon light**. Two short amber light rays come from the top, and the door is a keyhole-shaped opening. It reads as both "home" and "lighthouse/beacon".
- **Wordmark:** "huurbaken" in lowercase, set in the heading font (Fraunces, semibold), with tight letter-spacing.
- **Lockups:** horizontal (mark + wordmark), mark only (favicon, app icon), and a white version for dark backgrounds.

Files to produce (Task 2):

| File | Use |
|------|-----|
| `public/brand/huurbaken-logo.svg` | Primary horizontal logo (color) |
| `public/brand/huurbaken-logo-white.svg` | For dark backgrounds |
| `public/brand/huurbaken-mark.svg` | Symbol only |
| `src/app/icon.svg` | SVG favicon (modern browsers) |
| `src/app/favicon.ico` | 16/32/48 ICO fallback |
| `src/app/apple-icon.png` | 180×180 iOS home-screen icon |
| `public/og-image.png` | 1200×630 social share image |

The wordmark is converted to **outlined paths** so the SVG renders the same everywhere, without needing the font.

## Colors

Chosen to feel **trustworthy and financial** (deep navy), **grounded and Northern European** (sea teal, warm sand) with **one warm accent** for actions (beacon amber).

| Token | Name | HEX | Use |
|-------|------|-----|-----|
| `--color-navy-900` | Baken Navy | `#0E2A3B` | Primary brand color, headings, header/footer background |
| `--color-teal-600` | Harbour Teal | `#1D6B68` | Secondary color, links, icons, highlights |
| `--color-amber-400` | Beacon Amber | `#F4A83A` | **CTA buttons**, logo light, key highlights |
| `--color-amber-500` | Amber Deep | `#E08E1B` | CTA hover |
| `--color-sand-50` | Dune Sand | `#F7F3EC` | Page background sections |
| `--color-white` | White | `#FFFFFF` | Cards, form background |
| `--color-ink-900` | Ink | `#16222B` | Body text |
| `--color-slate-500` | Harbour Stone | `#5E6B74` | Secondary text, captions |
| `--color-line` | Mist | `#E3DED4` | Borders, dividers |
| `--color-success` | Sea Green | `#2E7D4F` | Success states |
| `--color-error` | Signal Red | `#B3261E` | Form errors |

### Contrast checks (WCAG AA ≥ 4.5:1 for body text)

| Foreground / Background | Ratio (approx.) | Verdict |
|---|---|---|
| Ink `#16222B` on White | ~16:1 | Pass |
| Ink on Dune Sand `#F7F3EC` | ~14.5:1 | Pass |
| Navy `#0E2A3B` on Beacon Amber `#F4A83A` (CTA label) | ~8:1 | Pass |
| White on Navy | ~14:1 | Pass |
| Harbour Teal `#1D6B68` on White (links) | ~6:1 | Pass |
| Harbour Stone `#5E6B74` on White | ~5.4:1 | Pass |
| White on Beacon Amber | ~2:1 | **Fail: never use** |

Rule: CTA buttons are **amber with navy text**, never white text on amber.

## Typography

| Role | Font | Weights | Why |
|------|------|---------|-----|
| Headings + wordmark | **Fraunces** (Google Fonts, OFL) | 600, 700 | A warm, trustworthy serif with a personal touch. Feels established without looking stiff or bank-like |
| Body + UI | **Inter** (Google Fonts, OFL) | 400, 500, 600 | Very readable at small sizes and on forms, neutral, and supports German, Dutch and English characters |

The full type scale (sizes, `clamp()` values, line-height, letter-spacing, colors per element) is in **`05-design-system.md` §2**.

## UI style

- Radius: 12px for cards and inputs (`--radius: 0.75rem`), full pill shape for buttons.

### Mapping to shadcn/ui theme variables (`globals.css`)

| shadcn variable | Brand color |
|---|---|
| `--background` / `--card` / `--popover` | White `#FFFFFF` |
| `--foreground` | Ink `#16222B` |
| `--primary` | Beacon Amber `#F4A83A` |
| `--primary-foreground` | Baken Navy `#0E2A3B` |
| `--secondary` | Baken Navy `#0E2A3B` |
| `--secondary-foreground` | White `#FFFFFF` |
| `--muted` / `--accent` | Dune Sand `#F7F3EC` |
| `--muted-foreground` | Harbour Stone `#5E6B74` |
| `--accent-foreground` | Baken Navy `#0E2A3B` |
| `--border` / `--input` | Mist `#E3DED4` |
| `--ring` | Harbour Teal `#1D6B68` |
| `--destructive` | Signal Red `#B3261E` |

The extra brand tokens (`navy`, `teal`, `amber`, `sand`) are also exposed as Tailwind colors for section backgrounds and illustrations.
- Shadows: soft and low, e.g. `0 8px 24px rgb(14 42 59 / 0.08)`.
- Photography: real, warm, daylight images of Dutch and German brick houses and apartment buildings. No stock "handshake" clichés.
- Decorative motif: a subtle beacon-ray / horizon line used as section dividers.

## Tone of voice

| Do | Don't |
|----|-------|
| "We buy your rented home. The tenant simply stays." | "UNBEATABLE OFFER!!! Sell NOW" |
| Short sentences, use "u/je" consistently (NL: **je**, friendly-professional) | Jargon, legal speak |
| Concrete promises: "Reply within 48 hours" | Vague claims: "the best service" |
