import { useEffect, useRef, useState } from "react";
import { STORY, reached } from "../data/story";
import { WAYS, type WayId } from "../data/ways";
import { useStill } from "../parts/motion";
import { useOnTop } from "../parts/onTop";
import { place } from "../parts/Place";
import { Stage, useStory } from "../parts/stage";
const Valley = place(() => import("../places/Valley"));
const FROM = STORY["keep-going"].cues.ways;

/** Long work, seen from far above. Each command lights its own way, and it stays lit. */
export function KeepGoing() {
  const still = useStill(), section = useRef<HTMLElement>(null), [way, setWay] = useState<WayId>("continue"), [picked, pick] = useOnTop<WayId>("keep-going"), now = useRef(0), over = useRef<WayId | null>(null); over.current = picked;
  const show = (id: WayId) => section.current?.querySelectorAll<HTMLElement>("[data-way]").forEach((el) => { const on = el.dataset.way === id; el.toggleAttribute("data-now", on); el.setAttribute("aria-pressed", String(on)); });
  useStory("keep-going", (w) => { const n = Math.max(0, reached(FROM, w)); if (n !== now.current) { now.current = n; if (!over.current) show(WAYS[n].id); } });
  useEffect(() => show(picked ?? WAYS[now.current].id), [picked]);
  const choose = (id: WayId) => { pick(id); setWay(id); };
  return (
    <Stage id="keep-going" className="keepgoing" label="keep-title" section={section} picture={(scroll) => <Valley way={way} onWay={choose} still={still} scroll={scroll} />}>
      <div className="head" data-keep>
        <h2 id="keep-title" className="sweep" data-cue="head">Stop anywhere. The path stays.</h2>
        <p data-cue="lead">Close the terminal tonight and go on tomorrow, or let the job split up, repeat, or wait.</p>
      </div>
      <div className="figure" data-figure />
      <ul className="ways" data-keep data-cue="all">
        {WAYS.map((w, n) => <li key={w.id} data-cue={`ways.${n}`}><button type="button" data-way={w.id} onClick={() => choose(w.id)}><b>{w.verb}</b><code>{w.line}</code><span>{w.says}</span></button></li>)}
      </ul>
    </Stage>
  );
}
