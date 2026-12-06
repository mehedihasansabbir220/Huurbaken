# 01 — Architecture

## 1. Product goal and how we measure it

**Primary conversion:** a property owner submits the lead form (name, contact, property details).

Every design decision is checked against one question: *does this get more qualified owners to submit the form?*

Consequences:
- A short lead form is visible **above the fold** on the home page (start with 2 fields; the rest comes after).
- Every page ends with the same CTA band ("Get a free offer").
- A sticky "Get an offer" button in the header, plus a sticky bottom bar on mobile.
- Trust signals sit next to the form: no fees, no obligation, the tenant stays, reply within 48h, GDPR.
- The form never loses data: client-side validation, server-side validation, clear inline errors.

## 2. Target audience

| Persona | Situation | What they need to hear |
|---------|-----------|------------------------|
| Private landlord (55+) | Owns 1 to 5 rented flats, tired of managing them | "We buy with the tenant in place. No renovation, no viewings." |
| Heir / estate | Inherited a rented house | "Simple, fast, fair price, we handle the paperwork." |
| Small investor | Owns a rented building (multiple units) | "We buy whole portfolios, discreetly, and pay in cash." |

Tone: calm, honest, no-nonsense. Plain language and no aggressive sales talk.

## 3. Tech stack (and why)

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | Static generation for speed and SEO, Server Actions for the form; runs on Netlify through its Next.js runtime (OpenNext) |
| Styling | **Tailwind CSS v4** | Fast to build, design tokens in one CSS file, small output |
| i18n | **next-intl** | Locale routing (`/nl`, `/en`), translated pathnames, typed messages, works in Server Components |
| Forms | **React Hook Form + Zod** (one schema shared by client and server) | One source of truth for validation |
| Lead delivery | **Server Action → Resend email** (adapter pattern; falls back to a server log when no API key is set) | No database needed for a test site; the adapter can be swapped for a CRM webhook later |
| Spam protection | Honeypot field + minimum time-to-submit + simple in-memory rate limit | No captcha friction on the main conversion |
| Fonts | `next/font/google` (self-hosted at build time) | No requests to Google from the browser, so better for GDPR and performance |
| UI components | **shadcn/ui** (Radix UI primitives, copied into `src/components/ui`, themed with our brand tokens) | Accessible behaviour for free (focus trap, keyboard, ARIA), and we own the code, so the look stays fully custom |
| Icons | `lucide-react` (shadcn default) | Open source, tree-shakeable |
| Images | Free Unsplash photos, downloaded into `/public/images`, served through `next/image` | No hotlinking, automatic AVIF/WebP and responsive sizes |
| Linting | ESLint (next config) + Prettier | Consistent code |
| Hosting | **Netlify** (free tier, automatic HTTPS, deploy previews; Next.js auto-detected with `@netlify/plugin-nextjs`). Deployed at the end (Task 10), from the GitHub repo | Chosen by the client; supports SSG, Server Actions and the proxy |
| Testing | **Vitest** (unit) + **Playwright** (e2e) | See §12 |
| Repo | **GitHub** (public) | Required deliverable |

**Rejected:** a CMS (too much for 24h, and content lives fine in JSON translation files), a database (not needed, because the lead goes straight to email), and closed UI kits like MUI or Chakra (hard to brand and heavy; shadcn/ui gives us accessible primitives whose source we own and restyle).

## 4. Rendering model

```
Browser ──► Netlify (proxy.ts: locale detection / redirect)
             │
             ├─► Static pages (SSG at build, per locale)  ── HTML + CSS, almost no JS
             │
             └─► Server Actions  submitLead / submitContact (prev, formData) → ActionState
                    ├─ Zod validation (leadSchema / contactSchema, shared with client)
                    ├─ checkGuard: honeypot + min 3s + 5 per IP per 10 min
                    └─ getNotifier() → LeadNotifier.notify(event)
                          ├─ ResendNotifier  (if RESEND_API_KEY)
                          ├─ ConsoleNotifier (fallback, visible in Netlify function logs)
                          └─ FailingNotifier (FORCE_NOTIFIER_ERROR=1, e2e only)
```

- All marketing pages are **statically generated** (`generateStaticParams` per locale).
- Only interactive pieces are Client Components: forms, the mobile menu (shadcn Sheet), and the FAQ accordion. Everything else is a Server Component.

## 5. Sitemap and routes

Default locale: **nl**. `/` redirects to `/nl` (or `/en` based on `Accept-Language`).

| Page | NL path | EN path | Purpose |
|------|---------|---------|---------|
| Home | `/nl` | `/en` | Hero + quick form, USPs, how it works, what we buy, testimonials, FAQ teaser, CTA |
| How it works | `/nl/werkwijze` | `/en/how-it-works` | 4 steps from contact to notary, with a timeline |
| What we buy | `/nl/wat-wij-kopen` | `/en/what-we-buy` | Property types and owner situations |
| About | `/nl/over-ons` | `/en/about` | Story, values, numbers (test data) |
| FAQ | `/nl/veelgestelde-vragen` | `/en/faq` | Accordion, with FAQPage JSON-LD |
| Get an offer (main form) | `/nl/aanbod-aanvragen` | `/en/get-an-offer` | Full multi-step lead form |
| Thank you | `/nl/bedankt` | `/en/thank-you` | Confirmation + what happens next (noindex) |
| Contact | `/nl/contact` | `/en/contact` | Address, phone, email, short form |
| Privacy | `/nl/privacy` | `/en/privacy` | GDPR text (test) |
| Impressum | `/nl/impressum` | `/en/imprint` | Legal notice required for German companies (test data) |
| 404 | n/a | n/a | Localized not-found page with a CTA |

