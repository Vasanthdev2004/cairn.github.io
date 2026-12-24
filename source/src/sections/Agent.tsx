import { useEffect, useRef, useState } from "react";
import { JOB, type Line } from "../data/job";
import { LEAVE, LINES, STOPS, STORY, WRITE, clamp, reached } from "../data/story";
import { Mark } from "../parts/Mark";
import { useStill } from "../parts/motion";
import { place } from "../parts/Place";
import { Slab } from "../parts/Slab";
import { Stage, useStory } from "../parts/stage";
import { shineAgain, useLight } from "../world/light";
import { page } from "../world/scroll";
const Trail = place(() => import("../places/Trail"));
const LAST = JOB.length - 1;

/** words that are written one after the other */
const W = ({ t }: { t: string }) => t.split(/(?<=\s)(?=\S)/).map((w, i) => <span className="w" key={i}>{w}</span>);
function Row({ line }: { line: Line }) {
  switch (line.kind) {
    case "you": return <p className="row you"><span className="w" aria-hidden="true">&gt; </span><W t={line.text} />{line.chip && <span className="chip w">{line.chip}</span>}</p>;
    case "say": return <p className="row says"><W t={line.text} /></p>;
    case "tool": return <p className="row tool"><b className="w">{line.tool}</b> <W t={line.on} />{line.count && <em className="w">{line.count}</em>}</p>;
    case "step": return <p className="row plan"><i className="w">{line.n}</i><span><W t={line.text} /></span></p>;
    case "code": return <p className="row code" data-mark={line.mark}><i className="w" aria-hidden={!line.mark}>{line.at ?? (line.mark === "add" ? "+" : line.mark === "cut" ? "-" : "")}</i><code><W t={line.text} /></code></p>;
    case "test": return <p className="row test" data-ok={line.ok} data-spare={line.spare}><i className="w">{line.ok ? "pass" : "fail"}</i><span><W t={line.text} /></span></p>;
    case "hint": return <p className="row hinted"><span className="w" aria-hidden="true">&gt; </span><W t={line.text} /> <kbd className="w">{line.key}</kbd></p>;
    case "end": return <p className="row verb"><Mark className="tiny w" /><b className="w">{line.verb}</b><span className="w">Worked for {line.took}</span></p>;
  }
}

/** a stop, from the moment at which everything of it is written until he sets off for the next one */
const over = (n: number) => (n < LAST ? LEAVE[n] : STORY.agent.cues.sheet[2]), written = (n: number) => Math.min(STOPS[n] + LINES[n][LINES[n].length - 1] + WRITE + .02, over(n));

/** the same job once more, whole, as it stands in a terminal: what the tools print, and nothing that Cairn does not have */
const SESSION = JOB.flatMap((s) => s.lines.filter((l) => l.kind !== "code")).map((l) => (l.kind === "you" ? { ...l, chip: undefined } : l));
function Terminal() {
  return (
    <Slab className="term" seed={29} data-cue="term" aria-hidden="true">
      <div className="top"><p><span>$ </span>cairn</p><small>Sample session</small></div>
      <div className="lines">{SESSION.map((l, k) => <Row key={k} line={l} />)}</div>
    </Slab>
  );
}

/** writes the transcript with the scroll, forwards and backwards. Sizes are read when the window changes, never while it scrolls */
function writer(sheet: HTMLElement) {
  const steps = [...sheet.querySelectorAll<HTMLElement>(".step")].map((step, n) => {
    const rows = [...step.querySelectorAll<HTMLElement>(".row")], words: { el: Element; at: number }[] = [], view = step.querySelector<HTMLElement>(".lines")!, roll = step.querySelector<HTMLElement>(".roll")!;
    rows.forEach((r, k) => { const from = STOPS[n] + LINES[n][k], next = LINES[n][k + 1], time = Math.min(WRITE, next === undefined ? WRITE : next - LINES[n][k]), all = [...r.querySelectorAll(".w")]; all.forEach((el, i) => words.push({ el, at: from + (i / all.length) * time })); });
    return { step, rows, words, view, roll, done: 0, line: -1, shift: [] as number[], moved: 0 };
  });
  const measure = () => { for (const s of steps) { const high = s.view.clientHeight; s.shift = s.rows.map((r) => Math.max(0, r.offsetTop + r.offsetHeight - high)); s.line = -2; } };
  measure();
  return { measure, write(w: number, now: number) {
    steps.forEach((s, n) => {
      if (n !== now && s.done === (n < now ? s.words.length : 0)) return; let k = s.done; const N = s.words.length;
      while (k < N && w >= s.words[k].at) { s.words[k].el.classList.add("on"); k++; } while (k > 0 && w < s.words[k - 1].at) { k--; s.words[k].el.classList.remove("on"); }
      /* the last words still glow */ if (k !== s.done) { for (let i = Math.max(0, Math.min(k, s.done) - 4); i < Math.min(N, Math.max(k, s.done) + 1); i++) s.words[i].el.classList.toggle("hot", i >= k - 3 && i < k && k < N); s.done = k; }
      const line = reached(LINES[n], w - STOPS[n]); if (line !== s.line) { s.line = line; s.rows.forEach((r, i) => r.toggleAttribute("data-on", i <= line)); const to = Math.round(s.shift[Math.max(0, line)] ?? 0); if (to !== s.moved) { s.moved = to; s.roll.style.transform = to ? `translateY(${-to}px)` : ""; } }
    });
  } };
}

