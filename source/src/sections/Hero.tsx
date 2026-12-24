import { useEffect, useRef, useState } from "react";
import { LINKS, SECTIONS } from "../data/links";
import { ORIGIN, VOW } from "../data/origin";
import { Install } from "../parts/Install";
import { Mark } from "../parts/Mark";
import { useStill } from "../parts/motion";
import { Stage } from "../parts/stage";
import Lantern from "../places/Lantern";
import type { Lantern as World } from "../places/Lantern/world";
import { useLight } from "../world/light";
import { Session } from "./Session";
import { GithubLogoIcon } from "@phosphor-icons/react/dist/ssr/GithubLogo";

/** on a phone the hint stands beside his lamp: nobody needs it for longer than this */
const HINT = 6000;

/** The words lie on the picture and leave with the page, while the picture stands still and climbs. Then the empty night has room for the oldest protocol. */
export function Hero({ onBuilt }: { onBuilt: (n: number) => void }) {
  const hero = useRef<HTMLElement>(null), ring = useRef<HTMLElement>(null), world = useRef<World | null>(null), still = useStill(), [moved, setMoved] = useState(false), [flat, setFlat] = useState(false); useLight(hero, still, { lantern: true, own: true });
  /* the hint has done its work when the light was moved for a moment, when he got a job, and on a phone after a few seconds */
  useEffect(() => {
    if (moved) return; const el = hero.current!, soon = matchMedia("(hover: none)").matches ? window.setTimeout(() => setMoved(true), HINT) : 0; let told = 0; const move = () => { if (world.current?.held && !told) told = window.setTimeout(() => setMoved(true), 900); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerdown", move); return () => { clearTimeout(told); clearTimeout(soon); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); };
  }, [moved]);
  /* a graphics chip that cannot draw the place leaves its still picture: then nothing here can be moved, and nothing says so. The frame of the keyboard stands where the lantern is */
  useEffect(() => {
    const el = hero.current!, fell = () => setFlat(true), at = (e: Event) => { const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail; ring.current!.style.transform = `translate(${x}px, ${y}px)`; };
    el.addEventListener("flat", fell); el.addEventListener("lamp", at); return () => { el.removeEventListener("flat", fell); el.removeEventListener("lamp", at); };
  }, []);
  const keys = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const s = e.shiftKey ? 24 : 9, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (d) { e.preventDefault(); world.current?.nudge(d[0], d[1]); } else if (e.key === "Escape" && world.current?.held) { e.preventDefault(); world.current.hold(null); }
  };
  return (
    <Stage id="top" className={`hero${flat ? " flat" : ""}`} section={hero} picture={(scroll) => <Lantern still={still} scroll={scroll} onWorld={(w) => { world.current = w; }} />}
      first={<div className="set" data-sheet>
        <header className="bar" data-keep>
          <a className="name" data-quiet href="#top" aria-label="Cairn, home"><Mark className="mark" />Cairn</a>
          <nav aria-label="Main" data-quiet>{SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.name}</a>)}</nav>
          <div className="out" data-quiet><a href={LINKS.docs}>Docs</a><a className="git" href={LINKS.repo}><GithubLogoIcon size={20} weight="fill" aria-hidden="true" />GitHub</a></div>
        </header>
        <h1 data-keep><span>You hold the light.</span> <span>It stacks the stones.</span></h1>
        <div className="words" data-keep>
          <p className="lead">Cairn is a coding agent for your terminal. It reads, edits, and checks the result with your own tools.</p>
          <Install ways={["unix", "windows"]} />
        </div>
        <div className="zone" data-figure>
          {!flat && <div className="reach" tabIndex={0} role="group" aria-roledescription="lantern" aria-label="A pixel robot with a lantern on a mountain path at night. Use the arrow keys to move the light. Escape gives it back." onKeyDown={keys}><span>Arrow keys move the light</span></div>}
          <p className="hint" data-gone={moved || undefined}><span className="by-mouse">The light follows your mouse</span><span className="by-touch">Drag to move the light</span></p>
        </div>
        <div className="work" data-keep><Session world={world} still={still} onBuilt={onBuilt} onBegin={() => setMoved(true)} /></div>
        <i className="ring" ref={ring} aria-hidden="true" />
      </div>}>
      <div className="origin">
        <p data-cue="origin">{ORIGIN}</p>
        <p className="vow" data-cue="vows">{VOW.map((v, i) => <span key={v} data-cue={`vow.${i}`}>{v} </span>)}</p>
      </div>
    </Stage>
  );
}
