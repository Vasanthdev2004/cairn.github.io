import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { INSTALL, type Way } from "../data/install";
import { Slab } from "./Slab";

const mine = (): Way => (/win/i.test((navigator as { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? "") ? "windows" : "unix");
const never = () => () => {};

/** Puts the text on the clipboard. Old browsers and local files get the older way. */
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const a = document.createElement("textarea"), was = document.activeElement as HTMLElement | null; a.value = text; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch { /* the line gets selected instead */ } a.remove(); was?.focus({ preventScroll: true }); return ok;
  }
}

/** The install line for the visitor's own system, with the other ways beside it. */
export function Install({ ways, then = [], seed = 3, choose = "after", help = false }: { ways: Way[]; /** what to type after it */ then?: readonly string[]; /** says what helps when the shell does not know the command */ help?: boolean; seed?: number; /** where the choice of the system stands */ choose?: "before" | "after" }) {
  const own = useSyncExternalStore<Way>(never, mine, () => "unix"), [picked, setPicked] = useState<Way | null>(null), way = picked ?? own;
  const [said, setSaid] = useState<"" | "Copied" | "Select it">(""), line = useRef<HTMLElement>(null), t = useRef(0), group = useId();
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = async () => {
    const ok = await copyText(INSTALL[way].line); if (!ok && line.current) getSelection()?.selectAllChildren(line.current);
    setSaid(ok ? "Copied" : "Select it"); clearTimeout(t.current); t.current = window.setTimeout(() => setSaid(""), 2200);
  };
  const which = (
    <div className="os" role="radiogroup" aria-label="How to install">
      {ways.map((k) => <label key={k}><input type="radio" name={group} value={k} checked={way === k} onChange={() => { setPicked(k); setSaid(""); }} /><span>{INSTALL[k].name}</span></label>)}
    </div>
  );
  return (
    <div className="install">
      {choose === "before" && which}
      <Slab className="line" seed={seed}>
        <div className="cmds">
          {ways.map((k) => <p className="cmd" translate="no" key={k} hidden={k !== way}><span className="sign" aria-hidden="true">{INSTALL[k].sign}</span><code ref={k === way ? line : undefined}>{INSTALL[k].line.split(/(?<=\/)(?=\w)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</code></p>)}
          {then.map((t) => <p className="cmd then" key={t} translate="no"><span className="sign" aria-hidden="true">{INSTALL[way].sign}</span><code>{t}</code></p>)}
        </div>
        <button type="button" className="copy" data-done={said === "Copied" || undefined} onClick={copy} aria-label={said || "Copy the install command"}><span>{said || "Copy"}</span></button>
      </Slab>
      {choose === "after" && which}
      {help && <p className="not" hidden={!("not" in INSTALL[way])}>{INSTALL.unix.not}</p>}
      <p className="sr" role="status">{said === "Copied" ? "Install command copied" : said ? "Could not copy. The command is selected." : ""}</p>
    </div>
  );
}
