/* The wheel and the keys move the page evenly instead of in notches. A notch only sets where the page should be; the page then glides there, a little in every picture.
   It moves the real scroll position, so the bar at the side, links, the search of the browser and the finger work as always. Whoever else moves the page wins at once.
   scroll.ts asks step() once for each picture: page, words and places all move in the same frame. */
const NOTCH = 105, FINE = 45, KEY = 120, PAGE = 150, AHEAD = 2.2;
const deep = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

/** something between the pointer and the page that can still scroll that way by itself, such as a list */
function inner(e: WheelEvent) {
  for (const n of e.composedPath()) { if (n === document.body || n === document.documentElement || !(n instanceof HTMLElement)) { if (n instanceof HTMLElement) return false; continue; }
    if (n.scrollHeight > n.clientHeight + 1 && (e.deltaY < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true; }
  return false;
}

export class Glide {
  /** true while the page is on its way */ on = false;
  private y = 0; private to = 0; private set = 0; private ms = NOTCH; private last = 0;
  /** `next`: where Space and the page keys go from here, down (1) or up (-1) */
  constructor(private allowed: () => boolean, private ask: () => void, private next: (y: number, d: number) => number) {
    addEventListener("wheel", this.wheel, { passive: false }); addEventListener("keydown", this.key);
  }
  private by(d: number, ms: number) {
    const now = window.scrollY; if (!this.on || Math.abs(now - this.set) > 1.5) { this.y = this.to = now; this.last = 0; }
    /* turning round answers at once */ if ((this.to - this.y) * d < 0) this.to = this.y;
    const far = innerHeight * AHEAD; this.to = Math.min(deep(), Math.max(0, Math.min(this.y + far, Math.max(this.y - far, this.to + d)))); this.ms = ms; this.set = now; if (Math.abs(this.to - this.y) < .5) return; this.on = true; this.ask();
  }
  private wheel = (e: WheelEvent) => {
    if (!this.allowed() || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inner(e)) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight * .85 : 1); e.preventDefault(); /* a touchpad already glides by itself */ this.by(d, Math.abs(d) >= 60 ? NOTCH : FINE);
  };
  private key = (e: KeyboardEvent) => {
    if (e.key === "Home" || e.key === "End") { /* the browser goes there by itself, and nothing may pull it back */ this.on = false; return; } if (!this.allowed() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target as HTMLElement; if (t.closest("input, textarea, select, [contenteditable], [role='listbox'], [role='radiogroup'], [role='tablist'], dialog")) return;
    const line = e.key === "ArrowDown" ? KEY : e.key === "ArrowUp" ? -KEY : 0, page = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : e.key === " " && !t.closest("button, a, summary") ? (e.shiftKey ? -1 : 1) : 0; if (!line && !page) return; e.preventDefault(); if (line) return this.by(line, NOTCH);
    /* from where the page is going to be, so that two quick presses go two moments on */ const from = this.on && (this.to - this.y) * page > 0 ? this.to : window.scrollY; this.by(this.next(from, page) - from, PAGE);
  };
  /** the position for this picture. Moves the page if it is on its way */
  step(now: number) {
    const real = window.scrollY; if (!this.on) return real; if (Math.abs(real - this.set) > 1.5) { this.on = false; return real; }
    const dt = this.last ? Math.min(60, now - this.last) : 7; this.last = now; this.y += (this.to - this.y) * (1 - Math.exp(-dt / this.ms)); if (Math.abs(this.to - this.y) < .35) { this.y = this.to; this.on = false; }
    scrollTo({ top: this.y, behavior: "instant" }); this.set = window.scrollY; return this.y;
  }
}
