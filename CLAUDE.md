# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Financial Flight Mode is a marketing site plus a client-side financial
"Flight Score" / "Flight Report" calculator (financialflightmode.com). It's
plain HTML/CSS/ES modules with no frontend framework and no server — every
HTML file is served as-is by Netlify (`netlify.toml`, `_headers`). There is
a `package.json`, but only for the test suite and tooling (Node's built-in
test runner, Playwright); the site itself still has no bundler/build step.

## Commands

```
npm ci                    # install (Playwright + axe-core devDependencies)
npm test                  # unit tests: node --test over src/*.test.js, test/*.test.mjs
npm run test:refinements  # Playwright: scorecard interactions + downloads (synthetic data)
npm run test:pagination   # Playwright: Flight Report PDF pagination (A4/Letter)
npm run test:devices      # Playwright: iPhone/Pixel viewports + accessibility + print (needs webkit)
npm run test:share        # Playwright: share card, usefulness rating, proof lines + network log
npm run test:browser      # older end-to-end script — deliberately hits real analytics; CI does not run it
```

Run a single unit test file directly: `node --test src/flightScoreCalculator.test.js`.
Playwright-based `scripts/verify-*.mjs` scripts need `npx playwright install chromium`
(and `webkit` for `test:devices`) plus `poppler-utils` (`pdftoppm`) for the
pagination/device checks that rasterize PDFs — see
`.github/workflows/website-tests.yml` for the exact CI setup.

To just eyeball a page, serve the repo root with any static file server
(`python3 -m http.server 8000`) and open `http://localhost:8000/index.html`.

CI (`.github/workflows/website-tests.yml`) runs three jobs on every PR/push
to `main`: `unit` (`npm test`), `browser` (`test:refinements` + `test:pagination`
+ `test:share`), and `devices` (`test:devices` + WebKit runs of
`test:refinements` and `test:share`). All use synthetic data only; the suite
deliberately blocks outbound analytics/email hosts during these runs (see
comments in the workflow file).

`scripts/build-share-previews.mjs` is a one-off asset generator (not run by
CI or any `npm run test:*` script) that renders the `assets/share/*.png`
Open Graph images and regenerates the `s/*.html` pages from `src/shareCard.js`.
Run it by hand (`node scripts/build-share-previews.mjs`, needs Playwright
Chromium) after changing share copy/styling, then commit the regenerated
output.

## Architecture

### Pages

- **`index.html`** — the main landing page. Redesigned ("v3"): hero with an
  illustrative example report, 3-step pitch, optional captioned walkthrough
  video, then the real scorecard, email opt-in, About section, FAQ, legal
  disclaimer. Uses `src/landing.css` and `src/flight-notes.css` in addition
  to the shared `src/styles.css`.
