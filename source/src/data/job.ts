/* One job from first words to checked result. The project and the bug are a sample, but they were real: a small shop with this bug, fixed in these
   steps, tested with bun test. What stands under each title is in frames.ts, drawn by Cairn itself. */
export type Stop = { name: string; title: string; note: string; /** what the stone says when the stop is behind him */ past: string };

export const JOB: Stop[] = [
  { name: "Ask", title: "Say it in plain words.", note: "Paste up to four images, if your model can see them.", past: "The CSV export drops orders." },
  { name: "Plan", title: "See the plan first.", note: "Shift+Tab switches to plan mode and back. Nothing is written until you approve.", past: "The plan is approved." },
  { name: "Read", title: "It finds the line.", note: "It searches your project and reads the code before it changes any.", past: "It read src/export/orders.ts." },
  { name: "Edit", title: "It makes a small change.", note: "Several edits in one go land together or not at all. Every write is checked after it lands.", past: "It edited two files." },
  { name: "Test", title: "One test fails. It fixes that.", note: "It runs your own tests, reads what failed, and tries again.", past: "All 7 tests pass." },
  { name: "Done", title: "Done, and checked.", note: "A finished turn shows how long it took, and can add a short recap and a next step.", past: "" },
];
