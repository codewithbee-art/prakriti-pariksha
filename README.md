# Prakriti Pariksha — Ayurvedic Body Constitution Self-Assessment

A clean, modern, single-question-at-a-time Prakriti Pariksha built with Next.js (App Router) and
TypeScript. It is a dedicated white / blue sub-app of drbishnuacharya.com: a layered page canvas
(`linear-gradient(180deg, #EFF6FF 0%, #F8FAFC 35%, #F1F5F9 100%)`) with soft `#DBEAFE` ambient
glows, `#1E40AF` royal-blue headings, `#1E3A8A` deep-navy accents and `#FFFFFF` reserved for
elevated cards. Playfair Display headings and Source Sans 3 body copy carry the editorial medical
feel. The visitor takes the assessment and books a consultation internally at `/book-appointment`,
with clear routes back to the main clinic website.

The entire sub-app is bilingual: **Nepali (`ne`) is the default** and English (`en`) is one click
away from the header pill toggle. Every visible string — chrome, landing page, 30 questions with all
90 options, the full clinical report and the booking form — switches immediately, even mid-quiz,
without losing answers or form state.

The report can be **printed** or **downloaded as a PDF** (a mobile-safe fallback for browsers where
printing is unreliable), the footer is a deep-navy four-column footer matched to the main clinic
site, and every route ships bilingual SEO metadata plus Open Graph / Twitter cards for WhatsApp,
Facebook and other link previews.

## Run it

Requires Node.js 18.18+ (tested on Node 22 with Next 15).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

For production builds, set `NEXT_PUBLIC_SITE_URL` to the public origin (for example
`https://prakriti.drbishnuacharya.com`) so canonical, Open Graph and Twitter URLs resolve to the
live domain. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` are used automatically when
the variable is unset; the fallback is `https://prakriti.drbishnuacharya.com`. See `.env.example`.

## Routes

| Route | What it does |
| --- | --- |
| `/` | Clinic landing page (hero, three doshas, approach, CTA to the test). |
| `/prakriti-test` | The assessment — intro, 30-question stepper, result report. |
| `/book-appointment` | Booking form. Accepts `?prakriti=<key>` and shows the attached constitution to the doctor. |
| `/book-appointment?prakriti=vata-pitta` | Keys: `vata`, `pitta`, `kapha`, `vata-pitta`, `pitta-kapha`, `vata-kapha`, `tridosha`. |
| any unknown path | Localized 404 page (`app/not-found.tsx`) with links back to home and the assessment. |

## Navigation

- **Header** — brand mark links to `/`; primary navigation is internal: `Prakriti Home` (`/`),
  `Take Assessment` (`/prakriti-test`) and `Book Consultation` (`/book-appointment`, carrying
  `?prakriti=<key>` once a result exists). The far-right outline pill `← Back to Main Clinic` is the
  only external header link and points to `https://www.drbishnuacharya.com`.
- **Footer** — a deep-navy (`#1E3A8A`) four-column footer matched to the main clinic website:
  brand/clinic blurb with a prominent white **`डा. बिष्णु आचार्यको मुख्य वेबसाइटमा फर्कनुहोस्`** /
  `Back to Dr. Bishnu Acharya Main Website` pill button, internal Prakriti Pariksha links, main
  clinic links (`Clinic Home`, `About`, `Services`, `Ayurveda`), and the three doshas with coloured
  dots. It collapses 4 → 2 → 1 columns at `980px` / `640px`, uses 64px vertical padding (56px on
  phones), and ends with a copyright + educational-disclaimer bar.
- **Language toggle** — a `नेपाली | EN` pill with a globe icon sits beside the header actions.
  The choice is stored in `localStorage` under `pp.lang`; Nepali is used until the visitor chooses
  otherwise. Switching only swaps copy — quiz answers, the current question, scores and booking
  selections are preserved.

## Visual system

- **Canvas** — the fixed top-to-bottom gradient above is set on `body`; `--bg-page-base: #F8FAFC`
  backs it and a fixed `.ambientCanvas` layer adds soft `#DBEAFE` radial glows behind the content.
  Pure `#FFFFFF` is only used inside elevated cards and controls.
- **Home** — tinted hero banner (`#DBEAFE` at 60% fading to transparent) with decorative
  geometric lotus rings in `#1E40AF` at 10%; the three doshas sit in white cards with colored top
  accent bars and `0 10px 30px -10px rgba(30, 64, 175, 0.12)` shadows.
- **Quiz** — the question card sits inside a softly tinted framed container with a `#DBEAFE`/40
  header bar showing the current section (`Section 1: Physical Blueprint`) and progress segments
  filled with an `#1E40AF → #1E3A8A` gradient. Option cards are `#FFFFFF` with `#E2E8F0` borders;
  hover is `#EFF6FF` with an `#1E40AF` border; the selected answer is highlighted in deep `#1E3A8A`.
