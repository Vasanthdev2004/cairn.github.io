/* Not written by hand: these rows were drawn by the terminal screen of Cairn 0.5.0, which was given the job of job.ts, and copied cell by cell.
   The project, its bug and what the tests printed were real too. When the screen of Cairn changes, draw them again: do not edit them here. */
export type Tone = "ink" | "dim" | "faint" | "rule" | "ok" | "bad" | "link" | "clay" | "mode" | "you" | "cut" | "add" | "chip";
export type Cells = [Tone, string][];

/** how many cells a row has: in a wide panel, in a slim one */
export const COLS = { step: [64, 44], term: [100, 46] } as const;

/** for each stop its blocks, and for each block its rows */
export const WIDE: Cells[][][] = [
  [
    [
      [["you", " The CSV export drops orders that were placed in the same       "]],
      [["you", "second. The dashboard shows them all. "], ["chip", "[Image #1 png 1280x420]"], ["you", "   "]],
    ],
  ],
  [
    [
      [["ink", "● 1. Page by time and id, so ties keep an order."]],
    ],
    [
      [["ink", " 2. Add a test with two orders in the same second."]],
    ],
    [
      [["ink", " 3. Run the export tests."]],
    ],
    [
      [],
      [["ok", " ⣠⣦⡀"], ["dim", " Stacked for 21s · done 2:19 PM"]],
    ],
    [
      [],
      [["clay", "Plan approval required"], ["dim", " | "], ["clay", "/plan approve"], ["dim", " | "], ["clay", "reply to revise"], ["dim", " |"]],
      [["clay", "/artifact"], ["dim", " | "], ["clay", "/plan cancel"]],
    ],
  ],
  [
    [
      [["you", " Approved implementation plan. Beginning execution...           "]],
    ],
    [
      [],
      [["ok", "●  "], ["dim", "read_file | file_path="], ["link", "src/export/orders.ts"], ["dim", " → (33 lines read)"]],
    ],
    [
      [],
      [["ink", "● Line 15 calls orders from the same second equal, so the next"]],
      [["ink", " page skips them:"]],
    ],
    [
      [],
      [["faint", " ╭─ "], ["dim", "ts"], ["faint", " ─────────────────────────────────────────────────"], ["chip", " copy "], ["faint", "╮"]],
      [["ink", " "], ["faint", "│ "], ["ink", "const byTime = (a: Order, b: Order) =>                     "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["ink", "  a.placedAt - b.placedAt;                                 "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────────────────────────╯"]],
    ],
  ],
  [
    [
      [["ok", "●  "], ["dim", "edit_file | file_path="], ["link", "src/expo"], ["dim", "… → Added 2 lines, removed 1 l…"]],
    ],
    [
      [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ─────────────────────────────────────────────────────╮"]],
      [["ink", " "], ["faint", "│ "], ["cut", "15-   a.placedAt - b.placedAt;                             "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "15+   a.placedAt - b.placedAt ||                           "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "16+   a.id.localeCompare(b.id);                            "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────────────────────────╯"]],
    ],
    [
      [["ok", "●  "], ["dim", "edit_file | file_path="], ["link", "test/export.test.ts"], ["dim", " → Added 10 lines"]],
    ],
  ],
  [
    [
      [["bad", "✗  "], ["dim", "shell | command=bun test exp… → Error: exit code 1 bun test …"]],
    ],
    [
      [],
      [["ink", "● One new test fails. The ids are text, and as text 10 sorts"]],
      [["ink", " before 9."]],
    ],
    [
      [["ok", "●  "], ["dim", "edit_file | file_path="], ["link", "src/expo"], ["dim", "… → Added 1 line, removed 1 li…"]],
    ],
    [
      [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ─────────────────────────────────────────────────────╮"]],
      [["ink", " "], ["faint", "│ "], ["cut", "16-   a.id.localeCompare(b.id);                            "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "16+   Number(a.id) - Number(b.id);                         "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────────────────────────╯"]],
    ],
    [
      [["ok", "●  "], ["dim", "shell | command=bun test exp… → bun test v1.5.0 (9749a871a)……"]],
    ],
  ],
  [
    [
      [["ink", "● The export pages by time and id now, so orders placed in the"]],
      [["ink", " same second stay in. Two files changed, two tests added, 7"]],
      [["ink", " pass."]],
    ],
    [
      [],
      [["ok", " ⣠⣦⡀"], ["dim", " Settled for 4m 12s · done 2:24 PM"]],
    ],
    [
      [],
      [["rule", "────────────────────────────────────────────────────────────────"]],
      [["ink", "> "], ["faint", "Add a test for an empty export"]],
      [["rule", "────────────────────────────────────────────────────────────────"]],
      [["ink", "  "], ["mode", "∞ auto mode on"], ["faint", " (shift+tab to cycle)"]],
    ],
  ],
];

export const SLIM: Cells[][][] = [
  [
    [
      [["you", " The CSV export drops orders that were      "]],
      [["you", "placed in the same second. The dashboard    "]],
      [["you", "shows them all. "], ["chip", "[Image #1 png 1280x420]"], ["you", "     "]],
    ],
  ],
  [
    [
      [["ink", "● 1. Page by time and id, so ties keep an"]],
      [["ink", "    order."]],
    ],
    [
      [["ink", " 2. Add a test with two orders in the same"]],
      [["ink", "    second."]],
    ],
    [
      [["ink", " 3. Run the export tests."]],
    ],
    [
      [],
      [["ok", " ⣠⣦⡀"], ["dim", " Stacked for 21s · done 2:19 PM"]],
    ],
    [
      [],
      [["clay", "Plan approval required"], ["dim", " | "], ["clay", "/plan approve"], ["dim", " |"]],
      [["clay", "reply to revise"], ["dim", " | "], ["clay", "/artifact"], ["dim", " | "], ["clay", "/plan cancel"]],
    ],
  ],
  [
    [
      [["you", " Approved implementation plan. Beginning    "]],
      [["you", "execution...                                "]],
    ],
    [
      [],
      [["ok", "●  "], ["dim", "read_file | file_path=… → (33 lines read)"]],
    ],
    [
      [],
      [["ink", "● Line 15 calls orders from the same second"]],
      [["ink", " equal, so the next page skips them:"]],
    ],
    [
      [],
      [["faint", " ╭─ "], ["dim", "ts"], ["faint", " ─────────────────────────────"], ["chip", " copy "], ["faint", "╮"]],
      [["ink", " "], ["faint", "│ "], ["ink", "const byTime = (a: Order, b: Order) => "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["ink", "  a.placedAt - b.placedAt;             "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────╯"]],
    ],
  ],
  [
    [
      [["ok", "●  "], ["dim", "edit_file | file_path=… → Added 2 lines,…"]],
    ],
    [
      [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ─────────────────────────────────╮"]],
      [["ink", " "], ["faint", "│ "], ["cut", "15-   a.placedAt - b.placedAt;         "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "15+   a.placedAt - b.placedAt ||       "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "16+   a.id.localeCompare(b.id);        "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────╯"]],
    ],
    [
      [["ok", "●  "], ["dim", "edit_file | file_path=t… → Added 10 lines"]],
    ],
  ],
  [
    [
      [["bad", "✗  "], ["dim", "shell | command=bun… → Error: exit code …"]],
    ],
    [
      [],
      [["ink", "● One new test fails. The ids are text, and"]],
      [["ink", " as text 10 sorts before 9."]],
    ],
    [
      [["ok", "●  "], ["dim", "edit_file | file_path=… → Added 1 line, …"]],
    ],
    [
      [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ─────────────────────────────────╮"]],
      [["ink", " "], ["faint", "│ "], ["cut", "16-   a.id.localeCompare(b.id);        "], ["faint", "│"]],
      [["ink", " "], ["faint", "│ "], ["add", "16+   Number(a.id) - Number(b.id);     "], ["faint", "│"]],
      [["faint", " ╰────────────────────────────────────────╯"]],
    ],
    [
      [["ok", "●  "], ["dim", "shell | command=bun… → bun test v1.5.0 (…"]],
    ],
  ],
  [
    [
      [["ink", "● The export pages by time and id now, so"]],
      [["ink", " orders placed in the same second stay in."]],
      [["ink", " Two files changed, two tests added, 7"]],
      [["ink", " pass."]],
    ],
    [
      [],
      [["ok", " ⣠⣦⡀"], ["dim", " Settled for 4m 12s · done 2:24 PM"]],
    ],
    [
      [],
      [["rule", "────────────────────────────────────────────"]],
      [["ink", "> "], ["faint", "Add a test for an empty export"]],
      [["rule", "────────────────────────────────────────────"]],
      [["ink", "  "], ["mode", "∞ auto mode on"], ["faint", " (shift+tab to cycle)"]],
    ],
  ],
];

/** the last rows of the whole session, as they stand in the window when the job is done */
export const TERM: { wide: Cells[]; slim: Cells[] } = { wide: [
  [["bad", "✗  "], ["dim", "shell | command=bun test export → Error: exit code 1 bun test v1.5.0 (9749a871a) --- stderr --- …"]],
  [],
  [["ink", "● One new test fails. The ids are text, and as text 10 sorts before 9."]],
  [["ok", "●  "], ["dim", "edit_file | file_path="], ["link", "src/export/orders.ts"], ["dim", " → Added 1 line, removed 1 line"]],
  [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ─────────────────────────────────────────────────────────────────────────────────────────╮"]],
  [["ink", " "], ["faint", "│ "], ["cut", "16-   a.id.localeCompare(b.id);                                                                "], ["faint", "│"]],
  [["ink", " "], ["faint", "│ "], ["add", "16+   Number(a.id) - Number(b.id);                                                             "], ["faint", "│"]],
  [["faint", " ╰────────────────────────────────────────────────────────────────────────────────────────────────╯"]],
  [["ok", "●  "], ["dim", "shell | command=bun test export → bun test v1.5.0 (9749a871a)… (+6 lines)"], ["faint", " (ctrl+o to expand)"]],
  [],
  [["ink", "● The export pages by time and id now, so orders placed in the same second stay in. Two files"]],
  [["ink", " changed, two tests added, 7 pass."]],
  [],
  [["ok", " ⣠⣦⡀"], ["dim", " Settled for 4m 12s · done 2:24 PM"]],
  [],
  [["rule", "────────────────────────────────────────────────────────────────────────────────────────────────────"]],
  [["ink", "> "], ["faint", "Add a test for an empty export"]],
  [["rule", "────────────────────────────────────────────────────────────────────────────────────────────────────"]],
  [["ink", "  "], ["mode", "∞ auto mode on"], ["faint", " (shift+tab to cycle) · anthropic/claude-opus-5-6 · Tab: accept suggestion"]],
], slim: [
  [["bad", "✗  "], ["dim", "shell | command=bun … → Error: exit code 1…"]],
  [],
  [["ink", "● One new test fails. The ids are text, and"]],
  [["ink", " as text 10 sorts before 9."]],
  [["ok", "●  "], ["dim", "edit_file | file_path=s… → Added 1 line, r…"]],
  [["faint", " ╭─ "], ["dim", "diff"], ["faint", " ───────────────────────────────────╮"]],
  [["ink", " "], ["faint", "│ "], ["cut", "16-   a.id.localeCompare(b.id);          "], ["faint", "│"]],
  [["ink", " "], ["faint", "│ "], ["add", "16+   Number(a.id) - Number(b.id);       "], ["faint", "│"]],
  [["faint", " ╰──────────────────────────────────────────╯"]],
  [["ok", "●  "], ["dim", "shell | command=bun … → bun test v1.5.0 (9…"]],
  [],
  [["ink", "● The export pages by time and id now, so"]],
  [["ink", " orders placed in the same second stay in."]],
  [["ink", " Two files changed, two tests added, 7 pass."]],
  [],
  [["ok", " ⣠⣦⡀"], ["dim", " Settled for 4m 12s · done 2:24 PM"]],
  [],
  [["rule", "──────────────────────────────────────────────"]],
  [["ink", "> "], ["faint", "Add a test for an empty export"]],
  [["rule", "──────────────────────────────────────────────"]],
  [["ink", "  "], ["mode", "∞ auto mode on"], ["faint", " (shift+tab to cycle)"]],
] };
