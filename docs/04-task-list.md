# Huurbaken Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bilingual (NL/EN), responsive marketing site for Huurbaken whose single conversion is an owner submitting the lead form, live on HTTPS with a public repo.

**Architecture:** Next.js App Router, statically generated per locale via next-intl. The only server code is two Server Actions (`submitLead`, `submitContact`) that validate with shared Zod schemas, run an abuse guard, and hand off to a swappable `LeadNotifier` (Resend or console).

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), next-intl, Zod, React Hook Form, Resend, Vitest, Playwright, Netlify.

**Spec:** `docs/01-architecture.md`, `docs/02-brand-identity.md`, `docs/03-folder-structure.md`, `docs/05-design-system.md`

## Global Constraints

- Locales are exactly `nl` (default) and `en`; every URL is prefixed (`/nl/...`, `/en/...`).
- No hard-coded user-facing copy in components; all copy lives in `src/messages/{nl,en}.json` with identical key trees.
- CTA buttons: background `#F4A83A`, text `#0E2A3B`. White text on amber is forbidden.
- Fonts: Fraunces (headings/wordmark), Inter (body/UI), loaded only via `next/font/google`.
- UI building blocks come from shadcn/ui (`npx shadcn@latest add …`); do not hand-roll a component that shadcn provides.
- No third-party scripts in the browser (no analytics, no Google Fonts CDN, no captcha).
- No horizontal scroll at 360px width; tap targets ≥ 44px.
- All company data (address, phone, KvK/HRB, stats, testimonials) is fictional and marked as test data.
- Never copy another company's name, logo, or copy.
- Commit after every task and push to `main` (github.com/mehedihasansabbir220/Huurbaken). Deploy to Netlify happens in Task 10.

## Review Focus

1. **Notifier failure** (Resend down or bad key): the user sees a translated error banner, and **all entered values stay in the form** (no reset, no redirect). → test in Task 5 and Task 6.
2. **Postcode formats:** Dutch `1234 AB` / `1234ab` and German `10115` are all valid. `123`, `ABCD 12`, and an empty value are rejected. → test in Task 5.
3. **Double submit:** clicking "Send" twice quickly sends one lead. The button is disabled while the action is pending. → test in Task 6.
4. **Language switch on non-trivial routes:** switching on `/nl/aanbod-aanvragen?type=house&postcode=1234AB` lands on `/en/get-an-offer?type=house&postcode=1234AB`, and on `/nl/bedankt` it lands on `/en/thank-you`. → test in Task 4.
5. **Phone formats:** `+31 6 12345678`, `06-12345678`, and `+49 30 1234567` are accepted; `abc123` and fewer than 8 digits are rejected. → test in Task 5.

---

## Shared interfaces (defined once, used everywhere)

```ts
// src/lib/lead/schema.ts
export const PROPERTY_TYPES = ['apartment', 'house', 'multi_unit', 'mixed_use'] as const;
export const RENTAL_STATUS  = ['rented', 'partly', 'vacant'] as const;
export const TIMEFRAMES     = ['asap', '3m', '6m_plus', 'exploring'] as const;

export const propertyStepSchema: z.ZodObject<...>;   // propertyType, postcode, city, street?, units (1-500), rentalStatus
export const situationStepSchema: z.ZodObject<...>;  // timeframe?, message? (max 1000)
export const contactStepSchema: z.ZodObject<...>;    // firstName, lastName, email, phone, preferredContact ('phone'|'email'), consent (literal true)
export const leadSchema = propertyStepSchema.merge(situationStepSchema).merge(contactStepSchema);
export type LeadInput = z.infer<typeof leadSchema>;

export const contactSchema: z.ZodObject<...>;        // name, email, phone?, message (10-1000), consent (literal true)
export type ContactInput = z.infer<typeof contactSchema>;
// Zod error messages are i18n KEYS, e.g. 'errors.postcode', rendered via t(`form.${msg}`).

// src/lib/lead/guard.ts
export type GuardInput  = { honeypot: string; startedAt: number; ip: string; now?: number };
export type GuardResult = { ok: true } | { ok: false; reason: 'honeypot' | 'too_fast' | 'rate_limited' };
export function checkGuard(input: GuardInput): GuardResult;  // min 3000 ms; max 5 per ip per 10 min

// src/lib/lead/notifier.ts
export type LeadEvent =
  | { kind: 'lead'; locale: 'nl' | 'en'; data: LeadInput }
  | { kind: 'contact'; locale: 'nl' | 'en'; data: ContactInput };
export interface LeadNotifier { notify(event: LeadEvent): Promise<void> }  // throws on failure
export function getNotifier(env?: NodeJS.ProcessEnv): LeadNotifier;
// FORCE_NOTIFIER_ERROR==='1' → FailingNotifier (always throws; e2e only)
// else RESEND_API_KEY set → ResendNotifier, else → ConsoleNotifier

// src/lib/lead/actions.ts  ('use server')
export type ActionState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; fieldErrors?: Record<string, string>; formError?: 'rate_limited' | 'server' };
export async function submitLead(prev: ActionState, formData: FormData): Promise<ActionState>;
export async function submitContact(prev: ActionState, formData: FormData): Promise<ActionState>;
// Bot rejections (honeypot/too_fast) return { status: 'success' } silently, so bots learn nothing.

// Quick form → full form query params:  ?type=<PropertyType>&postcode=<string>
```

