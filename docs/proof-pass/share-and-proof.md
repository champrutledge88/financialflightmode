# Share card, usefulness rating and proof lines · November 30, 2026

Founder approved on November 30, 2026. Nothing here is live until this branch is merged and Netlify deploys it.

**Stacked on the proof pass branch**, which is stacked on PR #27. Both touch the same lines (cache versions, `styles.css`, the report layout and the test helpers), so building this on #27 alone would have guaranteed merge conflicts. Merge order: #27, then the proof pass PR, then this one.

## C1. Share My Stage

On the Flight Report, a new card **Share your stage, not your numbers** with a **Share My Stage** button. It opens a panel with:

- Image size: Feed 1080 by 1350 or Story 1080 by 1920. The image is drawn in the browser on a canvas. Nothing is uploaded.
- **Hide my score** (off by default, so the score shows unless the visitor hides it).
- A live preview with a full text description for screen readers.
- **Share** (Web Share API with the image file where the device supports it, otherwise the link; the button is hidden where sharing does not exist), **Download image**, **Copy link**.

The card shows: stage name, the five instrument ratings out of 5, flight date, financialflightmode.com, and "Stop drifting. Start flying." It never shows income, balances, savings rate, debt ratio or any money figure.

How that is enforced:
- `src/shareCard.js` builds the card from an allowlist: stage key, approved stage name, score, instrument labels and ratings, flight date. Money fields on the report cannot reach it (unit test feeds it a report with income and a fake "$6,000 stage" name; neither appears).
- Every string the canvas draws comes from one function. The unit test renders both sizes with and without the score and fails on any `$`, `%`, or any entered amount in raw, comma or cents form.
- The browser test wraps the real canvas `fillText` and checks every drawn string the same way.

Links. Copy link and Share use `https://financialflightmode.com/s/<stage_key>.html`. Each of those four pages has its own `og:image` and `twitter:image` (`assets/share/<stage_key>.png`, 1200 by 630, no score) and immediately sends the visitor to `/?ref=share&stage=<stage_key>`. Nothing else is in either URL. The pages are `noindex`. Rebuild them with `node scripts/build-share-previews.mjs`; a unit test fails if a committed page drifts from the generator.

Arrival. With `ref=share` and a known stage key, one line appears directly above Start: "A friend shared their Turbulence check. Run yours in 90 seconds." An unknown stage shows nothing.

Events: `share_open` (`stage_key`), `share_complete` (`method`: native, download or copy), `share_arrival` (`stage_key`).

## C2. Usefulness rating

Under the Flight Report: "How useful was this Flight Report?" with five real `<button>` stars, each labelled "N out of 5", 48 px. After a tap: "Thanks. That helps us make it better." and focus moves to that line.

Sends `report_rating` with `rating` 1 to 5 and nothing else. The browser keeps one session flag, `ffm_report_rated`, so the stars do not ask again during that visit. The rating itself is never stored. How Mark reads the average: [`ratings.md`](ratings.md).

## C3. Proof lines

`src/socialProof.js` holds one config object, all off by default: `ratingAverage`, `ratingCount`, `checksRun`, `testimonials` (empty), `founderLine` (empty). `src/proofLines.js` decides what may show:

- "Rated X out of 5 by N people" only when `ratingCount` is 50 or more and the average is between 1 and 5.
- "N checks run" only when `checksRun` is set.
- `founderLine` only when Mark writes it. **Not written by the agent.**
- Testimonials only with a `permissionDate`. The first one sits under the EMAIL MY FLIGHT PLAN form on the Flight Report.

One proof line under the hero joins whichever parts are true. With today's config nothing renders, and the browser test confirms it.

## Analytics and privacy

- The existing analytics guard (`src/analyticsPrivacy.test.js`) still scans every `trackEvent` in `src`. A new test in the same file checks the four new events send exactly `stage_key`, `method` or `rating`.
- Network log of one full run per width: flow, reveal, Flight Report, Share My Stage (open, hide score, story size, download twice, copy link, native share), rating, a second run, a shared link arrival, an unknown stage, and the proof lines with a sample config. **189 requests, 0 entered amounts in any URL or body.** Hosts contacted: the local copy of the site and `www.googletagmanager.com` (blocked by the test). Because Google's tag was blocked, the test also checks the analytics queue it would have sent: no entered amount in any event parameter. Log: `evidence/share/chromium-network-log.json`.

## Tests

| Test | Covers |
|---|---|
| `src/shareCard.test.js` | Card text and canvas drawing never include money figures, both sizes, score on and off; links carry the stage only |
| `src/proofLines.test.js` | Everything off by default; each threshold |
| `src/analyticsPrivacy.test.js` | New events send only their allowed parameter |
| `test/share-pages.test.mjs` | Four preview pages: image tags, redirect, no dashes, 1200 by 630 images |
| `npm run test:share` (`scripts/verify-share-and-proof.mjs`) | The full browser run above, axe at 390 and 1280 with the share panel and stars on screen, 44 px targets, focus, session flag only, network log. Runs in CI in Chromium (browser job) and WebKit (device job) |

The proof pass device test also runs on this branch, so the new sections are inside its axe scans and overflow checks.

## Screenshots (Chromium, 390 and 1280)

`evidence/share/`: `*-share-panel.png`, `*-share-card-feed.png`, `*-share-card-story-hidden-score.png`, `*-rating-stars.png`, `*-rating-thanks.png`, `chromium-390-share-arrival.png`. Preview images: `assets/share/*.png`.

`chromium-390-sample-config-testimonial.png` uses **sample test data** ("Sample quote with permission.", "Cara") to show placement. It is not a real testimonial and is not in the config.

## Not verified

- Real sharing on an iPhone or Android share sheet. The test replaces the system share sheet and clipboard with recorders, so it proves what the page hands over, not what each app does with it. Add to Mark's device check: tap Share and send the image to yourself.
- How X, Facebook, iMessage and LinkedIn render the preview pages. They cache previews and need the pages to be live first. After deploy, paste `https://financialflightmode.com/s/cruise.html` into each and check the image.
- The canvas card uses the visitor's own fonts. Where Impact is missing, the stage name falls back to Arial italic (as in these screenshots).
- The preview images were rendered here, also without Impact.
- GA4: no data checked. The `rating` custom metric does not exist yet; see `ratings.md`.
