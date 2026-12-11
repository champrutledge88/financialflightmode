// Workbook content. Source of truth: curriculum/WORKBOOK_TASKS_DRAFT.md
// (approved by Mark on Dec 9, 2026), which copies step names, sentences and
// "Done when" lines word for word from docs/method/ffm_flight_path_method_v1.md.
// Customer copy: no hyphens or dashes, except the approved stage name Pre-Flight.

export const TITLE = "The Flight Path Workbook";
// Method doc D9, approved wording (Pre-Flight spelling per Mark, Nov 30, 2026).
export const METHOD_SENTENCE =
  "The Flight Path takes you from Pre-Flight to Flight Mode in twelve steps: budget, save, pay down debt, and invest with a plan.";
// Existing site copy (financial-guidance.html).
export const EDUCATION_NOTICE =
  "Financial Flight Mode provides financial education and planning support. It does not provide personal financial, investment, tax, legal, or debt advice.";

// Gate checklists: the approved stage finish lines (method Section 4), unchanged.
export const STAGES = [
  {
    key: "preflight", name: "Pre-Flight", purpose: "Clarity", steps: [1, 2, 3],
    intro: "I can answer the five core questions:",
    checklist: ["What do I have?", "What do I owe?", "What must be paid?", "What can I safely spend?", "What should I do next?"],
    answerLines: true,
  },
  {
    key: "turbulence", name: "Turbulence", purpose: "Stabilize", steps: [4, 5, 6],
    checklist: ["$1,000 starter runway set aside", "Two pay cycles with no missed bills", "One priority debt chosen"],
    writeIn: [{ type: "line", label: "Date I finished Turbulence" }],
  },
  {
    key: "cruise", name: "Cruise Control", purpose: "Consistency", steps: [7, 8, 9],
    checklist: ["Eight weekly reviews in a row", "One month of essential expenses saved", "Priority debt on a payoff schedule"],
    writeIn: [{ type: "line", label: "Date I finished Cruise Control" }],
  },
  {
    key: "flightmode", name: "Flight Mode", purpose: "Ownership", steps: [10, 11, 12],
    checklist: ["Ongoing. Reviewed once a year with an annual Flight Plan"],
    writeIn: [{ type: "line", label: "Date of my next annual Flight Plan" }],
  },
];

// Output map (tasks document Section 5): drives the overview lines.
export const OUTPUTS = {
  1: { output: "Score, stage, first Warning Light", usedBy: [12] },
  2: { output: "Full bill and debt list", usedBy: [3, 6, 8] },
  3: { output: "Payday plan", usedBy: [4, 5, 9, 10] },
  4: { output: "Money freed from leaks", usedBy: [5] },
  5: { output: "$1,000 starter runway", usedBy: [8] },
  6: { output: "Priority debt", usedBy: [9] },
  7: { output: "Weekly review habit", usedBy: [12] },
  8: { output: "One month of essentials figure", usedBy: [11] },
  9: { output: "Shrinking priority balance", usedBy: [10] },
  11: { output: "Full runway", usedBy: [12] },
};

