/* Everything in this file is a sample. The rows have the form in which Cairn 0.5.0 draws them: tool, its input, an arrow, the result. A turn ends with "Stacked for" and the time of day. */
export type Tool = "read_file" | "edit_file" | "shell";
export type Step = { tool: Tool; on: string; /** what Cairn writes behind the arrow */ out?: string };
export type Task = { ask: string; steps: [Step, Step, Step]; /** seconds. The visitor’s own job takes as long as it took here */ took?: number; recap: string };

export const TASKS: Task[] = [
  { ask: "The login test only fails on CI.", steps: [{ tool: "read_file", on: "tests/login.test.ts", out: "(31 lines read)" }, { tool: "edit_file", on: "src/auth/session.ts", out: "Added 1 line" }, { tool: "shell", on: "bun test", out: "bun test v1.5.0… (+6 lines)" }], took: 48, recap: "The test signed in before the token refresh was done. It waits for it now." },
  { ask: "Dates are a day off in Auckland.", steps: [{ tool: "read_file", on: "src/format/date.ts", out: "(18 lines read)" }, { tool: "edit_file", on: "src/format/date.ts", out: "Added 2 lines, removed 1 line" }, { tool: "shell", on: "bun test date", out: "bun test v1.5.0… (+6 lines)" }], took: 31, recap: "Dates were cut to UTC before they were shown. They keep the user’s zone now." },
  { ask: "Make the import skip empty rows.", steps: [{ tool: "read_file", on: "scripts/import.py", out: "(54 lines read)" }, { tool: "edit_file", on: "scripts/import.py", out: "Added 3 lines" }, { tool: "shell", on: "pytest -q tests", out: ".... [100%]… (+2 lines)" }], took: 22, recap: "Rows with no values are skipped and counted at the end of the run." },
];
/** Cairn has several closing words and takes them in turn: this is the one for the first turn of a session */
export const VERB = "Stacked";
/** the visitor’s own words: we do not know their project, so nothing is made up about it */
export const own = (ask: string): Task => ({ ask, steps: [{ tool: "read_file", on: "…" }, { tool: "edit_file", on: "…" }, { tool: "shell", on: "…" }], recap: "This page cannot see your code. In your terminal, Cairn can." });
