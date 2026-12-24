import { useEffect, useRef, useState } from "react";
import { LINKS, SECTIONS } from "../data/links";
import { Mark } from "./Mark";
import { page } from "../world/scroll";
import { Slab } from "./Slab";

/** Comes when the first screen has gone, and stays. On a phone the links fold away behind one button. The nine stones of the mark are laid one after the other on the way up: they say how far you are */
export function Menu() {
  const [on, setOn] = useState(false), [open, setOpen] = useState(false), [here, setHere] = useState(""), box = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null);
  /* it comes when the words of the first screen have gone. In the story it stays: the stages leave room for it. Where words run below it (after the last stage, or on a page without a story) it makes way while somebody reads on, and comes back when he turns round */
  useEffect(() => {
    let was = false, y0 = 0, back = true, laid = -1, key = 0, from = 0; /* on a narrow window the board of the first screen passes where the menu will be: it comes when that has gone */ const first = () => { const k = innerWidth * 1e4 + innerHeight; if (k !== key) { key = k; from = innerWidth > 900 ? innerHeight * .7 : Math.max(innerHeight * .7, (document.querySelector<HTMLElement>(".hero > .set")?.offsetHeight ?? 0) - 90); } return from; }; const stones = box.current!.querySelectorAll(".home circle");
    return page.onHere((id, y) => {
      if (Math.abs(y - y0) > 2) { back = y < y0; y0 = y; } const last = page.track("install"), end = last.top + last.way, now = y > first() && ((page.story && y < end + 40) || back); if (now !== was) { was = now; setOn(now); if (!now) setOpen(false); } setHere(id);
      const n = Math.min(stones.length, Math.floor((y / Math.max(1, end)) * stones.length + .02)); if (n !== laid) { laid = n; stones.forEach((s, i) => s.toggleAttribute("data-laid", i < n)); }
    });
  }, []);
  useEffect(() => {
    if (!open) return; const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", key); return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <nav className="menu" ref={box} data-on={on || undefined} data-open={open || undefined} aria-label="Sections" inert={!on}>
      <Slab seed={11}>
        <a className="home" href="#top" aria-label="Cairn, back to the start"><Mark className="mark" /></a>
        <div className="links" id="menu-links">{SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} aria-current={here === s.id ? "true" : undefined} onClick={() => setOpen(false)}>{s.name}</a>)}<a href={LINKS.docs}>Docs</a></div>
        <button type="button" className="fold" ref={button} aria-expanded={open} aria-controls="menu-links" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <a className="start" href="#install" onClick={() => setOpen(false)}>Install</a>
      </Slab>
    </nav>
  );
}
