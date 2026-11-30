# Scorecard proof pass · November 30, 2026

Founder approved on November 30, 2026. This closes the "not proven" gaps that automation can close, and lists the ones it cannot. Nothing here is live until this branch is merged and Netlify deploys it.

Based on PR #27's branch because #27 was not merged when this started. Merge #27 first.

## What changed in the product

Two real defects found by the new tests, both fixed:

1. **320 px phones (iPhone SE first generation size):** the EMAIL MY FLIGHT PLAN card was 17 px wider than the screen, because the button label could not wrap. The whole page could be dragged sideways. Fixed in `src/styles.css` (the label now wraps, the form column can shrink). The existing interaction suite failed at 320 px on `main` in this sandbox and now passes.
2. **Screen readers and the instrument rating bars:** each bar had a label ("3 out of 5") on an element screen readers skip, so the rating was silent. Fixed with `role="img"` in `src/flightReportUI.js`. axe rated this serious.

One improvement to how the reveal speaks:

3. The counting gauge is now hidden from screen readers, so VoiceOver does not try to read numbers while they count. The status line announces once: "Your score is 75 out of 100. Stage: Cruise Control." and then "Your next move is ready", as before. Focus still moves to Skip, then to the Your Flight Report heading.

Cache versions bumped: `styles.css?v=proof-pass-1`, `main.js?v=proof-pass-1`, `flightReportUI.js?v=proof-pass-1`.

## How it is tested

| Command | What it runs | Where |
|---|---|---|
| `npm run test:devices` | `scripts/verify-device-proof.mjs`: full 9 step flow on each profile, reveal, Flight Report, download, print view, axe scans, Letter and A4 print | CI job **Website device and accessibility tests**, and locally |
| `SCORECARD_BROWSER=webkit npm run test:refinements` | The existing interaction suite (320, 390 and 1280 px, scoring cases, download, edit, legacy page, analytics keys, no storage, no submission) in the Safari engine | Same CI job |

Synthetic answers only. Every host except the local checkout is blocked, so no test can send analytics or email.

## Results

CI run on commit `566cf1d`: [Website device and accessibility tests](https://github.com/champrutledge88/financialflightmode/actions/runs/46427879045/job/141879484538), passed. Full evidence (every screenshot, both engines, the downloaded reports, PDFs and JSON) is the `website-device-evidence` artifact on that run. Artifacts are kept 30 days.

### 1. Mobile Safari engine

| Profile | Engine | Flow, reveal, report, download, print view | No sideways scroll | Focus on each step heading | Focus on report heading |
|---|---|---|---|---|---|
| iPhone 13 (390 by 664, touch) | WebKit 27.2 | Pass | Pass | Pass | Pass |
| iPhone SE (320 by 568, touch) | WebKit 27.2 | Pass | Pass | Pass | Pass |
| WebKit at 1280 | WebKit 27.2 | Pass | Pass | Pass | Pass |
| Pixel 7 (412 by 839, touch) | Chromium 156 (CI), 158 (local) | Pass | Pass | Pass | Pass |
| 390 and 1280 | Chromium | Pass | Pass | Pass | Pass |

The full interaction suite also passed in WebKit at 320, 390 and 1280 px.

Screenshots committed here (Chromium, from the local run): `evidence/chromium-pixel-7-*.png`, `evidence/chromium-viewport-390-*.png`, `evidence/chromium-viewport-1280-*.png`. Each set has `step-1`, `step-9`, `mid-reveal`, `flight-report`, `download` and `print-view`. The WebKit set (`webkit-iphone-13-*`, `webkit-iphone-se-*`, `webkit-viewport-1280-*`) is in the CI artifact; WebKit cannot run in this sandbox because its system libraries could not be installed here.

### 2. Accessibility

axe 4 with WCAG 2.0, 2.1 and 2.2 A and AA rules, at 390 px and 1280 px, in Chromium and WebKit: the start screen, all 9 steps, the reveal held on its final frame, the Flight Report, and the Flight Report with full details open. **52 scans, 0 issues of any severity** after the rating bar fix. The test fails on any serious or critical issue.

Also checked by the test on every profile: the reveal is a modal dialog, its status line is `aria-live="polite"` and says exactly "Preparing your report", "Your score is 75 out of 100. Stage: Cruise Control.", "Your next move is ready", the gauge is hidden from screen readers, focus moves to Skip and then to the Your Flight Report heading, and focus lands on each step's heading.

### 3. Print

| Engine | Letter | A4 | Clipped content | Blank trailing page |
|---|---|---|---|---|
| Chromium | 2 pages | 2 pages | None | None (last page has 1,083 characters) |
| WebKit | No PDF possible | No PDF possible | None in print layout at paper width | Not testable |

PDFs: `evidence/flight-report-chromium-Letter.pdf`, `evidence/flight-report-chromium-A4.pdf`, with page previews `evidence/flight-report-chromium-*-page-*.png`.

Playwright can only print to PDF from Chromium. For WebKit the test switches the downloaded report to print layout at Letter width (816 px) and A4 width (794 px) and checks nothing runs past the paper edge; it passed. Real Safari pagination is on the device checklist.

## Proven now, and what still needs Mark

| Gap | Status |
|---|---|
| Scorecard works in the Safari engine on iPhone 13 and iPhone SE screen sizes | **Proven by automation** (WebKit in CI) |
| No sideways scroll at 320, 390, 412 and 1280 px | **Proven by automation** (after the 320 px fix) |
| Accessibility rules at 390 and 1280 | **Proven by automation** (axe, 0 issues) |
| Focus order: step headings, reveal, report heading | **Proven by automation** |
| Chromium PDF at Letter and A4, no clipping, no blank page | **Proven by automation** |
| Real iPhone hardware: keyboard, rotation, Safari download behaviour | **Needs Mark's device check** |
| What VoiceOver actually says | **Needs Mark's device check** (automation proves the markup, not the speech) |
| Safari print pagination and a physical printer | **Needs Mark's device check** |

The checklist is [`device-check.md`](device-check.md). About 15 minutes on an iPhone with Safari and VoiceOver, plus one printed page. Run it after this pull request is deployed.

## Not verified

- Real iPhone, real VoiceOver speech, real printer: see above.
- Android with TalkBack and Firefox were not tested.
- WebKit screenshots are only in the CI artifact, not committed, because WebKit could not launch in this sandbox.
- Production (financialflightmode.com) was not tested. Everything here ran against a local copy of this branch.
