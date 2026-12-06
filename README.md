<p align="center">
  <img src="public/brand/huurbaken-logo.svg" alt="Huurbaken" width="320" />
</p>

# Huurbaken – website

**We buy your rented home. The tenant simply stays.**

Huurbaken is a fictional German company that buys rented homes and buildings directly from their owners.
This is its bilingual (Dutch / English) marketing website, built for the Marstark *Senior Web Developer – AI-Native Builder* challenge.
The main goal of every page: **owners leave their details**.

| | |
|---|---|
| **Live site** | https://soft-smakager-704b41.netlify.app |
| **Repository** | https://github.com/mehedihasansabbir220/Huurbaken |
| **Languages** | Dutch (default) `/nl` · English `/en`, with a language switch that keeps you on the same page |

> All company data (address, phone, register numbers, figures, testimonials) is **fictional test data** and is labelled as such on the site.

---

## What's inside

- **10 pages × 2 languages** with localized URLs (`/nl/werkwijze` ↔ `/en/how-it-works`) and a localized 404:
  home, how it works, what we buy, about, FAQ, get an offer, thank you, contact, privacy, imprint.
- **Lead capture everywhere:** a quick form in the hero (postcode + property type), a 3-step offer form with progress bar,
  clickable property cards that preselect the type, a contact form, and a sticky mobile CTA.
- **Forms that respect people:** one Zod schema validates on the client *and* the server, errors are translated and announced
  to screen readers, Dutch (`1234 AB`) and German (`10115`) postcodes and NL/DE phone formats are accepted,
  double clicks send once, and **if sending fails every typed value stays in the form**.