- **Result** — the dominant dosha summary is a deep `#1E40AF → #1E3A8A` gradient hero with white
  and `#DBEAFE` typography, a white donut centre and subtle lotus rings; the score breakdown,
  mirror card, diet blueprint and routine accordions below remain clean white cards.

## File map

```
public/
  og-image.png               1200×630 Open Graph / Twitter link-preview card
.env.example                 NEXT_PUBLIC_SITE_URL sample for canonical / OG URLs
app/
  layout.tsx                 fonts (next/font), bilingual SEO/OG metadata, LanguageProvider, chrome
  globals.css                design tokens, shared primitives, Nepali typography, global @media print
  page.tsx / home.module.css landing page (client component, reads LanguageContext)
  prakriti-test/page.tsx     the assessment page (+ per-page metadata)
  prakriti-test/QuizBreadcrumb.tsx localized breadcrumb
  book-appointment/page.tsx  booking page (reads ?prakriti=, exports metadata)
  book-appointment/BookingContent.tsx localized booking layout + constitution context
  not-found.tsx              localized 404 page shown inside the shared chrome
  icon.svg / favicon.ico     app icons
components/
  LanguageProvider.tsx       'ne' | 'en' context, pp.lang persistence, <html lang> sync
  SkipLink.tsx               localized skip link
  SiteHeader.tsx / SiteHeader.module.css  sticky header + नेपाली | EN toggle
  SiteFooter.tsx / SiteFooter.module.css  deep-navy 4-column clinic footer (#1E3A8A)
  PrakritiQuiz.tsx           ← the reusable quiz + report (client component)
  PrakritiQuiz.module.css    quiz/result styles, print + .exporting clean report layout
  BookingForm.tsx            booking form (client, stable mode/slot keys, localized validation)
lib/
  i18n.ts                    Lang type, DEFAULT_LANG, LANG_STORAGE_KEY, digit helpers
  seo.ts                     canonical origin, bilingual keywords, socialMetadata(), robots
  export-pdf.ts              dynamic modern-screenshot + jsPDF A4 report export
lib/prakriti/
  types.ts                   Dosha, QuizQuestion, Scores, Classification, content-copy types…
  questions.ts               30 items × 3 blind options, stages, weights + localized accessors
  questions.ne.ts            Nepali questions/stages assembled from ne/questions-stage*.ts
  ne/                        Nepali question, stage and label translations
  scoring.ts                 weighted scoring, rounding, 7-type classifier
  shuffle.ts                 seeded per-question option shuffle
  results.ts                 per-dosha content + 7 constitution profiles + report builder
  results.ne.ts              Nepali report content assembled from ne/profile-*.ts & ne/extras.ts
  ne/                        Nepali dosha profiles, constitutions, timing, routine, labels
  labels.ts                  short item labels (English + Nepali) + shared-link helpers
```

`components/PrakritiQuiz.tsx` is self-contained: drop it on any App Router page and it works
(styles come from its CSS module, tokens from `app/globals.css`).

## 1. UX flow

1. **Intro** — three stage cards, start / resume / view-last-result.
2. **Quiz** — one centred card at a time, three-segment top progress bar, one stage per group of 10:
   - Stage 1 · Physical Blueprint — body frame, weight, skin, complexion, hair, nails, teeth, joints, eyes, voice
   - Stage 2 · Digestion, Energy & Daily Rhythm — hunger, temperature, bowels, sleep, dreams, weather, pace, thirst, sweating, energy
   - Stage 3 · Mind, Mood & Personality — speech, memory, focus, stress, mood, social, spending, walking, decisions, learning
3. **Interaction** — clicking an option flashes it for 300 ms, then auto-advances. **Back** returns to
   any previous question (the earlier choice is highlighted; choosing again re-commits). Keyboard:
   `1` `2` `3` to answer, `←` / `Backspace` to go back. Progress is saved to `localStorage`
   (`pp.prakriti.v1`), so a refresh or closed tab never loses answers.
4. **Blind, shuffled options** — dosha names never appear on options. Option order is a seeded
   Fisher–Yates shuffle per question and per attempt (`lib/prakriti/shuffle.ts`), stable while moving
   back and forth, and re-randomised on retake.
5. **Result** — animated donut + bars, personalised mirror paragraph, four-section accordion,
   clinic CTA, share link, print stylesheet, retake.

## 2. Scoring engine (`lib/prakriti/scoring.ts`)

Each answer adds the question's weight to the chosen dosha:

