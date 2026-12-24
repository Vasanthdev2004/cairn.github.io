import { useEffect, useRef } from "react";
import { DESIGNER } from "../data/links";
import { useStill } from "./motion";

/** the five stones from the lowest one up: width, height, row in stones.png, how far each lies from the middle, how high it lies. All in picture pixels */
const STONES = [[23, 7, 0, 0, 0], [19, 6, 7, 1, 6], [16, 6, 13, -1, 11], [12, 5, 19, 1, 16], [9, 7, 24, 0, 20]] as const;

/** Who designed this page. Travellers leave a cairn where they have been, so here is a small one: when the end of the page is reached its stones come down one after the other, the last one begins to glow, and its light runs over the name.
    Without a script, or with less motion, it simply stands there and glows. */
export function Credit() {
  const link = useRef<HTMLAnchorElement>(null), still = useStill();
  useEffect(() => {
    const el = link.current; if (!el || still || !("IntersectionObserver" in window) || el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.cairn = "waits"; const eye = new IntersectionObserver((seen) => { if (seen.some((s) => s.isIntersecting)) { el.dataset.cairn = "comes"; eye.disconnect(); } }, { threshold: .9 });
    eye.observe(el); return () => { eye.disconnect(); delete el.dataset.cairn; };
  }, [still]);
  return (
    <a ref={link} className="credit" href={DESIGNER.href}>
      <span className="heap" aria-hidden="true">
        {STONES.map(([w, h, row, x, y], i) => <i key={row} style={{ "--w": w, "--h": h, "--row": row, "--x": x, "--y": y, "--i": i } as React.CSSProperties} />)}
        <s /><s /><s />
      </span>
      <span className="by">Site designed by <b>{DESIGNER.name}</b></span>
    </a>
  );
}
