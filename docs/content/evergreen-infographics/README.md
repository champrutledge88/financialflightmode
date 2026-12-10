# FFM Evergreen Infographics v1

**Status:** Set 1 (ten Flight School cards) approved by Mark on December 8, 2026. Set 2 (The Flight Path, Step by Step) is a draft for his review. Nothing has been posted yet.
**Created:** December 8, 2026
**Series:** Flight School (evergreen education)
**Format:** 1080 x 1350 PNG (4:5), works on Instagram, X, LinkedIn, Threads, Facebook

## What this is

Ten original Financial Flight Mode infographics in the clean white layout Mark liked in the "FFM Infographics" Google Photos album, rebuilt in FFM brand colors (white #FFFFFF, black #050505, orange #E95C03). The headline font is Oswald, the same one the website uses, and the body font is Inter.

Every card teaches one idea from the approved Flight Path Method (`docs/method/ffm_flight_path_method_v1.md`). The wording uses the approved terms exactly: Pre-Flight, Turbulence, Cruise Control, Flight Mode, Warning Light, Control Tower Review.

## Source note (why these are new designs rather than recolors)

Most of the white and green images in the album are posts by another creator (@BrianFeroldi). Recoloring them and putting the FFM handle on them would still be his work, so none of his layouts, captions, or metaphors were reused here. These cards borrow only the general format (white background, one idea, simple graphic, short takeaway). Their content comes from FFM's own method.

## Files

| File | What it is |
|---|---|
| `png/` | Set 1: the ten Flight School images |
| `png/steps/` | Set 2: cover plus one card per Flight Path step (13 images) |
| `captions-steps.md` | X and Instagram captions for Set 2 |
| `tracking.md` | UTM links for every card and the weekly scorecard |
| `steps.html` | Source for Set 2. Step names and sentences are the approved D11 wording |
| `captions.md` | X post and Instagram caption for each card, with its Flight Path step |
| `cards.html` | Source for all ten cards. Edit the text here |
| `render.mjs` | Renders `cards.html` to `png/` |
| `fonts/` | Oswald (SIL Open Font License) |

## Re-render after editing

```bash
npm ci
node docs/content/evergreen-infographics/render.mjs
node docs/content/evergreen-infographics/render.mjs steps.html
```

If Playwright cannot find its browser, set `CHROMIUM_PATH` to a Chromium binary.

## Cards

| # | Card | Topic | Flight Path step |
|---|---|---|---|
| 01 | Five questions that put you back in command | Budgeting | Step 1 |
| 02 | Give every dollar a job before payday | Budgeting | Step 3 |
| 03 | Drifting or operating? | Mindset | Step 7 |
| 04 | Small leaks sink big plans | Budgeting | Step 4 |
| 05 | Build your runway one level at a time | Saving | Steps 5, 8, 11 |
| 06 | Fifteen minutes a week keeps you in command | The weekly habit | Step 7 |
| 07 | Most surprise expenses are not surprises | Budgeting | Step 3 |
| 08 | Pay every minimum. Focus on one balance. | Debt | Steps 6, 9 |
| 09 | You do not have to fix everything this week | Mindset | Step 1 |
| 10 | Four stages from drifting to ownership | The Flight Path | All |

## Set 2: The Flight Path, Step by Step

A cover and twelve cards, one per step. Each card shows:
- a progress bar of all twelve steps, grouped by stage, with the current step in orange
- the step number, the approved step name, and the approved one sentence explanation, used exactly
- a "First move" box: one small action the reader can take today (new copy, not from the method doc)
- a "Done when" box with the step's done condition from the method
- a "Next" line naming the following step, so the cards work as a weekly series

Step 10 carries the note "Education only. Not personal investment advice." This follows the method's guardrail.

## Checks done

- Every card was rendered at 1080 x 1350 and checked visually. The Set 2 footers were measured to confirm nothing overflows.
- Customer facing copy contains no hyphens or dashes.
- Math: $7 x 30 = $210 a month, $7 x 365 = $2,555 a year. On card 07, $180 + $500 + $300 + $120 + $100 = $1,200 a year, and $1,200 / 12 = $100 a month. The card says these are example numbers.
- No investing product, security, percentage, or guaranteed outcome appears.

Not yet done: performance results. Nothing has been posted, so engagement is Unknown.
