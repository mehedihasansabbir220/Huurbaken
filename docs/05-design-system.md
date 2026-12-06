# 05 — Design System

The exact visual rules for every screen. Brand meaning, logo and the color palette are in `02-brand-identity.md`; this doc decides **how** they are used. Every value here becomes a token in `src/app/globals.css` (Task 3).

---

## 1. Research: what we learned and what we take

Inspiration only. No layout, copy or asset is copied.

| Source | Finding | Our decision |
|---|---|---|
| Award-winning real-estate sites (Awwwards real-estate collection; DesignRush 2026 list) | Serif display + clean sans is the dominant pairing (e.g. a display serif with a grotesk for UI) | **Fraunces** (display) + **Inter** (UI/body) |
| Same | Dark base + one warm accent; the accent color is reserved for CTAs only | **Navy** base, **Amber only on CTAs** and the logo light |
| Same | Big numerals used as credibility ("150+ years") | A trust bar with large Fraunces numerals |
| Same | Flat nav of 4–6 items ending in an "Enquire" button; sticky header | 5 nav items + an amber "Get an offer" button; sticky header |
| Same | Heavy WebGL / 3D splash / parallax | **Rejected:** it hurts LCP and conversion for a lead-gen site. Subtle fades only |
| Lead-gen guides (HubSpot, VWO, Zoho 2026 checklist) | Hero clarity + primary CTA + short form explain most of the conversion difference | One-sentence H1, one primary CTA, a 2-field quick form in the hero |
| Same | Multi-step forms, one column, one question per row | 3-step form, single column, one field per row |
| Same | Remind users their data is safe, next to the form | Lock icon + "We never share your details" under every submit button |
| Same | CTA visible early on mobile | The quick form sits in the first viewport on 390px; sticky bottom CTA bar |
| Fluid type guides (web.dev, Utopia) | `clamp()` sizes in rem; unitless line-height ~1.5 body / ~1.1 headings; slight negative tracking on big headings | The type scale below |