// Field types used in the write in area:
//   track  { label, count | items }   a row of boxes to tick, numbered or labeled
//   table  { columns, rows }          a ruled table with a header row
//   line   { label }                  one labeled writing line
//   lines  { labels, cols }           several labeled lines in a grid
export const STEPS = {
  1: {
    name: "Take your readings.",
    sentence: "Complete the Flight Plan Scorecard so you know your score, your stage, and your first warning light.",
    doneWhen: "you know your score and stage",
    tasks: [
      "Set aside fifteen quiet minutes and open the Flight Plan Scorecard.",
      "Answer every question with your real numbers, not the numbers you hope for.",
      "Write down your score, your stage, and your first Warning Light.",
      "Read your Flight Report and circle the one Warning Light you will work on first.",
    ],
    writeIn: [
      { type: "lines", labels: ["My score", "My stage"], cols: 2 },
      { type: "line", label: "My first Warning Light" },
      { type: "line", label: "Date taken" },
    ],
  },
  2: {
    name: "List every bill and debt.",
    sentence: "Write down every bill and every debt with its amount, due date, minimum payment, and balance so nothing you owe stays hidden.",
    doneWhen: "nothing you owe is missing",
    tasks: [
      "Gather your last two months of bank and card statements, plus any bills that arrive by mail or email.",
      "In KNOW YOUR NUMBERS, list every bill with its amount and due date.",
      "In DEBT & RUNWAY, list every debt with its balance, minimum payment, interest rate, and due date.",
      "Check your list against your statements one more time and add anything missing, including yearly and quarterly bills.",
    ],
    writeIn: [
      { type: "table", columns: ["Bill or debt", "Amount or balance", "Minimum", "Due date"], rows: 3, widths: [34, 30, 18, 18] },
      { type: "lines", labels: ["Total monthly bills", "Total debt"], cols: 2 },
      { type: "line", label: "Total minimum payments" },
    ],
  },
  3: {
    name: "Plan your first payday.",
    sentence: "Before your next paycheck arrives, give every dollar a job: bills first, then needs, then minimum debt payments, then what remains.",
    doneWhen: "one payday plan written and followed",
    tasks: [
      "Write the date and amount of your next paycheck.",
      "Before it arrives, give every dollar a job in MONTHLY BUDGET: bills first, then needs, then minimum debt payments, then what remains.",
      "On payday, use the Payday Pre-Flight Checklist and pay each item in that order.",
      "A few days later, mark what went to plan, and correct one number for your next payday.",
    ],
    writeIn: [
      { type: "lines", labels: ["Payday date", "Paycheck amount", "Bills", "Needs", "Minimum debt payments", "What remains"], cols: 2 },
      { type: "line", label: "The job I gave what remains" },
    ],
  },
  4: {
    name: "Find your leaks.",
    sentence: "Track every purchase for seven days, name one to three spending leaks with their monthly cost, and cut at least one.",
    doneWhen: "leaks named with a dollar amount, one cut",
    tasks: [
      "For seven days, write down every purchase on the same day you make it.",
      "For each one, ask two questions: Did I plan this? Was it worth it to me?",
      "Name one to three leaks and write what each one costs per month.",
      "Cut at least one leak and write where that money will go instead.",
    ],
    writeIn: [
      { type: "track", label: "Days tracked", count: 7 },
      { type: "table", columns: ["Leak", "Monthly cost", "Cut, reduce, or keep"], rows: 3, widths: [46, 22, 32] },
      { type: "line", label: "Money freed each month" },
      { type: "line", label: "Where it goes now" },
    ],
  },
  5: {
    name: "Build your starter runway.",
    sentence: "Set aside $500 first and then $1,000 so a surprise expense does not become new debt.",
    doneWhen: "$1,000 set aside",
    tasks: [
      "Choose one separate place for your runway so it does not mix with your spending money.",
      "Add a set runway amount to every payday plan, even if it starts small.",
      "Reach your first $500, then keep going to $1,000.",
      "Use your runway only for true surprises, and when you do, refill it first.",
    ],
    writeIn: [
      { type: "track", label: "Progress", items: ["$250", "$500", "$750", "$1,000"] },
      { type: "line", label: "Runway amount each payday" },
      { type: "lines", labels: ["Date I reached $500", "Date I reached $1,000"], cols: 2 },
    ],
  },
  6: {
    name: "Pick your priority debt.",
    sentence: "Pay every minimum on time and choose one balance to focus on first.",
    doneWhen: "two pay cycles with no missed payments and one balance chosen",
    tasks: [
      "Set a reminder for every due date so no minimum payment is missed.",
      "Pay every minimum on time for two pay cycles in a row and check each one off.",
      "Choose one balance to focus on first. Two common ways: smallest balance first, or highest interest rate first. Pick the one you will stick with.",
      "Write down your priority debt and why you chose it.",
    ],
    writeIn: [
      { type: "track", label: "All minimums paid", items: ["Pay cycle 1", "Pay cycle 2"] },
      { type: "line", label: "Priority debt" },
      { type: "lines", labels: ["Balance", "Interest rate"], cols: 2 },
      { type: "line", label: "Why I chose it" },
    ],
  },
  7: {
    name: "Hold a weekly Control Tower Review.",
    sentence: "Spend fifteen minutes each week asking what went right, what moved differently than planned, and what one adjustment you will make next.",
    doneWhen: "eight reviews in a row",
    tasks: [
      "Pick the same fifteen minutes each week and put it on your calendar.",
      "Open WEEKLY REVIEW and compare what you planned with what happened.",
      "Answer three questions: What went right? What moved differently than planned? What one adjustment will I make next?",
      "Check off the review, and repeat it for eight weeks in a row.",
    ],
    writeIn: [
      { type: "line", label: "My review day and time" },
      { type: "dated", label: "Week", count: 8 },
    ],
  },
  8: {
    name: "Extend your runway.",
    sentence: "Grow your savings until it covers one full month of essential expenses.",
    doneWhen: "one month of essentials saved",
    tasks: [
      "Add up one month of essential expenses: housing, utilities, food, transportation, insurance, and minimum debt payments.",
      "Write that number down as your runway target.",
      "Raise your runway amount when you can, including part of any raise, refund, or extra income.",
      "Check your balance each month until it covers one month of essentials.",
    ],
    writeIn: [
      { type: "line", label: "One month of essentials" },
      { type: "lines", labels: ["Runway today", "Still to go"], cols: 2 },
      { type: "line", label: "Date reached" },
    ],
  },
  9: {
    name: "Run your payoff plan.",
    sentence: "Send an extra payment to your priority debt every payday and watch the balance fall each month.",
    doneWhen: "priority balance shrinking every month",
    tasks: [
      "Choose an extra amount you can send to your priority debt every payday.",
      "Put it in your payday plan right after your minimum payments.",
      "Write the balance on the same day each month and confirm it went down.",
      "When that debt is paid off, move its full payment to the next debt on your list.",
    ],
    writeIn: [
      { type: "line", label: "Extra payment each payday" },
      { type: "table", columns: ["Month", "Balance", "Lower than last month"], rows: 6, widths: [34, 33, 33] },
    ],
  },
  10: {
    name: "Start your wealth contribution.",
    sentence: "Set up one repeatable contribution toward saving or investing for the long term once your base is stable.",
    doneWhen: "contributing automatically for three months",
    tasks: [
      "Confirm your base is stable: your runway is in place and your priority debt is on a payoff schedule.",
      "Learn how the long term saving and investing options already open to you work, including any offered through your employer.",
      "Choose an amount that fits your payday plan and set up one repeatable, automatic contribution.",
      "Check each month for three months that the contribution happened.",
    ],
    writeIn: [
      { type: "lines", labels: ["Contribution amount", "How often"], cols: 2 },
      { type: "track", label: "Contribution happened", items: ["Month 1", "Month 2", "Month 3"] },
    ],
    note: "Education only. This is not personalized investment advice.",
  },
  11: {
    name: "Complete your runway.",
    sentence: "Grow your savings to cover three to six months of essential expenses.",
    doneWhen: "target reached",
    tasks: [
      "Choose a target between three and six months of essentials. Steadier income can aim lower, less steady income higher.",
      "Write your target in months and in dollars.",
      "Keep a runway amount in every payday plan.",
      "Each month, mark how many months of essentials your runway now covers.",
    ],
    writeIn: [
      { type: "lines", labels: ["Target months", "Target dollars"], cols: 2 },
      { type: "track", label: "Months covered", count: 6 },
    ],
  },
  12: {
    name: "File your annual Flight Plan.",
    sentence: "Once a year, review all four areas of your money, set new goals, and choose your legacy priorities.",
    doneWhen: "completed once a year, and repeated",
    tasks: [
      "Pick one date each year for your annual Flight Plan and put it on your calendar.",
      "Open FLIGHT PLAN SUMMARY and review all four areas: Budgeting, Saving, Debt, and Investing.",
      "Retake the Flight Plan Scorecard and compare your score with last year.",
      "Set one goal for each area and choose your legacy priorities for the year ahead.",
    ],
    writeIn: [
      { type: "lines", labels: ["Year", "Score this year", "Score last year"], cols: 3 },
      { type: "lines", labels: ["Goal for Budgeting", "Goal for Saving", "Goal for Debt", "Goal for Investing"], cols: 2 },
      { type: "line", label: "My legacy priority" },
    ],
  },
};