/** One whole job, stop by stop. Scrolling walks it. */
export function Agent() {
  const still = useStill(), section = useRef<HTMLElement>(null), sheet = useRef<HTMLDivElement>(null), stops = useRef<HTMLOListElement>(null), pen = useRef<ReturnType<typeof writer> | null>(null), was = useRef(-1), tell = useRef<(w: number) => void>(() => {});
  const [stop, setStop] = useState(LAST); useLight(section, still, { lantern: true });
  useEffect(() => {
    let gone = false; const fresh = () => { if (gone || !sheet.current || !page.story) return; pen.current ??= writer(sheet.current); pen.current.measure(); was.current = -1; tell.current(page.track("agent").get() * STORY.agent.long); };
    fresh(); document.fonts.ready.then(fresh); addEventListener("resize", fresh); const off = page.onMode(fresh); return () => { gone = true; removeEventListener("resize", fresh); off(); pen.current = null; };
  }, []);
  const write = (w: number) => {
    const now = Math.max(0, reached(STOPS, w)), box = sheet.current!, bars = stops.current!;
    if (now !== was.current) {
      was.current = now; box.querySelectorAll<HTMLElement>("[data-n]").forEach((el) => { const n = +el.dataset.n!; el.toggleAttribute("data-now", n === now); el.toggleAttribute("data-past", n < now); });
      bars.querySelectorAll("button").forEach((b, n) => { b.toggleAttribute("data-past", n < now); if (n === now) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); if (section.current) shineAgain(section.current);
    }
    const end = now < LAST ? STOPS[now + 1] : written(LAST), t = Math.round(clamp((w - STOPS[now]) / (end - STOPS[now])) * 40) / 40; bars.style.setProperty("--walked", String(t)); pen.current?.write(w, now);
  };
  tell.current = write; useStory("agent", write);
  const go = (n: number) => { const to = Math.max(0, Math.min(LAST, n)); setStop(to); page.go("agent", written(to)); return to; };
  const keys = (e: React.KeyboardEvent) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = [...stops.current!.querySelectorAll("button")], at = all.indexOf(e.target as HTMLButtonElement); if (!d || at < 0 || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); all[go(at + d)].focus({ preventScroll: true }); };
  return (
    <Stage id="agent" className="agent" label="agent-title" section={section} picture={(scroll) => <Trail stop={stop} onStop={go} still={still} scroll={scroll} />}
      moment={(el) => { const n = el.closest<HTMLElement>(".step")?.dataset.n; return n === undefined ? undefined : [written(+n), over(+n)]; }}>
      <div className="head" data-keep>
        <h2 id="agent-title" className="sweep" data-cue="head">From first read to verified change.</h2>
        <p data-cue="lead">Cairn does the whole job in your terminal: it reads, plans, edits, runs your tests, and works on what they find.</p>
      </div>
      <div className="figure" data-figure />
      <div className="sheet" ref={sheet} data-cue="sheet" data-keep>
        <ol className="steps">
          {JOB.map((s, n) => (
            <li key={s.name} className="step" data-n={n} data-find="" style={{ "--n": n } as React.CSSProperties}>
              <Slab seed={21 + n} stone={n === LAST ? "warm" : "slate"} className="job">
                <h3>{s.title}</h3><p className="note">{s.note}</p>
                <div className="lines"><div className="roll">{s.lines.map((l, k) => <Row key={k} line={l} />)}</div></div>
              </Slab>
            </li>
          ))}
        </ol>
        {/* what is done lies under it, stone on stone */}
        <div className="pile" aria-hidden="true">{JOB.slice(0, LAST).map((s, n) => <Slab key={s.name} className="laid" data-n={n} stone="clay" seed={60 + n} onClick={() => go(n)}><b>{s.past.tool}</b><span>{s.past.on}</span><small>{s.name}</small></Slab>)}</div>
      </div>
      <div className="course" data-cue="sheet" data-keep>
        <ol className="stops" aria-label="Stops of the job" ref={stops} onKeyDown={keys}>
          {JOB.map((s, n) => <li key={s.name}><button type="button" id={`stop-${n}`} onClick={() => go(n)}><i aria-hidden="true" /><span>{s.name}</span></button></li>)}
        </ol>
        <small>Sample job</small>
      </div>
      <Terminal />
    </Stage>
  );
}
