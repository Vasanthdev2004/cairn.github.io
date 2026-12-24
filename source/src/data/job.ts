/* One job from first words to checked result. The project and the bug are a sample. The tools, the plan mode, the checks and
   the way a turn ends are Cairn 0.5.0. The code is real TypeScript and does what the job says:
   two orders of the same second compare as 0, so the next page takes them for seen. As text, "10" sorts before "9". */
export type Line =
  | { kind: "say"; text: string }
  | { kind: "you"; text: string; chip?: string }
  | { kind: "tool"; tool: "read_file" | "edit_file" | "shell"; on: string; count?: string }
  | { kind: "code"; at?: number; text: string; mark?: "add" | "cut" | "look" }
  | { kind: "test"; ok: boolean; text: string; /** left out where the window is low */ spare?: boolean }
  | { kind: "step"; n: number; text: string }
  | { kind: "end"; verb: string; took: string }
  | { kind: "hint"; text: string; key: string };

export type Stop = { name: string; title: string; note: string; past: { tool: string; on: string }; lines: Line[] };

export const JOB: Stop[] = [
  {
    name: "Ask", title: "Say it in plain words.", note: "Paste up to four images, if your model can see them.",
    past: { tool: ">", on: "The CSV export drops orders." },
    lines: [
      { kind: "you", text: "The CSV export drops orders that were placed in the same second. The dashboard shows them all.", chip: "[Image #1 png 1280x420]" },
    ],
  },
  {
    name: "Plan", title: "See the plan first.", note: "Shift+Tab switches to plan mode and back. Nothing is written until you approve.",
    past: { tool: "plan", on: "approved" },
    lines: [
      { kind: "step", n: 1, text: "Page by time and id, so ties keep an order." },
      { kind: "step", n: 2, text: "Add a test with two orders in the same second." },
      { kind: "step", n: 3, text: "Run the export tests." },
      { kind: "you", text: "/plan approve" },
    ],
  },
  {
    name: "Read", title: "It finds the line.", note: "It searches your project and reads the code before it changes any.",
    past: { tool: "read_file", on: "src/export/orders.ts" },
    lines: [
      { kind: "tool", tool: "read_file", on: "src/export/orders.ts" },
      { kind: "code", at: 14, text: "const byTime = (a: Order, b: Order) =>" },
      { kind: "code", at: 15, text: "  a.placedAt - b.placedAt;", mark: "look" },
      { kind: "code", at: 16, text: "" },
      { kind: "code", at: 17, text: "const isNew = (o: Order, end?: Order) =>" },
      { kind: "code", at: 18, text: "  !end || byTime(o, end) > 0;" },
      { kind: "say", text: "Line 15 calls orders from the same second equal, so the next page skips them." },
    ],
  },
  {
    name: "Edit", title: "It makes a small change.", note: "Several edits in one go land together or not at all. Every write is checked after it lands.",
    past: { tool: "edit_file", on: "2 files" },
    lines: [
      { kind: "tool", tool: "edit_file", on: "src/export/orders.ts", count: "+2 -1" },
      { kind: "code", text: "const byTime = (a: Order, b: Order) =>" },
      { kind: "code", text: "  a.placedAt - b.placedAt;", mark: "cut" },
      { kind: "code", text: "  a.placedAt - b.placedAt ||", mark: "add" },
      { kind: "code", text: "  a.id.localeCompare(b.id);", mark: "add" },
      { kind: "tool", tool: "edit_file", on: "test/export.test.ts", count: "+11" },
    ],
  },
  {
    name: "Test", title: "One test fails. It fixes that.", note: "It runs your own tests, reads what failed, and tries again.",
    past: { tool: "shell", on: "npm test, 7 passed" },
    lines: [
      { kind: "tool", tool: "shell", on: "npm test -- export" },
      { kind: "test", ok: true, text: "keeps orders from the same second", spare: true },
      { kind: "test", ok: false, text: "lists order 9 before order 10" },
      { kind: "say", text: "The ids are text, and as text 10 sorts before 9." },
      { kind: "tool", tool: "edit_file", on: "src/export/orders.ts", count: "+1 -1" },
      { kind: "code", text: "  a.id.localeCompare(b.id);", mark: "cut" },
      { kind: "code", text: "  Number(a.id) - Number(b.id);", mark: "add" },
      { kind: "tool", tool: "shell", on: "npm test -- export" },
      { kind: "test", ok: true, text: "7 passed" },
    ],
  },
  {
    name: "Done", title: "Done, and checked.", note: "A finished turn shows how long it took, and can add a short recap and a next step.",
    past: { tool: "", on: "" },
    lines: [
      { kind: "end", verb: "Stacked", took: "4m 12s" },
      { kind: "say", text: "The export pages by time and id now, so orders placed in the same second stay in. Two files changed, one test added, 7 pass." },
      { kind: "hint", text: "Add a test for an empty export", key: "Tab" },
    ],
  },
];
