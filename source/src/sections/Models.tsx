import { useEffect, useRef, useState } from "react";
import { GROUPS, KEYS, SHOWN, SOURCES } from "../data/models";
import { NAMES, STORY, reached } from "../data/story";
import { useStill } from "../parts/motion";
import { useOnTop } from "../parts/onTop";
import { place } from "../parts/Place";
import { Stage, useStory } from "../parts/stage";
const Fire = place(() => import("../places/Fire")), mouse = (e: React.PointerEvent) => e.pointerType === "mouse";

/** All sources stand there at once, in two groups: what the model reads goes to somebody, or it stays. Scrolling lights three of them, the hand lights any, and the flame takes its colour. */
export function Models() {
  const still = useStill(), section = useRef<HTMLElement>(null), [turn, setTurn] = useState(0), [picked, pick] = useOnTop<number>("fire"), [near, setNear] = useOnTop<number>("fire"), at = near ?? picked ?? SHOWN[turn], source = SOURCES[at];
  useStory("fire", (w) => setTurn(Math.max(0, reached(NAMES, w))));
  /* the words that say nothing about the chosen one are only shown where the page tells no story: story.css */
  useEffect(() => { section.current!.style.setProperty("--flame", source.flame); }, [source]);
  const all = STORY.fire.cues.names;
  return (
    <Stage id="fire" className="models" label="fire-title" section={section} style={{ "--flame": SOURCES[0].flame } as React.CSSProperties} picture={(scroll) => <Fire colour={source.flame} local={!!source.local} still={still} scroll={scroll} />}
      moment={(el) => { const n = el.closest<HTMLElement>(".goes [data-source]")?.dataset.source; if (n === undefined) return undefined; const k = SHOWN.indexOf(+n as never); return k < 0 ? [all[1], all[2]] : [NAMES[k] + .02, NAMES[k + 1] ?? all[2]]; }}>
      <div className="figure" data-figure />
      <div className="side" data-keep>
        <h2 id="fire-title" className="sweep" data-cue="head">Bring your own fire.</h2>
        <p className="lead" data-cue="lead">Cairn has no model of its own. You choose one, and you can change it in the middle of a session.</p>
        <div className="choice" data-cue="names">
          <div className="sources" role="radiogroup" aria-label="Where the model comes from" onPointerLeave={() => setNear(null)}>
            {GROUPS.map((g) => <div key={g.head} role="group" aria-label={g.head}><h3>{g.head}</h3><p className="names">{g.of.map((i) => <label key={i} onPointerEnter={(e) => mouse(e) && setNear(i)}><input type="radio" name="source" checked={i === at} onChange={() => { setNear(null); pick(i); }} /><span>{SOURCES[i].name}</span></label>)}</p></div>)}
          </div>
          <div className="goes">{SOURCES.map((s, i) => <p key={s.name} data-source={i} data-now={i === at || undefined} data-find=""><span className="of">{s.name}: </span><strong>{s.goes}</strong> <span>{s.how}</span></p>)}</div>
          <p className="keys" data-off={!source.key || undefined}>{KEYS}</p>
        </div>
      </div>
    </Stage>
  );
}
