# Flight Path Workbook: Design Spec

**Status:** Look approved by Mark on December 11, 2026 (sample page approved). Stage 4b built: `curriculum/flight-path-workbook.pdf`.
**Date:** December 9, 2026 · **Approved:** December 11, 2026
**Content source:** `curriculum/WORKBOOK_TASKS_DRAFT.md` (W1 to W7 approved Dec 9, 2026), which copies step names, sentences and "Done when" lines from `docs/method/ffm_flight_path_method_v1.md`.
**Sample (approved):** `curriculum/samples/step-04-sample.png` (and `.pdf`). Built with `node curriculum/build/render-sample.mjs`.
**Full workbook:** `curriculum/flight-path-workbook.pdf`, 19 pages. Built with `node curriculum/build/render-workbook.mjs`. The build stops if any page overflows, a logo is missing, or Poppins fails to load.

---

## 1. Principles

- One focal point per page: the step number and step name.
- Generous white space. Nothing decorative: no clip art, photos, heavy borders, drop shadows or gradients.
- Reading order: step number, step name, finish line, tasks, write in.
- Mostly black on white. Orange is for emphasis only.
- Writing areas sit on real printed lines with room for handwriting.

## 2. Page and grid

| Item | Value |
|---|---|
| Page | US Letter, 8.5 × 11 in, portrait |
| Margins | 0.75 in on all sides |
| Content area | 7 × 9.5 in |
| Columns | 12 columns of 0.46875 in, 0.125 in gutters |
| Label rail | Columns 1 to 2 (section labels: Finish line, Tasks, Write in) |
| Content | Columns 3 to 12 |
| Sentence measure | Columns 1 to 10, so the line length stays comfortable |
| Section spacing | 0.3 in between sections |
| Writing line spacing | 0.375 in (table rows), 0.4 in (single lines) |

Every interior page uses these margins and columns. Step pages use one template; content changes, layout does not.

## 3. Typography

Poppins only (SIL Open Font License, files and license in `curriculum/build/fonts/`). **No text on any page is smaller than 11 pt.**

| Role | Weight | Size |
|---|---|---|
| Step number | Bold, orange | 54 pt |
| Step name | Bold | 28 pt |
| One sentence explanation | Regular | 13 pt |
| Done when line | SemiBold label, Regular text | 13 pt |
| Task text | Regular | 12 pt |
| Section labels | Bold, uppercase, 0.12 em tracking | 11 pt |
| Stage marker | SemiBold, uppercase, 0.12 em tracking | 11 pt |
| Field labels (write in) | Light Italic | 11 pt |
| Table headers | Medium | 11 pt |
| Footer, "Step 4 of 12" | Light; page number Medium | 11 pt |

## 4. Color

| Color | Hex | Used for |
|---|---|---|
| Black | #050505 | All text, table header rule, outlined progress dots |
| Orange | #E95C03 | Step number, "Stage N" in the marker, current step dot, finish line rule and label, checkboxes |
| White | #FFFFFF | Page |
| Black tint (38%) | #050505 at 38% opacity | Printed writing lines |
| Black tint (16%) | #050505 at 16% opacity | Footer hairline |

The tints are the brand black at lower opacity, not new colors. No navy. **Orange is never a large background block on interior pages.**

## 5. Stage marker (every interior page)

Top of the page, one line:

- Left: **STAGE 2 · TURBULENCE** ("Stage N" in orange, stage name in black). The label is Stage, never "phase".
- Right: a row of 12 dots grouped 3 · 3 · 3 · 3 (one group per stage), with the current step's dot filled orange and the others outlined in black, followed by "Step 4 of 12".
- Stage names: Pre-Flight, Turbulence, Cruise Control, Flight Mode. "Pre-Flight" is the founder approved spelling (Nov 30, 2026) and the only hyphen allowed in customer copy.

Gate pages use the same marker with all three dots of that stage filled. The cover and back page have no marker.

## 6. Step page template (top to bottom)

1. Stage marker
2. Step number (two digits: 01 to 12)
3. Step name
4. One sentence explanation
5. **Finish line:** a 2 pt orange rule across the full width, then the label in the rail and "Done when: ..." in the content columns
6. **Tasks:** four tasks, each with an orange outlined checkbox
7. **Write in:** the step's fields, built from five field types:
   - `track`: a row of boxes to tick, numbered or labeled (Days 1 to 7, $250 to $1,000)
   - `table`: a ruled table with a header row
   - `line`: one labeled writing line
   - `lines`: several labeled lines in a two or three column grid
   - `dated`: boxes with a short date line each (Week 1 to Week 8)
   Step 10 adds its supporting note in Light Italic under the fields.
8. Footer

If a step's write in fields do not fit, the step gets fewer rows, never smaller type or tighter margins. The build script fails if any page overflows. The last section always keeps at least 0.18 in above the footer. Step 2's bill and debt table has three rows; the full list lives in the Starter Kit.

## 7. Logos

Official files only, used exactly as supplied. Never recreated, redrawn, traced, recolored, stretched, cropped further, or given effects. Scaled proportionally only.

| Place | File | Size |
|---|---|---|
| Cover (prominent) | `assets/logos/ffm-full-logo.png` | about 3 in wide, centered |
| Footer of every interior page (small) | `assets/logos/ffm-jet-mark-cropped.png` | 0.2 in tall |

Why the cropped jet for the footer: `assets/logos/ffm-jet-mark.png` has large empty space below the jet and a small grey sparkle mark in its bottom right corner, so at footer size it prints as a tiny jet plus a stray dot. `ffm-jet-mark-cropped.png` is the same jet, already trimmed in the official set.

## 8. Footer (every interior page)

A hairline across the content width, then: small jet logo, "Financial Flight Mode · The Flight Path Workbook" (Light), and the page number on the right.

## 9. Other pages (as built)

All use the same margins, grid and footer.

- **Cover:** full logo, the title "The Flight Path Workbook", the approved line "The Flight Path takes you from Pre-Flight to Flight Mode in twelve steps: budget, save, pay down debt, and invest with a plan." No orange blocks; orange stays in the logo.
- **Overview flight path:** the 12 steps as orange numbered points down one path, grouped under four stage labels, each with its output in Light Italic on the right. Thin black hairlines on the left join each output to the steps that use it (Section 5 of the tasks document). No labels on the lines.
- **Gate pages (4):** stage marker with that stage's three dots filled, "Stage N gate", the stage name and purpose (Clarity, Stabilize, Consistency, Ownership), the approved finish line checklist with orange checkboxes, and a write in line. The Pre-Flight gate gives each of the five core questions an answer line.
- **Back page:** the full logo at a small size, the line "Review weekly. Correct one thing at a time. Stay in command.", and the education notice used on the site (financial-guidance.html). No new claims.

## 10. Page order (planned)

Cover, overview, Steps 1 to 3, Pre-Flight gate, Steps 4 to 6, Turbulence gate, Steps 7 to 9, Cruise Control gate, Steps 10 to 12, Flight Mode gate, back page: 19 pages. The sample shows Step 4 as page 7 under this order.

## 11. Validation for Stage 4b (all passed Dec 11, 2026, except the print test)

- Every page renders on Letter with no overflow (script check).
- Poppins loads in every weight used (script check).
- No hyphen or dash in customer copy except "Pre-Flight".
- Step names, sentences, Done when lines and gate checklists match the method doc word for word.
- Logos are the official files at original proportions.
- Print test of one page on a home printer to confirm writing line spacing. **Not done: needs Mark.**