Sources: [Awwwards real estate](https://www.awwwards.com/websites/real-estate/) · [DesignRush best real estate designs 2026](https://www.designrush.com/best-designs/websites/trends/best-real-estate-website-designs) · [Vide Infra award-winning examples](https://videinfra.com/blog/best-real-estate-websites-examples) · [HubSpot landing page best practices](https://blog.hubspot.com/marketing/landing-page-best-practices) · [VWO lead-gen landing pages](https://vwo.com/blog/lead-generation-landing-page/) · [Zoho landing page checklist 2026](https://www.zoho.com/landingpage/landing-page-checklist.html) · [web.dev typography](https://web.dev/learn/design/typography)

---

## 2. Typography

**Fonts:** Fraunces (headings, numerals, wordmark) · Inter (everything else). Both are loaded through `next/font/google` with `display: swap`, subsets `latin` + `latin-ext` (needed for German/Dutch characters such as ß, ä, ë).

Root font size: `16px`. Sizes are fluid between a **360px** and **1280px** viewport.

| Token | Element | Font / weight | Size mobile → desktop | CSS value | Line-height | Letter-spacing |
|---|---|---|---|---|---|---|
| `text-display` | Stats numerals | Fraunces 600 | 40 → 56px | `clamp(2.5rem, 2.1rem + 1.8vw, 3.5rem)` | 1.0 | -0.02em |
| `text-h1` | Page title (one per page) | Fraunces 600 | 36 → 60px | `clamp(2.25rem, 1.6rem + 3.2vw, 3.75rem)` | 1.08 | -0.02em |
| `text-h2` | Section title | Fraunces 600 | 28 → 44px | `clamp(1.75rem, 1.3rem + 2vw, 2.75rem)` | 1.15 | -0.015em |
| `text-h3` | Card / step title | Fraunces 600 | 22 → 28px | `clamp(1.375rem, 1.2rem + 0.8vw, 1.75rem)` | 1.25 | -0.01em |
| `text-h4` | Small heading, FAQ question | Inter 600 | 18 → 20px | `clamp(1.125rem, 1.05rem + 0.35vw, 1.25rem)` | 1.35 | 0 |
| `text-lead` | Intro under H1/H2 | Inter 400 | 18 → 21px | `clamp(1.125rem, 1rem + 0.5vw, 1.3125rem)` | 1.55 | 0 |
| `text-body` | Paragraphs | Inter 400 | 16 → 18px | `clamp(1rem, 0.94rem + 0.3vw, 1.125rem)` | 1.6 | 0 |
| `text-small` | Captions, hints, legal | Inter 400 | 14px | `0.875rem` | 1.5 | 0 |
| `text-eyebrow` | Label above H2 ("HOW IT WORKS") | Inter 600, UPPERCASE | 13px | `0.8125rem` | 1.4 | +0.08em |
| `text-button` | Buttons | Inter 600 | 16px (`xl`: 17px) | `1rem` / `1.0625rem` | 1 | 0 |
| `text-label` | Form labels | Inter 500 | 15px | `0.9375rem` | 1.4 | 0 |
| `text-input` | Input text | Inter 400 | **16px minimum** (stops iOS zooming on focus) | `1rem` | 1.5 | 0 |

**Rules:**
- Exactly one `h1` per page. Never skip heading levels.
- Text colors: headings in **Navy `#0E2A3B`**, body in **Ink `#16222B`**, secondary text in **Harbour Stone `#5E6B74`**. On navy sections: headings white, body `#FFFFFF` at 80% opacity (`rgb(255 255 255 / .8)`, still ≥ 7:1).
- Eyebrows are **Harbour Teal `#1D6B68`** (on navy backgrounds: Amber `#F4A83A`).
- Max line length: paragraphs `max-width: 65ch`, H1 `max-width: 18ch`, lead `max-width: 55ch`.
- Use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
- Numerals in stats use `font-variant-numeric: lining-nums tabular-nums`.
- Italic Fraunces may highlight **one word** in an H1 (e.g. "Sell your rented home, *simply*"), in Teal. Never more than one.

---

## 3. Color usage

Palette and HEX codes: `02-brand-identity.md`. Proportions per page: **60% white/sand, 30% navy, 10% amber.**

| Use | Color |
|---|---|
| Page background | White `#FFFFFF` |
| Alternating section background | Dune Sand `#F7F3EC` |
| Emphasis sections (trust bar, final CTA band, footer) | Baken Navy `#0E2A3B` |
| Primary CTA button | Beacon Amber `#F4A83A` bg + Navy text; hover Amber Deep `#E08E1B` |
| Secondary button | Navy bg + white text; hover Teal `#1D6B68` |
| Ghost / outline button | Transparent, 1.5px Navy border, Navy text; on navy: white border + text |
| Links in text | Teal `#1D6B68`, underlined (offset 3px), hover Navy |
| Icons | Teal in tinted circles (`#1D6B68` at 10% bg); on navy: Amber |
| Borders / dividers | Mist `#E3DED4` |
| Focus ring | 2px Teal `#1D6B68` with a 2px white offset (on navy: Amber) |
| Error / success | Signal Red `#B3261E` / Sea Green `#2E7D4F` |

**Never:** amber for body text, amber for anything that is not clickable (except the logo light), white text on amber.

---

## 4. Spacing, layout and grid

- **Spacing scale (4px base):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 → Tailwind `1 2 3 4 6 8 12 16 24 32`.
- **Section padding (vertical):** mobile 64px (`py-16`), tablet 80px (`md:py-20`), desktop 112px (`lg:py-28`).
- **Container:** `max-width: 1200px` (`max-w-7xl` is 1280; use a custom `max-w-[75rem]`), side padding 20px mobile / 32px tablet / 40px desktop.
- **Grid:** 4 columns mobile, 8 tablet, 12 desktop; gutter 16 / 24 / 32px.
- **Stack spacing inside a section:** eyebrow → H2 is 12px; H2 → lead is 16px; lead → content is 48px (mobile 32px).
- **Breakpoints:** `sm 640`, `md 768`, `lg 1024`, `xl 1280`.

---

## 5. Shape, depth, borders

| Token | Value | Use |
|---|---|---|
| `--radius` | `0.75rem` (12px) | Cards, inputs, selects, images |
| `--radius-lg` | `1.25rem` (20px) | Hero form card, large image blocks |
| `rounded-full` | pill | All buttons, badges |
| `shadow-sm` | `0 1px 2px rgb(14 42 59 / .06)` | Inputs, small cards |
| `shadow-md` | `0 8px 24px rgb(14 42 59 / .08)` | Cards on hover, header when scrolled |
| `shadow-lg` | `0 24px 48px -12px rgb(14 42 59 / .18)` | Hero form card |
| Border | `1px solid #E3DED4` | Cards, inputs, dividers |

---

## 6. Components (shadcn/ui, themed)

### Buttons
| Size | Height | Padding x | Use |
|---|---|---|---|
| `md` | 44px (minimum tap target) | 20px | Header CTA, inline |
| `lg` | 52px | 28px | Section CTAs |
| `xl` | 56px | 32px | Hero + form submit (full width on mobile) |

Primary buttons have a trailing `ArrowRight` icon (16px) that slides 2px on hover. Loading state: spinner + label "Sending…", `disabled`.

### Form fields
- Height 48px, radius 12px, 1px Mist border, white background, 16px text.
- The label sits above the field (never placeholder-only); hint text below in `text-small` Stone.
- Focus: Teal border + ring. Error: Red border + message below with an `AlertCircle` icon.
- Property type is chosen from **selectable cards** (icon + label, 2×2 grid), not a dropdown.
- Progress: "Step 1 of 3" (`text-small`) + 6px Teal progress bar.
- Under the submit button: 🔒 "Free and without obligation. We never share your details." (`text-small`).

### Cards
White, 1px Mist border, radius 12px, padding 24px (desktop 32px). Hover (if clickable): `shadow-md` + translateY(-2px).

### Header
- Height 72px (mobile 64px). Transparent over the hero, then white + `shadow-md` after 16px of scroll.
- Left: logo (height 32px). Centre: 5 links (Inter 500, 15px). Right: `NL | EN` switch + amber "Get an offer" button (`md`).
- Below `lg`: logo + hamburger → shadcn Sheet from the right, full-height, links at 20px, CTA at the bottom.

### Sticky mobile CTA (< 768px)
A bottom bar of 64px, white, top border. It holds a full-width amber "Get a free offer" button. It appears after the hero has scrolled out of view and is hidden on the offer page.

### Footer
Navy background. 4 columns (logo + tagline · pages · contact · legal) → stacked on mobile. White text at 80%, link hover Amber. A bottom row with © and the "test data" note.

---

## 7. Page patterns

### Home hero (the most important screen)
- **Desktop (≥1024):** 2 columns 7/5. Left: eyebrow, H1, lead, 3 trust ticks (✓ The tenant stays · ✓ No fees · ✓ Reply within 48h). Right: the **quick form card** (white, `radius-lg`, `shadow-lg`) overlapping a photo of a brick rental building with a soft navy gradient.
- **Tablet:** 1 column, form card full width under the text, photo as background.
- **Mobile (390):** H1 (36px) + lead + form card all fit within ~1.3 screens. The trust ticks wrap below the form.
- Sand background with a faint beacon-ray line motif in the top-right.

### Section rhythm on Home
`Hero (sand)` → `Trust bar (navy, 4 big numerals)` → `USPs (white, 4 cards)` → `How it works (sand, 4 numbered steps with a connecting line)` → `What we buy (white, image cards)` → `Testimonials (sand)` → `FAQ teaser (white)` → `CTA band (navy, H2 + amber button)` → `Footer (navy)`.

### Get-an-offer page
- Desktop: 2 columns 7/5. Left: the multi-step form card. Right: a sticky sidebar with trust points, a photo of a "contact person" (placeholder), and a phone number.
- Mobile: form first, sidebar content below.

---

## 8. Imagery and icons

- Photos: daylight, warm, real Dutch/German brick terraced houses, canal houses, small apartment blocks. Avoid handshakes, keys-in-hand clichés and luxury interiors (wrong audience).
- Treatment: radius 12/20px; `object-cover`; aspect ratios 4:3 for cards and 5:4 for the hero; a navy gradient overlay (`from-navy-900/60`) only when text sits on top.
- Format: WebP/AVIF via `next/image`, hero ≤ 200KB.
- Icons: lucide, 1.75px stroke, 24px (20px inline), Teal.

---

## 9. Motion

- Default: `150ms ease-out` for hover and color changes; `250ms` for Sheet and accordion.
- Sections fade up 12px on first view (CSS `@starting-style` / IntersectionObserver, once). Never on the hero, so LCP is not delayed.
- Under `prefers-reduced-motion: reduce`, all transitions are 0ms and nothing animates.
- No parallax, no autoplay video, no scroll-jacking.

---

## 10. Accessibility checks tied to design

- Text contrast ≥ 4.5:1 (large text ≥ 3:1): every pair in this doc is checked in `02-brand-identity.md`.
- Tap targets ≥ 44×44px.
- Focus is always visible (Teal / Amber ring).
- Errors are never shown by color alone (icon + text).