- **Spam protection:** hidden honeypot field, minimum fill time, and a per-IP rate limit. Bots get a fake success.
- **Lead delivery:** each lead is emailed to the team via [Resend](https://resend.com) (reply-to = the owner's email).
  Without an API key leads are written to the server log, so the site works out of the box.
- **SEO:** per-page title/description, canonical + `hreflang` (nl, en, x-default), Open Graph image, `sitemap.xml` (18 URLs),
  `robots.txt`, Organization and FAQPage JSON-LD.
- **Accessible and fast:** semantic landmarks, one `h1` per page, skip link, keyboard-friendly forms, reduced-motion support.
  Lighthouse mobile on the live site: **100 / 100 / 100 / 100** (home and offer page).

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components, Turbopack) · React 19 · TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) with brand tokens · [shadcn/ui](https://ui.shadcn.com) components · [lucide](https://lucide.dev) icons |
| i18n | [next-intl](https://next-intl.dev) with localized pathnames |
| Forms | React Hook Form + [Zod](https://zod.dev) (shared schema) |
| Email | [Resend](https://resend.com) behind a small notifier interface |
| Tests | [Vitest](https://vitest.dev) (unit) · [Playwright](https://playwright.dev) (end-to-end, desktop + mobile) |
| Hosting | [Netlify](https://www.netlify.com) (`netlify.toml`) |

## Run it locally

Requires **Node.js 22**.

```bash
git clone https://github.com/mehedihasansabbir220/Huurbaken.git
cd Huurbaken
npm install
cp .env.example .env.local   # optional: add your Resend key to receive lead emails
npm run dev                  # http://localhost:3000 → redirects to /nl or /en
```

### Environment variables

| Variable | Required | What it does |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Production | Public URL for canonical links, sitemap and Open Graph. Falls back to Netlify's `URL`. |
| `RESEND_API_KEY` | No | Resend API key (`re_…`). Without it, leads are logged on the server instead of emailed. |
| `LEAD_NOTIFY_EMAIL` | With Resend | Inbox that receives leads. With the default sender this must be your Resend account email. |
| `LEAD_FROM_EMAIL` | No | Sender address. Needs a verified domain in Resend; empty = Resend's test sender. |
| `LEAD_NOTIFIER`, `FORCE_NOTIFIER_ERROR`, `LEAD_RATE_LIMIT` | Tests only | Used by the e2e test servers (log-only notifier, forced failure, higher rate limit). |

### Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm start          # serve the production build
npm run lint       # ESLint
npm test           # unit tests (Vitest)
npm run test:e2e   # end-to-end tests (Playwright; builds and starts its own servers)
BASE_URL=https://soft-smakager-704b41.netlify.app npm run test:e2e   # run the e2e suite against the live site
```

The e2e servers never send real email: they run with `LEAD_NOTIFIER=console`, even if your `.env` has a live Resend key.

## How to test it (5 minutes)

On the live site, or locally with `npm run dev`:

1. **Language switch** – open [/nl/werkwijze](https://soft-smakager-704b41.netlify.app/nl/werkwijze), click **EN** → you land on `/en/how-it-works`, not on the home page.
2. **Quick form → full form** – on the [home page](https://soft-smakager-704b41.netlify.app/nl) enter postcode `1234 AB`, pick a type, submit → the offer form opens with both prefilled.
3. **Validation** – try postcode `12` → a translated error appears and focus moves to the field. `10115` (German) and `1234AB` are accepted.
4. **Submit a lead** – finish all 3 steps → *Thank you* page. With Resend configured, an email *"New lead: …"* arrives in `LEAD_NOTIFY_EMAIL`.
5. **Mobile** – narrow the window: the menu becomes a slide-in sheet and a sticky "Get a free offer" button appears after scrolling.
6. **404** – open [/nl/bestaat-niet](https://soft-smakager-704b41.netlify.app/nl/bestaat-niet) → a Dutch 404 page with a CTA.

## Architecture

```
src/
  app/[locale]/        pages (one folder per route, English folder names; Dutch URLs come from i18n/routing.ts)
  app/sitemap.ts, robots.ts, icon.svg, favicon.ico, apple-icon.png
  components/
    layout/            header, footer, language switcher, mobile menu, sticky CTA
    sections/          home and page sections (hero, trust bar, steps, FAQ, CTA band, …)
    forms/             quick form, 3-step lead form, contact form, field helpers
    ui/                shadcn/ui components (patched to the design system)
    brand/             logo component
  lib/lead/            schema (Zod), server actions, spam guard, notifier (Resend / console)
  lib/seo.ts           metadata, hreflang, JSON-LD builders
  i18n/                routing (locales + localized pathnames), request config
  messages/nl.json, en.json   all copy, same key tree (checked by a test)
tests/unit, tests/e2e
docs/                  architecture, brand identity, folder structure, task list, design system
```

The full write-up lives in [`/docs`](docs): [architecture](docs/01-architecture.md) · [brand identity](docs/02-brand-identity.md) ·
[folder structure](docs/03-folder-structure.md) · [task list](docs/04-task-list.md) · [design system](docs/05-design-system.md).

## Brand

**Huurbaken** = *huur* (rent) + *baken* (beacon). A fixed point that guides owners of rented property to a simple sale.
The mark is a house whose gable holds a beacon light with three amber rays; the door is a keyhole.

| Logo (color) | Logo (white, on navy) | Mark |
|---|---|---|
| <img src="public/brand/huurbaken-logo.svg" alt="Huurbaken logo" width="220" /> | <img src="public/brand/huurbaken-logo-white.svg" alt="Huurbaken logo white" width="220" style="background:#0E2A3B" /> | <img src="public/brand/huurbaken-mark.svg" alt="Huurbaken mark" width="56" /> |

**Files**

| File | Use |
|---|---|
| [`public/brand/huurbaken-logo.svg`](public/brand/huurbaken-logo.svg) | Primary horizontal logo |
| [`public/brand/huurbaken-logo-white.svg`](public/brand/huurbaken-logo-white.svg) | Logo for dark backgrounds |
| [`public/brand/huurbaken-mark.svg`](public/brand/huurbaken-mark.svg) | Symbol only |
| [`src/app/icon.svg`](src/app/icon.svg) | SVG favicon (adapts to dark mode) |
| [`src/app/favicon.ico`](src/app/favicon.ico) | ICO favicon, 16/32/48 px |
| [`src/app/apple-icon.png`](src/app/apple-icon.png) | iOS home-screen icon, 180×180 |
| [`public/og-image.png`](public/og-image.png) | Social share image, 1200×630 |

All SVGs use outlined paths, so they render the same without the font installed. They are generated by
[`scripts/build-brand.mjs`](scripts/build-brand.mjs).

### Colors

| | Name | HEX | Use |
|---|---|---|---|
| ![#0E2A3B](https://placehold.co/24x24/0E2A3B/0E2A3B.png) | Baken Navy | `#0E2A3B` | Primary brand color, headings, header/footer and dark bands |
| ![#1D6B68](https://placehold.co/24x24/1D6B68/1D6B68.png) | Harbour Teal | `#1D6B68` | Links, icons, highlights |
| ![#F4A83A](https://placehold.co/24x24/F4A83A/F4A83A.png) | Beacon Amber | `#F4A83A` | Call-to-action buttons (always with navy text), logo light |
| ![#E08E1B](https://placehold.co/24x24/E08E1B/E08E1B.png) | Amber Deep | `#E08E1B` | CTA hover |
| ![#F7F3EC](https://placehold.co/24x24/F7F3EC/F7F3EC.png) | Dune Sand | `#F7F3EC` | Section backgrounds |
| ![#FFFFFF](https://placehold.co/24x24/FFFFFF/FFFFFF.png) | White | `#FFFFFF` | Cards, forms |
| ![#16222B](https://placehold.co/24x24/16222B/16222B.png) | Ink | `#16222B` | Body text |
| ![#5E6B74](https://placehold.co/24x24/5E6B74/5E6B74.png) | Harbour Stone | `#5E6B74` | Secondary text |
| ![#E3DED4](https://placehold.co/24x24/E3DED4/E3DED4.png) | Mist | `#E3DED4` | Borders, dividers |
| ![#2E7D4F](https://placehold.co/24x24/2E7D4F/2E7D4F.png) | Sea Green | `#2E7D4F` | Success states |
| ![#B3261E](https://placehold.co/24x24/B3261E/B3261E.png) | Signal Red | `#B3261E` | Form errors |

All text/background pairs used on the site pass WCAG AA. White text on amber is never used.

### Fonts

| Role | Font | Weights | Source |
|---|---|---|---|
| Headings, numbers, wordmark | **[Fraunces](https://fonts.google.com/specimen/Fraunces)** | 600 (variable, optical size axis) | Google Fonts, self-hosted via `next/font` |
| Body, UI, forms | **[Inter](https://fonts.google.com/specimen/Inter)** | 400 / 500 / 600 | Google Fonts, self-hosted via `next/font` |

Fonts are served from the site's own domain: the browser makes no requests to Google (GDPR-friendly).

## Image credits

Photos from [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license), cropped and compressed for the web.
Details per file in [`public/images/CREDITS.md`](public/images/CREDITS.md).

| Image | Photo |
|---|---|
| Home hero | [Cobblestone street with brick buildings, Delft](https://unsplash.com/photos/eMrePQR_TI8) – RoonZ nl |
| Houses | [Row of brick houses with blue shutters](https://unsplash.com/photos/lKW6euiz6Ps) |
| Apartments | [Buildings along the water, Amsterdam](https://unsplash.com/photos/nrpuo1YS590) |
| Residential buildings | [Apartment facade in light and shadow](https://unsplash.com/photos/90kZ3TlPhho) – Theo Laflamme |
| Mixed-use | [Historic buildings in Amsterdam](https://unsplash.com/photos/qHGvOq-GIP4) – Rafael Sales |
| About | [Traditional Dutch houses, Ameland](https://unsplash.com/photos/oUKwVgGNWdQ) – Julia Taubitz |

Icons: [lucide](https://lucide.dev) (ISC license). Logo, favicon and Open Graph image: original work for this project.
