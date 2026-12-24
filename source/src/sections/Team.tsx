import { useEffect, useRef, useState } from "react";
import { LINKS } from "../data/links";
import { CAMP, STORY, reached } from "../data/story";
import { PROMISE, TEAM } from "../data/team";
import { useStill } from "../parts/motion";
import { place } from "../parts/Place";
import { Stage, useStory } from "../parts/stage";
const Camp = place(() => import("../places/Camp")), FROM = STORY.team.cues.people;

export function Team() {
  const still = useStill(), [who, setWho] = useState<number | null>(null), section = useRef<HTMLElement>(null), now = useRef(-2), over = useRef<number | null>(null); over.current = who;
  const show = (n: number) => section.current?.querySelectorAll(".people li").forEach((el, i) => el.toggleAttribute("data-on", i === n));
  useStory("team", (w) => { const n = w > CAMP.all ? -1 : reached(FROM, w); if (n !== now.current) { now.current = n; if (over.current === null) show(n); } });
  useEffect(() => show(who ?? Math.max(-1, now.current)), [who]);
  return (
    <Stage id="team" className="team" label="team-title" section={section} picture={(scroll) => <Camp who={who} onWho={setWho} still={still} scroll={scroll} />}
      dark={<blockquote className="promise" data-cue="quote">{PROMISE.map((s, i) => <span key={s} data-cue={`promise.${i}`}>{s} </span>)}</blockquote>}>
      <div className="head" data-keep><h2 id="team-title" className="sweep" data-cue="head">Four people and one agent.</h2></div>
      <div className="figure" data-figure />
      <div className="crew" data-keep data-cue="all">
        <ul className="people">
          {TEAM.map((p, i) => (
            <li key={p.name} data-cue={`people.${i}`} onPointerEnter={() => setWho(i)} onPointerLeave={() => setWho(null)} onFocus={() => setWho(i)} onBlur={() => setWho(null)}>
              <h3>{p.name}</h3><p className="does">{p.job}.{p.about && ` ${p.about}`}</p><p className="where">{p.links.map((l) => <a key={l.name} href={l.href} aria-label={`${p.name} on ${l.name}`}>{l.name}</a>)}</p>
            </li>
          ))}
        </ul>
        <p className="join" data-cue="join">Cairn Software is a small independent studio. Questions, ideas, broken things: <a href={LINKS.discord}>talk to them on Discord</a>.</p>
      </div>
    </Stage>
  );
}