---

### Task 1: Scaffold, test tooling, repo, first deploy

**Files:** Create the project via `create-next-app`, `components.json` + `src/lib/utils.ts` via `shadcn init`, plus `vitest.config.ts`, `playwright.config.ts`, `tests/unit/smoke.test.ts`, `.env.example`, `.prettierrc`

**Interfaces:** Produces: scripts `dev`, `build`, `lint`, `test` (vitest run), `test:e2e` (playwright), plus the live URL.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (keep `docs/`)
- [ ] **Step 2:** Install the deps from `01-architecture.md` §3 + dev deps `vitest @vitejs/plugin-react jsdom @testing-library/react @playwright/test prettier prettier-plugin-tailwindcss`
- [ ] **Step 2b:** `npx shadcn@latest init` (base color neutral, CSS variables on) → `components.json` and `src/lib/utils.ts` exist
- [ ] **Step 3:** Write `tests/unit/smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `npm test` → PASS
- [ ] **Step 4:** Run `npm run build && npm run lint` → both exit 0
- [ ] **Step 5:** `git init`, commit `chore: scaffold next.js app with test tooling`, then push to `origin` = github.com/mehedihasansabbir220/Huurbaken
- [ ] ~~Step 6: deploy~~ → moved to Task 10 (Netlify, done by the client at the end)

**Done when:** build, lint and tests pass and the code is on the public repo.

---

### Task 2: Brand assets

**Files:** Create `public/brand/huurbaken-logo.svg`, `public/brand/huurbaken-logo-white.svg`, `public/brand/huurbaken-mark.svg`, `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png`, `public/og-image.png`, `src/components/brand/Logo.tsx`

**Interfaces:** Produces `<Logo variant?: 'color' | 'white' | 'mark'; className?: string />` (inline SVG, `role="img"`, `<title>Huurbaken</title>`).

- [ ] **Step 1:** Draw the mark on a 64×64 viewBox (house + roof beacon + 2 amber rays + keyhole door) using the brand colors only
- [ ] **Step 2:** Wordmark: render "huurbaken" in Fraunces 600 and convert it to outlined paths (opentype.js script in `scripts/outline-wordmark.mjs`); compose the horizontal lockup + white variant
- [ ] **Step 3:** Generate the ICO (16/32/48), apple-icon (180), and OG image (1200×630) from the SVGs with `sharp` + `png-to-ico` (`scripts/build-icons.mjs`)
- [ ] **Step 4:** Verify: open each SVG in the browser at 16px and 400px; `file src/app/favicon.ico` reports an ICO with 3 icons
- [ ] **Step 5:** Commit `feat(brand): logo, favicon, og image`

**Done when:** the logo is crisp at both sizes and the favicon shows in the tab on the live URL.

---

### Task 3: Design system

**Files:** Modify `src/app/globals.css`, `src/components/ui/button.tsx`; generate `src/components/ui/*` via the shadcn CLI; create `src/components/common/{Container,Section}.tsx`, `tests/unit/theme.test.ts`, `tests/unit/button.test.tsx`

**Interfaces:**
- Produces the shadcn components `button card badge accordion sheet form input label textarea select radio-group checkbox progress separator`
- `<Button>` keeps the shadcn API (`variant`, `size`, `asChild`) and adds `size: 'xl'` and the pill radius. Links are `<Button asChild><Link …/></Button>`
- `<Container>` (`max-w-[75rem]`, padding 20/32/40px) and `<Section tone?: 'white'|'sand'|'navy'>`

- [ ] **Step 1:** `theme.test.ts`: parse `globals.css` and assert:
  - `--primary` = `#F4A83A`, `--primary-foreground` = `#0E2A3B`, `--ring` = `#1D6B68`, `--radius` = `0.75rem`
  - `--text-h1` = `clamp(2.25rem, 1.6rem + 3.2vw, 3.75rem)` and `--text-body` = `clamp(1rem, 0.94rem + 0.3vw, 1.125rem)`
  - WCAG contrast(`--primary-foreground`, `--primary`) ≥ 4.5 and contrast(`--foreground`, `--background`) ≥ 4.5 (small `contrast(a,b)` helper in the test)

  Run → FAIL
- [ ] **Step 2:** `npx shadcn@latest add button card badge accordion sheet form input label textarea select radio-group checkbox progress separator`. If this CLI version no longer ships `form`, add `field` instead and use it in Task 6
- [ ] **Step 3:** Set the shadcn variables in `globals.css` using the mapping table in `02-brand-identity.md`, and add the brand colors `navy/teal/amber/sand` to `@theme`. Fonts via `next/font` → `--font-heading` (Fraunces) / `--font-sans` (Inter). Add the type-scale utilities (`text-h1` … `text-eyebrow`), shadows, `--radius-lg`, spacing and section padding exactly as in `05-design-system.md` §2–§5, plus the reduced-motion reset. Run `theme.test.ts` → PASS
- [ ] **Step 4:** `button.test.tsx`:
  - `<Button asChild><a href="/x">Go</a></Button>` renders an `<a>` with class `bg-primary` and `rounded-full`
  - `size="xl"` gives `h-14`

  Run → FAIL. Edit `button.tsx` (pill radius, `xl` size) → PASS
- [ ] **Step 5:** Create `Container` and `Section`; run `npm run build` → exit 0
- [ ] **Step 6:** Commit `feat(ui): shadcn/ui themed with brand tokens`

---

### Task 4: i18n routing + layout shell

**Files:** Create `src/i18n/{routing,navigation,request}.ts`, `src/middleware.ts`, `src/app/[locale]/layout.tsx`, `src/messages/{nl,en}.json`, `src/lib/site.ts`, `src/components/layout/{Header,MobileMenu,LanguageSwitcher,Footer,StickyCta,SkipLink}.tsx`, `tests/unit/messages.test.ts`, `tests/e2e/i18n.spec.ts`

**Interfaces:** Produces `routing` (with the `pathnames` table from `01-architecture.md` §5), typed `Link` / `usePathname` / `useRouter` / `getPathname`, and `site` (name, url, contact test data, nav keys).

- [ ] **Step 1:** Unit test `messages.test.ts`: the flattened key sets of `nl.json` and `en.json` are equal, and no value is an empty string. Run → FAIL (files missing)
- [ ] **Step 2:** E2E `i18n.spec.ts`:
  - `/` → URL `/nl`; `<html lang="nl">`
  - On `/nl/werkwijze`, clicking `EN` → `/en/how-it-works`
  - Review Focus #4: `/nl/aanbod-aanvragen?type=house&postcode=1234AB`, click `EN` → `/en/get-an-offer?type=house&postcode=1234AB`
  - `/nl/bedankt`, click `EN` → `/en/thank-you`

  Run → FAIL
- [ ] **Step 3:** Implement routing, middleware, and layout (`generateStaticParams`, `setRequestLocale`). The switcher uses `router.replace({pathname, query}, {locale})`
- [ ] **Step 4:** Build Header (solid on scroll), MobileMenu (shadcn `Sheet` from the right; Radix gives the focus trap, Esc and `aria-expanded`; the menu closes when a link is clicked), LanguageSwitcher (two `Button variant="ghost"` links `NL | EN`, current one has `aria-current`), Footer, StickyCta (mobile only, hidden on the offer page), and SkipLink. Add stub pages for every route so the e2e test can navigate
- [ ] **Step 5:** `npm test && npm run test:e2e` → PASS
- [ ] **Step 6:** Commit `feat(i18n): localized routing and layout shell`

---

### Task 5: Lead pipeline (schema, guard, notifier, actions)

**Files:** Create `src/lib/lead/{schema,guard,notifier,actions}.ts`, `tests/unit/{schema,guard,actions}.test.ts`

**Interfaces:** Produces everything in "Shared interfaces" above.

- [ ] **Step 1:** `schema.test.ts`:
  - Review Focus #2: postcodes `'1234 AB'`, `'1234ab'`, `'10115'` → success; `'123'`, `'ABCD 12'`, `''` → issue message `'errors.postcode'`
  - Review Focus #5: phones `'+31 6 12345678'`, `'06-12345678'`, `'+49 30 1234567'` → success; `'abc123'`, `'1234567'` → `'errors.phone'`
  - `consent: false` → `'errors.consent'`
  - `units: 0` → `'errors.units'`

  Run → FAIL
- [ ] **Step 2:** Implement the schemas. Postcode regex `/^(\d{4}\s?[a-zA-Z]{2}|\d{5})$/` (trimmed). Phone: strip spaces, dashes and brackets, then `/^\+?\d{8,15}$/`. Run → PASS
- [ ] **Step 3:** `guard.test.ts`:
  - non-empty honeypot → `honeypot`
  - `now - startedAt = 2000` → `too_fast`
  - the 6th call from the same ip within 10 min → `rate_limited`
  - the same ip after 10 min → ok

  Run → FAIL, implement (a `Map<ip, number[]>`, exported `__resetGuard()` for tests), → PASS
- [ ] **Step 4:** `actions.test.ts` with a mocked `getNotifier`:
  - a valid FormData → `{status:'success'}` and `notify` called once with `kind:'lead'`
  - an invalid email → `fieldErrors.email === 'errors.email'`, `notify` not called
  - Review Focus #1: `notify` throws → `{status:'error', formError:'server'}`
  - honeypot filled → `{status:'success'}`, `notify` not called

  Run → FAIL
- [ ] **Step 5:** Implement the notifier (Resend sends a plain-text email listing every field to `LEAD_NOTIFY_EMAIL`; Console does `console.info('[lead]', JSON)`) and the actions (read the ip from `headers().get('x-forwarded-for')`). Run → PASS
- [ ] **Step 6:** Commit `feat(lead): validated server actions with guard and notifier`

---

### Task 6: Form UI (quick, multi-step, contact)

**Files:** Create `src/components/forms/{QuickLeadForm,LeadForm,ContactForm}.tsx`, `tests/e2e/lead-form.spec.ts`

**Interfaces:**
- Consumes: `submitLead`, `submitContact`, `ActionState`, the step schemas, `PROPERTY_TYPES`, plus the shadcn `Form` / `FormField` / `FormItem` / `FormLabel` / `FormControl` / `FormMessage`, `Input`, `Select`, `RadioGroup`, `Checkbox`, `Textarea`, `Progress`, `Button`
- Produces: `<QuickLeadForm />`, `<LeadForm defaults?: {type?: PropertyType; postcode?: string} />`, `<ContactForm />`

- [ ] **Step 1:** E2E `lead-form.spec.ts` (with no Resend key, the Console notifier is used):
  - Quick form on `/nl` with postcode `1234AB` + type `house` → full form prefilled
  - Step 1 with an empty postcode, Next → Dutch error visible, focus on the postcode field
  - Complete all steps using only the keyboard → URL `/nl/bedankt`
  - Same flow on `/en` → `/en/thank-you`
  - Review Focus #3: double-click Send → the button has `disabled` while pending, and Playwright counts exactly **1** POST request carrying the `Next-Action` header
  - Review Focus #1: a second Playwright project starts the server with `FORCE_NOTIFIER_ERROR=1` → an error banner is visible and the email field still holds the typed value

  Run → FAIL
- [ ] **Step 2:** Use the shadcn `Form` components for every field (they wire up the label, `aria-describedby` and `aria-invalid`). `FormMessage` renders `t(`form.${error.message}`)` so Zod keys become translated text. Property type uses `RadioGroup` cards; timeframe uses `Select`
- [ ] **Step 3:** `QuickLeadForm`: a GET `<form action={getPathname('/get-an-offer')}>` with an `Input` (postcode), a shadcn `Select name="type"`, and a `Button size="xl"`; the browser builds the `?type=&postcode=` query
- [ ] **Step 4:** `LeadForm`: React Hook Form with `zodResolver(stepSchema[step])`, the shadcn `Progress` bar, Back/Next, hidden `company_website` + `startedAt` fields, and `useActionState(submitLead)`. On success → `router.push('/thank-you')`. On error → banner with `aria-live="polite"` and the values kept
- [ ] **Step 5:** `ContactForm`, the same pattern as a single step
- [ ] **Step 6:** `npm run test:e2e` → PASS. Commit `feat(forms): quick, multi-step and contact forms`

---

### Task 7: Home page

**Files:** Create `src/components/sections/{Hero,TrustBar,UspGrid,Steps,WhatWeBuy,Testimonials,FaqList,CtaBand}.tsx`, `public/images/*`; modify `src/app/[locale]/page.tsx`, `src/messages/*.json`

- [ ] **Step 1:** Download 4–6 Unsplash photos (residential brick houses or apartment blocks), resize them to ≤ 2000px wide, and record the photographer + URL in `public/images/CREDITS.md`
- [ ] **Step 2:** Build the sections in the order listed in `01-architecture.md` §5. The Hero contains `<QuickLeadForm />`, and only the hero image gets `priority`
- [ ] **Step 3:** Write the NL + EN copy (tone from `02-brand-identity.md`); `npm test` (message parity) → PASS
- [ ] **Step 4:** E2E: on `/nl` and `/en`, every element with `data-cta` links to the offer page; at 360px `document.documentElement.scrollWidth <= 360`. → PASS
- [ ] **Step 5:** Commit `feat(home): landing page sections`

---

### Task 8: Inner pages

**Files:** Modify the stub pages under `src/app/[locale]/*` and `src/messages/*.json`; create `src/app/[locale]/not-found.tsx`, `tests/e2e/pages.spec.ts`

- [ ] **Step 1:** E2E `pages.spec.ts`: for each of the 10 routes × 2 locales → status 200, exactly one `h1`, the `h1` text is non-empty, and the page has no horizontal scroll at 360px. `/nl/bestaat-niet` → localized 404 with a CTA. Run → FAIL on the empty stubs
- [ ] **Step 2:** Fill in each page from `01-architecture.md` §5. The FAQ uses the shadcn `Accordion type="single" collapsible` (about 10 Q&As; answers also go into the FAQPage JSON-LD, so they are indexable even when collapsed). Cards use shadcn `Card`. Get-an-offer = `LeadForm` + trust sidebar. Thank-you gets `robots: noindex`. Privacy and Imprint are marked as test data
- [ ] **Step 3:** `npm test && npm run test:e2e` → PASS. Commit `feat(pages): inner pages in nl and en`

---

### Task 9: SEO

**Files:** Create `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `tests/unit/seo.test.ts`

**Interfaces:** Produces `buildMetadata({ locale, page: keyof typeof routing.pathnames, title, description }): Metadata` and `organizationJsonLd()`, `faqJsonLd(items)`.

- [ ] **Step 1:** Test: `buildMetadata({locale:'nl', page:'/how-it-works', …})` → `alternates.canonical` ends in `/nl/werkwijze`, and `alternates.languages.en` ends in `/en/how-it-works` and `x-default` → `/nl/werkwijze`. Run → FAIL
- [ ] **Step 2:** Implement and use it in every page's `generateMetadata`; add the JSON-LD to the layout and FAQ page; add sitemap + robots. → PASS
- [ ] **Step 3:** `npm run build && npm start`, then `curl localhost:3000/sitemap.xml` → exactly 18 `<loc>` entries (10 routes × 2 locales, minus the 2 noindex thank-you pages). Commit `feat(seo): metadata, sitemap, json-ld`

---

### Task 10: Production QA and hardening

- [ ] **Step 1:** Add `netlify.toml` (`[build] command = "npm run build"`, `publish = ".next"`, Node 22), connect the GitHub repo in Netlify, and set `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`; deploy → `https://….netlify.app`
- [ ] **Step 2:** Run the Playwright suite against production: `BASE_URL=<live url> npm run test:e2e` → PASS
- [ ] **Step 3:** Submit one real test lead on production → the email arrives (or the `[lead]` line shows in the Netlify function logs)
- [ ] **Step 4:** Lighthouse mobile on `/nl` and `/nl/aanbod-aanvragen` → Perf ≥ 90, A11y / BP / SEO ≥ 95. Fix and re-run until they pass
- [ ] **Step 5:** Manual check in Chrome device mode at 390 / 768 / 1024 / 1440 + Safari + Firefox: menu, switcher, form
- [ ] **Step 6:** Commit any fixes `fix: qa findings`

---

### Task 11: README and submission

**Files:** Create `README.md`

- [ ] **Step 1:** README: live link, repo link, stack, local setup, env vars, test commands, a short architecture section (link to `/docs`)
- [ ] **Step 2:** Brand section: embedded logo + links to the 3 SVGs and favicon files, a color table (all HEX codes), font names (Fraunces, Inter) with links
- [ ] **Step 3:** Image credits (from `CREDITS.md`)
- [ ] **Step 4:** Commit + push; check the live site once more (`curl -sI` → 200)
- [ ] **Step 5:** Draft the reply email to Marstark with: live link, repo link, logo files, colors, fonts
