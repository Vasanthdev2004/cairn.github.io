/* Everything in this file is a sample. The tool names, the closing words, "Worked for" and the recap are how Cairn 0.5.0 ends a turn. */
export type Tool = "read_file" | "edit_file" | "shell";
export type Step = { tool: Tool; on: string };
export type Task = { ask: string; steps: [Step, Step, Step]; took?: string; recap: string };

export const TASKS: Task[] = [
  { ask: "The login test only fails on CI.", steps: [{ tool: "read_file", on: "tests/login.test.ts" }, { tool: "edit_file", on: "src/auth/session.ts" }, { tool: "shell", on: "npm test" }], took: "48s", recap: "The test signed in before the token refresh was done. It waits for it now." },
  { ask: "Dates are a day off in Auckland.", steps: [{ tool: "read_file", on: "src/format/date.ts" }, { tool: "edit_file", on: "src/format/date.ts" }, { tool: "shell", on: "npm test -- date" }], took: "31s", recap: "Dates were cut to UTC before they were shown. They keep the user’s zone now." },
  { ask: "Make the import skip empty rows.", steps: [{ tool: "read_file", on: "scripts/import.py" }, { tool: "edit_file", on: "scripts/import.py" }, { tool: "shell", on: "pytest tests/test_import.py" }], took: "22s", recap: "Rows with no values are skipped and counted at the end of the run." },
];
/** Cairn has several closing words. The page uses one of them everywhere, so that it is recognised */
export const VERB = "Stacked";
/** the visitor’s own words: we do not know their project, so nothing is made up about it */
export const own = (ask: string): Task => ({ ask, steps: [{ tool: "read_file", on: "the files it needs" }, { tool: "edit_file", on: "one focused change" }, { tool: "shell", on: "your own tests" }], recap: "This page cannot see your code. In your terminal, Cairn can." });
