/* One job from first words to checked result. The project and the bug are a sample. The tools, the plan mode, the checks and
   the way a turn ends are Cairn 0.5.0. The code is real: node-postgres sends undefined as NULL, and nothing in SQL is greater than NULL. */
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
      { kind: "code", at: 14, text: "select * from orders" },
      { kind: "code", at: 15, text: "where $1::timestamptz is null" },
      { kind: "code", at: 16, text: "   or created_at > $1", mark: "look" },
      { kind: "code", at: 17, text: "order by created_at limit 500" },
      { kind: "code", at: 18, text: "[last?.created_at]" },
      { kind: "say", text: "Line 16 skips every order with the same created_at as the last one on the page." },
    ],
  },
  {
    name: "Edit", title: "It makes a small change.", note: "Several edits in one go land together or not at all. Every write is checked after it lands.",
    past: { tool: "edit_file", on: "2 files" },
    lines: [
      { kind: "tool", tool: "edit_file", on: "src/export/orders.ts", count: "+3 -4" },
      { kind: "code", text: "where $1::timestamptz is null", mark: "cut" },
      { kind: "code", text: "   or created_at > $1", mark: "cut" },
      { kind: "code", text: "order by created_at limit 500", mark: "cut" },
      { kind: "code", text: "[last?.created_at]", mark: "cut" },
      { kind: "code", text: "where (created_at, id) > ($1, $2)", mark: "add" },
      { kind: "code", text: "order by created_at, id limit 500", mark: "add" },
      { kind: "code", text: "[last?.created_at, last?.id]", mark: "add" },
      { kind: "tool", tool: "edit_file", on: "test/export.test.ts", count: "+11" },
    ],
  },
  {
    name: "Test", title: "One test fails. It fixes that.", note: "It runs your own tests, reads what failed, and tries again.",
    past: { tool: "shell", on: "npm test, 7 passed" },
    lines: [
      { kind: "tool", tool: "shell", on: "npm test -- export" },
      { kind: "test", ok: true, text: "keeps orders with the same created_at", spare: true },
      { kind: "test", ok: false, text: "starts with the first order: expected 3, got 0" },
      { kind: "say", text: "The first page has no last order yet." },
      { kind: "tool", tool: "edit_file", on: "src/export/orders.ts", count: "+2 -1" },
      { kind: "code", text: "where (created_at, id) > ($1, $2)", mark: "cut" },
      { kind: "code", text: "where $1::timestamptz is null", mark: "add" },
      { kind: "code", text: "   or (created_at, id) > ($1, $2)", mark: "add" },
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
      { kind: "hint", text: "Add an index on created_at and id", key: "Tab" },
    ],
  },
];
