// Workbook content. Source of truth: curriculum/WORKBOOK_TASKS_DRAFT.md
// (approved by Mark on Dec 9, 2026), which copies step names, sentences and
// "Done when" lines word for word from docs/method/ffm_flight_path_method_v1.md.
// Customer copy: no hyphens or dashes, except the approved stage name Pre-Flight.

export const STAGES = [
  { key: "preflight", name: "Pre-Flight", steps: [1, 2, 3] },
  { key: "turbulence", name: "Turbulence", steps: [4, 5, 6] },
  { key: "cruise", name: "Cruise Control", steps: [7, 8, 9] },
  { key: "flightmode", name: "Flight Mode", steps: [10, 11, 12] },
];

// Field types used in the write in area:
//   track  { label, count, prefix }      a row of numbered boxes to tick
//   table  { columns, rows }             a ruled table with a header row
//   line   { label }                     one labeled writing line
export const STEPS = {
  4: {
    name: "Find your leaks.",
    sentence:
      "Track every purchase for seven days, name one to three spending leaks with their monthly cost, and cut at least one.",
    doneWhen: "leaks named with a dollar amount, one cut",
    tasks: [
      "For seven days, write down every purchase on the same day you make it.",
      "For each one, ask two questions: Did I plan this? Was it worth it to me?",
      "Name one to three leaks and write what each one costs per month.",
      "Cut at least one leak and write where that money will go instead.",
    ],
    writeIn: [
      { type: "track", label: "Days tracked", count: 7, prefix: "Day" },
      { type: "table", columns: ["Leak", "Monthly cost", "Cut, reduce, or keep"], rows: 3 },
      { type: "line", label: "Money freed each month" },
      { type: "line", label: "Where it goes now" },
    ],
  },
};
