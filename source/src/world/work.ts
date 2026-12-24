/* Heavy work in thin slices: a few milliseconds after each picture, so that the page never stops under the hand. */
type Job = { run: Iterator<unknown>; done: () => void };
const jobs: Job[] = []; let busy = false, moved = 0; /* thicker slices while nobody scrolls */ const SLICE = () => (performance.now() - moved < 250 ? 4 : 11);
if (typeof window !== "undefined") addEventListener("scroll", () => (moved = performance.now()), { passive: true });
/* a hand that moves the lantern, a finger, a key: the page has to answer it at once */
let used = 0; if (typeof window !== "undefined") for (const e of ["pointermove", "pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(e, () => (used = performance.now()), { passive: true, capture: true });
const soon = () => requestAnimationFrame(() => setTimeout(go, 0));
function go() {
  const end = performance.now() + SLICE(); while (jobs.length && performance.now() < end) { const j = jobs[0]; let over = true; try { over = !!j.run.next().done; } catch (e) { console.warn("Without this piece:", e); } if (over) { jobs.shift(); j.done(); } }
  if (jobs.length) soon(); else busy = false;
}
/** does the work of a generator, a slice at a time. Resolves when it is done */
export const inSlices = (work: () => Iterator<unknown>, first = false) => new Promise<void>((done) => { const j = { run: work(), done }; if (first) jobs.unshift(j); else jobs.push(j); if (!busy) { busy = true; soon(); } });
/** somebody who has not scrolled for so many milliseconds is reading. Less is only a pause between two turns of the wheel */ const CALM = 480;
/** resolves when nobody has scrolled for a moment, or at once when `now` says that there is no time left. For work that stops the whole page for a tenth of a second, such as the first picture of a new place */
export const quiet = (now: () => boolean) => new Promise<void>((done) => { const ask = () => (performance.now() - moved > CALM || now() ? done() : void setTimeout(ask, 50)); ask(); });
/** resolves when nothing moves on the page at all: neither the page nor the hand. It has no hurry, and a page nobody looks at does not work */
export const idle = (stop: () => boolean) => new Promise<void>((done) => { const ask = () => (stop() || (!document.hidden && performance.now() - Math.max(moved, used) > CALM) ? done() : void setTimeout(ask, 120)); ask(); });
