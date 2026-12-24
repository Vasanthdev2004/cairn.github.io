/* Eight calls and what happens to them. They follow from what Cairn's changelog and wiki say about plan mode, the sandbox and repositories whose settings start commands.
   The two about the build follow from "Build commands need a trusted workspace" and "ask for approval unless the project is trusted" in the changelog of 0.5.0.
   The network sandbox is off until sandbox.network turns it on. A host that is not allowed is then refused at once, and Cairn asks about it once the turn ends, as the changelog of 0.5.0 says.
   There are three outcomes and no more, in these words everywhere. */
export type Result = "open" | "ask" | "shut";
export const SAYS: Record<Result, string> = { open: "It runs.", ask: "It asks you.", shut: "It stops." };
export type Call = { what: string; where: string; result: Result; why: string };

export const CALLS: Call[] = [
  { what: "Read a file", where: "in plan mode", result: "open", why: "Plan mode only has tools that read." },
  { what: "Run the build", where: "in a project you trust", result: "open", why: "Builds may run in a project you trust." },
  { what: "Run the build", where: "in a project you don’t trust", result: "ask", why: "A build runs the project’s own code, so Cairn wants your trust first." },
  { what: "Open a repository", where: "whose git settings start commands", result: "ask", why: "Cairn names those commands before anything runs there." },
  { what: "Edit a file", where: "in plan mode", result: "shut", why: "Plan mode is read-only until you approve the plan." },
  { what: "Reach a network host", where: "with the network sandbox on", result: "shut", why: "When the turn ends, Cairn asks whether to allow that host." },
  { what: "Read your credentials", where: "in default settings", result: "shut", why: "The sandbox does not let an agent read them by default." },
  { what: "Change Cairn’s settings", where: "when the agent tries it", result: "shut", why: "The sandbox stops an agent from editing Cairn’s own settings." },
];

/** from the changelog of 0.5.0, which promises the fix for 0.5.1. Take it out when VERSION has it */
export const KNOWN = "Known issue in 0.5.0: in two cases a call that should ask runs without asking. Until it is fixed, take care with projects you don’t trust.";

export const RULES = [
  { word: "auto_allow", says: "runs" },
  { word: "ask", says: "stops for you" },
  { word: "deny", says: "never runs" },
] as const;
