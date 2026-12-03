# Founder device check · about 15 minutes

Automated tests ran the scorecard in the Safari engine (WebKit) with iPhone 13 and iPhone SE screen profiles. That is close to an iPhone, but it is not one. Only a real iPhone with Safari and VoiceOver, and a real printer, can close the last gap. This checklist is that check.

**Run this after the proof pass pull request is merged and Netlify has deployed it.** Steps 12 and 14 test changes in that pull request.

Use made up numbers. Nothing you type is sent anywhere, but there is no reason to use your own.

**Before you start:** iPhone with Safari, on Wi Fi. A printer you can reach from the iPhone (AirPrint) or from a computer. Test numbers: income 6000, needs 3400, wants 1200, savings 500, extra debt payment 250, debt balance 18120, required payment 500, emergency saved 4000, goal 8000, investments 2500, pressure Stable.

Write the date, iPhone model and iOS version here: ____________________

## Part 1 · Safari (about 6 minutes)

| # | Do this | You should see | Pass | Fail |
|---|---|---|---|---|
| 1 | Open financialflightmode.com in Safari. | The page loads. Nothing runs off the right edge. You cannot drag the page sideways. | ☐ | ☐ |
| 2 | Tap **Start**. | Step 1 of 9 appears with the question in large type. | ☐ | ☐ |
| 3 | Tap the income box and type 6000. | The number keypad opens. The box shows 6,000. The Continue button is still reachable. | ☐ | ☐ |
| 4 | Enter the test numbers and tap Continue through all 9 steps. | Each step shows the next question. Back works. No step is cut off. | ☐ | ☐ |
| 5 | On step 9 tap **Stable**, then Continue. | A black screen counts up the score, then names your stage. It ends on its own in about 4 seconds. | ☐ | ☐ |
| 6 | Look at the Flight Report. | Score 75, stage Cruise Control, and Your Next 7 Days. Nothing runs off the right edge. | ☐ | ☐ |
| 7 | Tap **Download my report**. | Safari offers the file or opens it. The report reads cleanly on the phone. | ☐ | ☐ |
| 8 | Rotate the phone sideways, then back. | The report reflows. Nothing overlaps. | ☐ | ☐ |

## Part 2 · VoiceOver (about 6 minutes)

Turn VoiceOver on: Settings, Accessibility, VoiceOver. Or ask Siri: "Turn on VoiceOver." Swipe right to move, double tap to press. Triple click the side button turns it off again if you set the Accessibility Shortcut.

| # | Do this | You should hear | Pass | Fail |
|---|---|---|---|---|
| 9 | Reload the page. Swipe until you reach Start, double tap. | "What is your monthly take home income?", read as a heading. | ☐ | ☐ |
| 10 | Double tap the income box. | "Monthly take home income", "text field". | ☐ | ☐ |
| 11 | Continue to step 2. | VoiceOver jumps to the new question and reads it. You do not have to hunt for it. | ☐ | ☐ |
| 12 | Finish all steps and continue past step 9. | "Skip, button". Then, while the screen counts: "Your score is 75 out of 100. Stage: Cruise Control." It does not read every number as it counts. | ☐ | ☐ |
| 13 | Wait for the report. | "Your Flight Report, heading". | ☐ | ☐ |
| 14 | Swipe through the report to the rating bars under Explore your instruments (open it first). | Each bar reads as "5 out of 5" or similar, not as silence. | ☐ | ☐ |

Turn VoiceOver off when done.

## Part 3 · Printer (about 3 minutes)

| # | Do this | You should see | Pass | Fail |
|---|---|---|---|---|
| 15 | On the Flight Report tap **Print or save PDF** and print to a real printer on Letter paper. | Two pages. Page 1 has your score and next move. Page 2 starts with Review. Reflect. Adjust. | ☐ | ☐ |
| 16 | Check the printed edges. | No words or table columns cut off at any edge. No third blank page comes out. | ☐ | ☐ |

If Safari blocks the print window, use Download my report, open the file, then Share, Print.

## Part 4 · Share My Stage (about 2 minutes, after the share card pull request is live)

| # | Do this | You should see | Pass | Fail |
|---|---|---|---|---|
| 17 | On the Flight Report tap **Share My Stage**, then **Share**, and send it to yourself in Messages. | The image arrives with the stage, five ratings and the score. No dollar amount anywhere. | ☐ | ☐ |
| 18 | Open the link in that message. | A preview with the stage name, then the site opens with "A friend shared their Cruise Control check. Run yours in 90 seconds." above Start. | ☐ | ☐ |

## When you finish

Any fail: write what you saw next to it, take a screenshot, and send both. That becomes the next fix.

All pass: the physical device and printer gaps in `docs/proof-pass/README.md` are closed for this iPhone model.