- **`ffm-scorecard.html`** — an older/plainer layout of the same scorecard,
  kept for its own canonical URL/OG tags (`/ffm-scorecard.html` vs `/`) for
  SEO. It shares the scorecard's core markup (`#score-inputs`, `#score-form`,
  `#lead-form`, etc.) and the same `src/main.js`, so the guided flow and
  Flight Report work on both pages — but the surrounding hero/copy/CSS have
  genuinely diverged (it doesn't load `landing.css`/`flight-notes.css`).
  **When you change the scorecard markup/form fields in one, check the
  other** — they no longer track each other automatically, and the drift is
  now more than just meta tags.
- **`thank-you.html`** / **`thank-you-download.html`** — `netlify.toml`
  force-rewrites `/thank-you.html` → `/thank-you-download.html`'s content
  (200, not a redirect), so the browser URL stays `/thank-you.html`. Treat
  `thank-you-download.html` as the real "Starter Kit ready" page.
- **`check-in.html`** — a landing page for links in the Pre Flight email
  sequence; reads an `?answer=done|started|not_yet` query param and swaps in
  matching copy client-side. `noindex`.
- **`flight-notes.html`** — hub/index page for a "Flight Notes" editorial
  section (uses `src/flight-notes.css`).
- **`financial-guidance.html`**, **`leak-audit.html`** — single
  self-contained SEO/editorial articles (ladder content for "The Flight
  Deck" / the "Flight Path" step sequence). Fully inline `<style>`;
  `financial-guidance.html` doesn't load `src/styles.css` or
  `src/analytics.js` at all, while `leak-audit.html` does load
  `src/analytics.js` for tracking — check which pattern a given page
  follows rather than assuming.
- **`s/preflight.html`, `s/turbulence.html`, `s/cruise.html`,
  `s/flight.html`** — tiny per-stage link-preview stub pages for the
  "Share your stage" feature: each sets its own Open Graph/Twitter image
  (`assets/share/<stage>.png`) and immediately redirects to
  `/?ref=share&stage=<stage>` (meta-refresh + JS). They're generated/kept
  in sync by `scripts/build-share-previews.mjs`, not hand-edited.
- **`privacy.html`, `terms.html`, `404.html`** — standalone legal/error
  pages. `404.html` inlines its own `<style>` rather than using
  `src/styles.css`.
- **`googledbd26fc5a4cd73b5.html`** — trivial Google Search Console
  ownership-verification stub, not a real page.

### `src/` modules

The scorecard used to be one file; it's now split across focused modules,
all wired together from `src/main.js`:

- **`flightScoreCalculator.js`** — pure scoring engine, no DOM access.
  `calculateFlightScore(inputValues)` derives `cashRemaining`, `savingsRate`,
  `debtToIncome`, `emergencyFundLevel`, scores five categories, and maps the
  total to one of four `STAGES` (`preflight` → `turbulence` → `cruise` →
  `flight`, keyed internally by those names even though public copy differs
  — see "Docs vs. code" below) via `getStage`, with a cash-flow guardrail
  that can downgrade `cruise`/`flight` back to `turbulence`.
- **`scorecardFlow.js`** — tiny shared helpers: `parseCurrency`,
  `formatCurrencyInput`, `paycheckToMonthly`, `moneyError`. Used by both the
  guided flow and the category editors.
- **`categoryInputs.js`** — itemized row editor for the needs/wants/
  investment-accounts steps (`createCategoryEditor`, `summarizeCategoryRows`)
  so users can break "needs" or "investments" into named line items instead
  of one aggregate number.
- **`amountFieldNavigation.js`** — keyboard navigation helper for the money
  inputs in the guided flow.
- **`guidedScorecard.js`** — `enhanceScorecard(form, …)` builds the
  step-by-step ("9 steps") guided Q&A flow on top of the plain `<form>`
  markup, wiring in `categoryInputs.js` and `amountFieldNavigation.js` and
  emitting the `scorecard_step_view`/`scorecard_step_back`/`scorecard_abandon`
  analytics events.
- **`flightReport.js`** — `buildFlightReport(result, …)` turns a raw
  `calculateFlightScore` result into the full "Flight Report" view model
  (instruments, paycheck mix, runway, warning/green lights, one-move copy,
  etc.) plus the `money()` formatter shared across report rendering.
- **`flightReportUI.js`** — renders that view model into the DOM
  (`renderFlightReport`) and drives the animated "reveal" overlay after
  submission (`revealFlightReport`), including the save/print/edit actions
  and the separate "Email My Flight Plan" form.
- **`flightSnapshot.js`** — builds the standalone downloadable/printable
  HTML snapshot of a Flight Report (`buildSnapshotHTML`, `snapshotFilename`)
  used by the "Download my report"/"Print or save PDF" buttons.
- **`flightPlanEmail.js`** — a **second, separate** MailerLite
  account/form (`FLIGHT_PLAN_ACCOUNT_ID`/`FORM_ID`) for "Email My Flight
  Plan," distinct from the Starter Kit signup form in `main.js`. Same raw
  JSONP-`fetch` pattern, no SDK.
- **`shareCard.js`** — "Share your stage" feature: builds the share-card
  view model and canvas drawing (`buildShareCardModel`, `drawShareCard`)
  and the URL helpers (`sharePageUrl`, `shareLandingUrl`) pointing at the
  `s/<stage>.html` pages. Shared by the browser UI and by
  `scripts/build-share-previews.mjs`.
- **`socialProof.js`** — static testimonial/proof-point data
  (`SOCIAL_PROOF`).
- **`proofLines.js`** — small pure helpers that turn `SOCIAL_PROOF` and a
  usefulness rating into the "N people found this useful" style copy
  (`ratingLine`, `checksLine`, `heroProofLine`), gated by `RATING_MINIMUM`.
- **`reportExtrasUI.js`** — wires the "Share your stage" card and the
  "How useful was this Flight Report?" rating prompt into the Flight
  Report DOM (`wireReportExtras`); tracks whether the visitor already
  rated via `sessionStorage` (`hasRatedThisSession`/`RATED_FLAG`).
- **`personalizedFlightPlan.js`** — a larger rules engine
  (`generatePersonalizedFlightPlan`) that maps score/category signals to
  copy, action items and a MailerLite payload for the emailed Flight Plan;
  separate from (and built on top of) the on-page report logic in
  `flightReport.js`.
- **`main.js`** — glue: builds the score form from the `#score-inputs`
  template, wires up `guidedScorecard`, renders the illustrative example
  report, handles the Starter Kit MailerLite signup, and fires the
  top-level GA4 events.
- **`analytics.js`** — lazy-initializes GA4 (`gtag`) and exposes
  `trackEvent(name, params)`/`getScoreBand(score)`. All tracking in the
  other modules goes through this.
- **`styles.css`**, **`landing.css`**, **`flight-notes.css`** — shared base
  stylesheet plus two page-specific stylesheets layered on top (see
  per-page `<link>` tags above for which pages load which).

### Cache-busting convention

Every `<link>`/`<script src>`/dynamic `import` that points at a `src/` file
carries a `?v=<slug>` query string (e.g. `styles.css?v=proof-pass-1`,
`main.js?v=proof-pass-1`, `flightReport.js?v=plan-email-1`). There's no
tooling that generates these — different modules can be on different slugs
at once. When you change a `src/` file in a way that needs to bust caches,
bump its `?v=` slug on **every** `<script>`/`<link>`/`import` that
references it (`grep -rn '?v=' --include="*.html" --include="*.js" .`).

### Docs vs. code

`docs/` has grown into a large archive of **per-change review/QA records**
(screenshots, `verification.json`/log files, synthetic PDFs, before/after
captures) from past PRs — e.g. `docs/landing-layout/`, `docs/proof-pass/`,
`docs/scorecard-refinements/`, `docs/video-launch/`. These are historical
evidence, not living documentation, and `netlify.toml` 404s all of
`/docs/*` so none of it is publicly served.

`docs/scorecard/` is the exception worth reading: it holds the Flight Score
methodology/SOP notes (start at `docs/scorecard/README_START_HERE.md`).
These describe an aspirational/reference methodology that is **not always
in sync with the live code** — e.g. they describe a 4-tier "On Approach"
status band, while `flightScoreCalculator.js` actually calls that stage
"Turbulence" internally (its *public* name is "Turbulence" too — the docs
are simply stale here). Treat `flightScoreCalculator.js` and `flightReport.js`
as ground truth for current scoring/report behavior; update the docs'
changelog-style notes when you intentionally change scoring.

### Netlify config

- `netlify.toml`: disables pretty URLs, force-rewrites `/thank-you.html` →
  `/thank-you-download.html` (200), 301-redirects a legacy
  `/flight-plan-budget-system.html` URL to `/#flight-briefing-form`, and
  404s all of `/docs/*`.
- `_headers`: sets `Content-Disposition: attachment` on the Starter Kit ZIP
  and disables caching on the thank-you pages.

### Third-party integrations

- **MailerLite** — **two independent** email-capture flows, each posting
  directly from the browser to its own MailerLite JSONP subscribe endpoint
  via raw `fetch` (no SDK, 15s timeout): the Starter Kit signup
  (`MAILERLITE_ACCOUNT_ID`/`FORM_ID` in `main.js`) and "Email My Flight
  Plan" (`FLIGHT_PLAN_ACCOUNT_ID`/`FORM_ID` in `flightPlanEmail.js`). Don't
  assume they share config — they're separate forms/accounts.
- **Google Analytics (GA4)** — measurement ID is the `GA_MEASUREMENT_ID`
  constant in `src/analytics.js`. Funnel events span several modules now:
  `scorecard_start/step_view/step_back/abandon/complete`, `briefing_view`,
  `briefing_submit_start/success/error`, `sign_up`, `report_view`,
  `reveal_skip`, `personalized_plan_email_submit/success/error`,
  `about_section_view`, `about_scorecard_cta_click`, `x_profile_click`;
  `thank_you_view`/`starter_kit_download` fire from `thank-you-download.html`.

## Conventions

- Plain ES modules, no bundler, no framework, no TypeScript, even as the
  module count has grown — keep new browser code dependency-free and wire
  it in with the same `?v=` pattern.
- Unit tests (`src/*.test.js`) are colocated with the module they test and
  run via Node's built-in test runner (`node --test`), not a test
  framework. Browser/UX regression checks live in `scripts/verify-*.mjs`
  and are Playwright scripts invoked via `npm run test:*`, not `*.test.js`
  files — don't expect `npm test` to run them.
- Brand voice is an aviation/flight metaphor throughout (Pre-Flight,
  Turbulence, Cruise Control, Flight Mode, "cockpit", "runway", "Flight
  Plan", "co-pilot") — carry it through any new copy, IDs, or class names.
- The site explicitly disclaims itself as educational only, not financial/
  investment/tax/legal advice (see `privacy.html`, the report's disclaimer
  text, and the methodology docs) — preserve that framing in any new
  user-facing copy.
- Financial inputs are never stored server-side and analytics intentionally
  avoid carrying dollar amounts or emails (see the "no financial answers
  stored" / "Analytics include your stage and a broad score range" copy in
  `guidedScorecard.js`) — keep new tracking calls consistent with that.
