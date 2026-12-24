/** Every address on the page. */
const REPO = "https://github.com/cairn/cairn";
export const LINKS = {
  repo: REPO,
  docs: `${REPO}/wiki`,
  start: `${REPO}/wiki/Getting-Started`,
  commands: `${REPO}/wiki/Commands`,
  config: `${REPO}/wiki/Configuration`,
  providers: `${REPO}/wiki/Providers`,
  changelog: `${REPO}/blob/main/CHANGELOG.md`,
  releases: `${REPO}/releases`,
  issues: `${REPO}/issues`,
  licence: `${REPO}/blob/main/LICENSE`,
  discord: "https://discord.gg/SXYP54EYC9",
  x: "https://x.com/cairn_code",
} as const;

export const SECTIONS = [
  { id: "agent", name: "Agent" },
  { id: "control", name: "Control" },
  { id: "keep-going", name: "Sessions" },
  { id: "fire", name: "Models" },
  { id: "team", name: "Team" },
] as const;

/** who designed the page */
export const DESIGNER = { name: "Vasanthdev2004", href: "https://github.com/Vasanthdev2004" } as const;

export const FOOT = [
  { name: "Docs", href: LINKS.docs },
  { name: "Commands", href: LINKS.commands },
  { name: "Changelog", href: LINKS.changelog },
  { name: "Releases", href: LINKS.releases },
  { name: "Issues", href: LINKS.issues },
  { name: "Discord", href: LINKS.discord },
  { name: "X", href: LINKS.x },
  { name: "Licence", href: LINKS.licence },
] as const;