## 6. Internationalization

- `next-intl` with `localePrefix: 'always'` and **localized pathnames** (table above).
- Messages live in `src/messages/nl.json` and `src/messages/en.json` with the **same key tree**. A type-check makes sure no key is missing.
- **Language switch** (header + mobile menu) keeps the user on the *same page* in the other language and remembers the choice in the `NEXT_LOCALE` cookie.
- `<html lang>` is set per locale. Every page has `hreflang` alternates (`nl`, `en`, `x-default`).
- Form validation errors are translated too (Zod error keys are mapped to messages).

## 7. Lead form design

**Quick form (hero):** postcode + property type, then "Get a free offer". It goes to the full form with those fields prefilled (query params).

**Full form, 3 steps with a progress bar:**
1. **Property:** type (apartment / house / multi-unit building / commercial-mixed), postcode, city, street + number (optional), number of units, is it currently rented (yes / partly / no)
2. **Situation (optional):** timeframe (asap / 3 months / 6+ months / just exploring), free-text message
3. **Contact:** first name, last name, email, phone, preferred contact (phone / email), GDPR consent checkbox

The same `leadSchema` (Zod) is used on the client and the server. The Server Action returns an `ActionState` (`success`, or `error` with `fieldErrors` / `formError`); exact types are in `04-task-list.md` → Shared interfaces. On success the user goes to `/bedankt` or `/thank-you`. **On failure every typed value stays in the form.**

Postcode accepts Dutch (`1234 AB`) and German (`10115`) formats. Phone accepts NL/DE formats with or without `+`.

**Contact form** (contact page): name, email, phone (optional), message, consent. It uses `contactSchema` + `submitContact` and goes through the same guard and notifier.

Abuse protection: a hidden `company_website` honeypot field, rejection if submitted less than 3 seconds after render, and at most 5 submits per IP per 10 minutes. Bots get a fake success. Note: the in-memory rate limit is per serverless instance, so it's best-effort. A real deployment would use Upstash/KV.

## 8. SEO

- `generateMetadata` per page and locale (title template `%s | Huurbaken`, description, canonical, alternates).
- `app/sitemap.ts` (all locales) and `app/robots.ts`.
- Open Graph image (static branded PNG) + `twitter:card`.
- JSON-LD: `Organization` (in the layout) and `FAQPage` (on the FAQ page).
- Semantic HTML: one `h1` per page, landmarks (`header`, `nav`, `main`, `footer`).

## 9. Performance budget

| Metric | Target |
|--------|--------|
| Lighthouse Performance (mobile) | ≥ 90 |
| Lighthouse Accessibility / Best Practices / SEO | ≥ 95 |
| LCP | < 2.5 s |
| CLS | < 0.05 |
| JS on marketing pages | Minimal (only the header menu, language switch and forms are client code) |

How: SSG, `next/image` with `priority` on the hero image only, self-hosted fonts with `display: swap`, no third-party scripts.

## 10. Accessibility (WCAG 2.1 AA)

- Color contrast ≥ 4.5:1 for text (checked in the brand doc).
- Full keyboard navigation, visible `:focus-visible` ring, a "skip to content" link.
- Every input has a `<label>`. Errors are linked with `aria-describedby` and announced with `aria-live`.
- The mobile menu traps focus, closes on Esc, and uses `aria-expanded`.
- `prefers-reduced-motion` is respected.

## 11. Responsive strategy

Mobile-first Tailwind. Breakpoints: `sm 640`, `md 768` (tablet), `lg 1024` (desktop), `xl 1280`.
Test widths: **360, 390, 768, 1024, 1440**.

## 12. Testing strategy

| Layer | Tool | Covers |
|-------|------|--------|
| Unit | **Vitest** | Zod schemas (postcode/phone/consent), guard, actions (mocked notifier), message key parity NL = EN, SEO metadata |
| End-to-end | **Playwright** (Chromium, mobile + desktop viewports) | Locale redirect, language switch keeps the page + query, full form by keyboard in both languages, double-submit, notifier-failure keeps data, every page has one `h1` and no horizontal scroll at 360px |
| Manual | Lighthouse, Safari/Firefox, device mode | Performance targets, cross-browser look |

`npm test` and `npm run test:e2e` must pass before every commit that closes a task. The e2e suite also runs against production (`BASE_URL=…`).

## 13. Environment variables

| Name | Required | Purpose |
|------|----------|---------|
| `RESEND_API_KEY` | no | Sends lead emails; without it, leads go to the server log |
| `LEAD_NOTIFY_EMAIL` | no | Recipient of lead emails |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical URLs, sitemap, OG |
| `FORCE_NOTIFIER_ERROR` | test only | `1` makes every notify throw (e2e for the error path) |

## 14. Definition of done (whole project)

- All pages exist in NL + EN, and the switch works on every page.
- The form submits successfully in production, with validation errors in both languages.
- `npm test` and `npm run test:e2e` pass locally and against production.
- No horizontal scroll at 360px. Layouts are checked on tablet and desktop.
- Lighthouse targets are met on the home page (mobile).
- Live on HTTPS (Netlify) + public GitHub repo + README with brand assets, colors and fonts.