| Weight | Items |
| --- | --- |
| **1.5** (11 core traits) | body frame, skin, complexion, hair, nails, teeth, joints, eyes, voice, hunger, temperature |
| **1.0** (19 variable traits) | everything else (weight, bowels, sleep, dreams, weather, pace, thirst, sweating, energy, speech, memory, focus, stress, mood, social, spending, walking, decisions, learning) |

Total available weight is 35.5. Raw totals are converted to percentages with largest-remainder
rounding so Vata + Pitta + Kapha always equals exactly 100.

### 7-type classification

Applied in this order (`classify()`):

1. **Tri-dosha — `tridosha` / Sama Prakriti** if `max − min ≤ 8`.
2. **Single dosha** (`vata`, `pitta`, `kapha`) if the top dosha is `≥ 45%` **and** leads the
   runner-up by `≥ 12` points.
3. **Dual dosha** (`vata-pitta`, `pitta-kapha`, `vata-kapha`) if the top two are within `12` points.
4. **Leaning single** — a clear `≥ 12`-point lead that sits just under 45% is reported as that
   single dosha with `confidence: "leaning"` and an explanatory note in the report.

## 3. Result report

- **Badge + title** — e.g. *"Your constitution: Vata-Pitta (Air & Fire)"*, donut chart, Sanskrit name.
- **Dosha breakdown** — animated bars for Vata / Pitta / Kapha.
- **Why this matches you** — `buildReport()` picks the 5 highest-weight answers that the user
  actually selected for their constitution (core traits first) and weaves them into the opening
  paragraph, bolded. A "Signals that shaped this result" chip row names the items (Body build,
  Skin, Hunger…) with the full phrase on hover.
- **Accordion** — Natural superpowers · Early imbalance warning signs · Personalised diet blueprint
  (favour / minimise / meal timing) · Dinacharya & exercise (wake, sleep, workout, stress resets).
  All content is written for each of the 7 constitution types; dual types blend the two doshas with
  source tags and a bespoke balancing note.
- **Clinic CTA** — links internally to `/book-appointment?prakriti=<ResultType>`. The header's
  `Book Consultation` link carries the same `?prakriti=` parameter once a result exists, and
  `/book-appointment` shows the attached constitution to the doctor and passes it as a hidden field.
- **Share / Print / PDF / Retake** — Share uses the Web Share API with a clipboard fallback and a
  shareable URL (`/prakriti-test?r=<key>&s=<v>,<p>,<k>`) that reopens the same report read-only.
  Print opens the browser print dialog with a dedicated stylesheet (see below). **Download PDF**
  builds a clean A4 PDF client-side, and Retake clears the saved attempt.

## 4. Bilingual architecture (नेपाली / English)

- **Context** — `components/LanguageProvider.tsx` exposes `useLanguage()` with `lang`, `setLang`
  and `toggleLang`. The default is `'ne'`. A saved preference is read from `pp.lang` after mount
  to avoid a hydration mismatch, and the chosen language is mirrored to `<html lang>` and
  `data-lang` so CSS can apply language-specific typography.
- **Fonts** — `app/layout.tsx` loads `Noto_Sans_Devanagari` (variable, `--font-noto-devanagari`)
  alongside Playfair Display and Source Sans 3. On `html[lang="ne"]`, `--font-display` and
  `--font-body` switch to the Devanagari-first composite stack; heading/body line-heights relax,
  and CSS modules override tracked, uppercase micro-labels for Devanagari.
- **Data, not duplicated logic** — English question ids, option order, weights, scoring keys,
  `pp.prakriti.v1` storage and share URLs (`?r=<key>&s=<v>,<p>,<k>`) are unchanged. Nepali copy is
  layered on top:
  - `getLocalizedQuestions(lang)` / `getLocalizedStages(lang)` merge `ne/questions-stage1..3.ts`
    and `ne/stages.ts` over the canonical objects.
  - `buildReport(classification, scores, answers, lang)` uses `ne/profile-{vata,pitta,kapha}.ts`,
    `ne/constitutions.ts`, `ne/extras.ts` and `QUESTION_LABELS_NE`; `constitutionCopy(key, lang)`
    powers the booking page's attached-constitution card.
  - Nepali numerals are produced with `localizeDigits()` (scores, counters, section numbers,
    timings) while canonical ids and URL parameters keep ASCII digits.
- **State across the toggle** — language is React context only. The quiz's `phase`, `index`,
  `answers`, `seed` and booking form fields (`mode` and `slot` use stable keys) live outside the
  language state, so switching mid-quiz or mid-booking preserves the current view and choices.
