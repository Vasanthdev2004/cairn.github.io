export type WayId = "continue" | "worktree" | "parallel" | "loop" | "standby";
export type LongWay = { id: WayId; verb: string; line: string; says: string };

export const WAYS: LongWay[] = [
  { id: "continue", verb: "Pick up again", line: "cairn --continue", says: "Picks up the last session in this folder." },
  { id: "worktree", verb: "Work in a separate copy", line: "cairn --worktree my-feature", says: "Works in its own git worktree. Your main checkout stays untouched." },
  { id: "parallel", verb: "Split the job", line: "/parallel", says: "Shares one job among several subagents." },
  { id: "loop", verb: "Repeat it", line: "/loop 10m check the build", says: "Repeats a prompt every ten minutes until you cancel it." },
  { id: "standby", verb: "Wait for it", line: "Wait until the build is done.", says: "Standby holds for a file, a process or a time without spending a turn, then wakes by itself." },
];
