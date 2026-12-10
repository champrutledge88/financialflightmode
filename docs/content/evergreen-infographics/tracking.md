# Tracking the Evergreen Infographics

**Purpose:** connect every post to email signups, so the posting schedule can be judged on evidence and not on likes.
**Rule:** this file holds the method only. Real numbers go in the private record (see `docs/funnel/README.md`), never in this repository.

## The question each week

Did posting move people from **attention** to **email**?

Post → click → Scorecard start → Scorecard complete → Starter Kit signup → Pre Flight emails opened

## Link format

Every post links to the Scorecard with UTM tags. GA4 (`G-JXVRBKSSMH`, already on every page) records them automatically. Nothing new needs to be installed.

```
https://financialflightmode.com/?utm_source=<platform>&utm_medium=social&utm_campaign=<series>&utm_content=<card>
```

| Part | Values |
|---|---|
| `utm_source` | `x`, `instagram`, `linkedin`, `threads`, `facebook` |
| `utm_medium` | always `social` |
| `utm_campaign` | `flight_school` (Set 1) or `flight_path_steps` (Set 2) |
| `utm_content` | the card: `card_01` to `card_10`, `cover`, `step_01` to `step_12`, or `bio_link` |

Change only `utm_source` when the same card goes to another platform.

**Instagram:** posts cannot carry links. Point the bio link at
`https://financialflightmode.com/?utm_source=instagram&utm_medium=social&utm_campaign=flight_path_steps&utm_content=bio_link`
and say "link in bio" in the caption.

## Links ready to paste (X versions)

### Set 1: Flight School

| Card | Link |
|---|---|
| 01 Five questions | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_01` |
| 02 Payday order | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_02` |
| 03 Drifting or operating | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_03` |
| 04 Small leaks | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_04` |
| 05 Build your runway | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_05` |
| 06 Control Tower Review | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_06` |
| 07 Expected surprises | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_07` |
| 08 Priority debt | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_08` |
| 09 One warning light | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_09` |
| 10 The Flight Path | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_school&utm_content=card_10` |

### Set 2: The Flight Path, Step by Step

| Card | Link |
|---|---|
| Cover: Twelve steps | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=cover` |
| Step 1 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_01` |
| Step 2 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_02` |
| Step 3 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_03` |
| Step 4 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_04` |
| Step 5 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_05` |
| Step 6 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_06` |
| Step 7 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_07` |
| Step 8 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_08` |
| Step 9 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_09` |
| Step 10 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_10` |
| Step 11 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_11` |
| Step 12 | `https://financialflightmode.com/?utm_source=x&utm_medium=social&utm_campaign=flight_path_steps&utm_content=step_12` |

## Weekly scorecard (fifteen minutes, same day each week)

Copy this table into the private record and fill one row per week.

| Week of | Posts published | Link clicks (platform) | Sessions from social (GA4) | `scorecard_start` | `scorecard_complete` | `sign_up` | `starter_kit_download` | New subscribers (MailerLite) | Pre Flight email 1 open rate | One thing learned |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |

### Where each number lives

| Number | Where to read it |
|---|---|
| Link clicks | The platform's post analytics |
| Sessions from social | GA4: Reports, Acquisition, Traffic acquisition. Add the dimension "Session manual ad content" to see each card |
| Scorecard and signup events | GA4: Reports, Engagement, Events. Filter by session source if needed |
| New subscribers | MailerLite: Subscribers, filtered by date joined |
| Pre Flight open rate | MailerLite: Automations, FFM Pre Flight Onboarding V2, Overview |

## How to read it

- Judge a card by **Scorecard starts and signups**, not likes.
- Numbers will be small at first. Look for direction over four weeks, not one week.
- A card that gets clicks but no Scorecard completions points to a landing problem, not a content problem.
- Write one sentence of learning each week. That sentence is what improves the next batch.
- Unknown stays Unknown. A blank cell is not zero.