- **Validation** — booking required/format messages are set in the active language with
  `setCustomValidity` on `invalid`, then cleared on input, because native browser bubbles follow
  the browser locale rather than the in-app toggle.

## 5. Print & PDF export

- **Print** (`window.print()`) — `@media print` in `app/globals.css` sets `@page { size: A4;
  margin: 12mm }`, forces a white page and hides the site header, footer, nav, ambient canvas,
  skip link, toasts and any `[data-print="hide"]` element. `PrakritiQuiz.module.css` expands every
  accordion, hides chevrons and the CTA button row, and keeps the gradient/donut colours
  (`print-color-adjust: exact`). What prints is just the clinic report header
  (`Dr. Bishnu Acharya · Ayurvedic Clinic` / `Prakriti Pariksha Report`) and the full report.
- **Download PDF** (`lib/export-pdf.ts`) — the mobile-friendly fallback. `modern-screenshot`
  (`domToCanvas`) and `jsPDF` are imported dynamically on click, so they add nothing to the initial
  bundle. The report root switches to an off-screen `.exporting` layout (fixed 820px width, clean
  white surface, expanded accordions, no action buttons), each top-level card is captured separately
  (with the sections wrapper unwrapped via `data-pdf-unwrap` so cards stay intact), and cards are
  paginated onto A4 with 11mm margins. Cards taller than a page are sliced; the file is saved as
  `prakriti-report-<key>-<lang>.pdf`. Capture scale is capped for mobile memory, and failures show a
  localized toast pointing the visitor to Print → “Save as PDF”.
- **Responsive** — report, quiz, booking, 404 and footer were swept at 320–1440px in both languages
  with zero horizontal overflow and no clipped Devanagari text.

## 6. SEO & social sharing

- **Metadata** — `lib/seo.ts` centralizes the canonical origin, bilingual keywords and the shared
  `socialMetadata()` helper (canonical URL, Open Graph and Twitter `summary_large_image` cards).
  `app/layout.tsx` sets the home-page defaults, `metadataBase`, title template and robots; each
  route exports its own metadata:
  - `/` and `/prakriti-test` — title/description target **“प्रकृति परीक्षण”** and **“Prakriti
    Pariksha Online – Dr. Bishnu Acharya”**.
  - `/book-appointment` — consultation / Nadi Pariksha booking copy.
- **Open Graph image** — `public/og-image.png` is an authored 1200×630 card (deep `#1E3A8A` brand
  background, Devanagari headline, dosha donut) used by `og:image` / `twitter:image` with explicit
  width, height, type and alt text. Replace the file to refresh link previews.
- **Headings** — one `H1` per page plus section `H2`s on home, quiz intro, quiz question,
  result report, booking and 404; cards use `H3`/`H4`; the footer has one `H2` brand heading and
  `H3` column titles.
- **Dynamic booking metadata** — `/book-appointment` reads `?prakriti=` on the server, so Next
  streams metadata into the body for regular browsers (where the browser hoists it into `<head>`),
  while link-preview crawlers (WhatsApp, Facebook, Twitter, Slack and other bots matched by Next's
  default `htmlLimitedBots` list) receive the full title/OG/Twitter tags directly in `<head>`.

## Notes

- The quiz and booking form are front-end only: `BookingForm` confirms on the client. Wire
  `handleSubmit` to your booking endpoint or form service when ready.
- The PDF report is generated entirely in the browser: `jspdf` and `modern-screenshot` are loaded
  on demand by `lib/export-pdf.ts`, so no server-side rendering service is needed. The Open Graph
  card lives at `public/og-image.png` (1200×630).
- Fonts are loaded with `next/font/google` in `app/layout.tsx`: `Playfair_Display` (variable,
  `--font-playfair`) and `Source_Sans_3` (variable, `--font-source-sans`) for English display/body
  copy, plus `Noto_Sans_Devanagari` (variable, `--font-noto-devanagari`) for Nepali. All are
  self-hosted at build time with no `<link>` requests. The CSS variables `--font-devanagari`,
  `--font-display` and `--font-body` in `app/globals.css` switch to the Devanagari stack when
  `html[lang="ne"]`.
- Brand palette lives in `app/globals.css` as exact tokens: `--bg-page-base: #F8FAFC`,
  `--brand-ice-blue: #DBEAFE`, `--brand-royal: #1E40AF`, `--brand-deep-navy: #1E3A8A`,
  `--surface-card: #FFFFFF`; body text `#475569`, borders `#E2E8F0`. Dosha accents are Vata
  `#0284C7`, Pitta `#D97706`, Kapha `#0D9488`.
- Content is educational and the report includes a disclaimer that Prakriti ≠ Vikriti and a
  diagnosis requires an in-person consultation.
