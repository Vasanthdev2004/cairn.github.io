/* One light for each section, and the slabs of the section take their light from it. */
import { useEffect, type RefObject } from "react";
import type { Light, Slate } from "./slate";

const slabs = new Map<HTMLElement, Slate>();
export const AMBER = [1, .56, .2] as const;
export const mix = (hex: string): readonly [number, number, number] => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 1.6); return [c[0], c[1], c[2]]; };

export function register(el: HTMLElement, slate: Slate) { slabs.set(el, slate); return () => void slabs.delete(el); }
/** panels are enlarged on very large windows, but their stone stays on the grid of the pictures */
export const zoomOf = (el: HTMLElement) => (el as { currentCSSZoom?: number }).currentCSSZoom ?? 1;
/** x and y in css pixels of the window */
export function shine(section: HTMLElement, x: number, y: number, power = 1, colour: Light["colour"] = AMBER) {
  /* a stone nobody sees is not lit. When it comes, shineAgain() does it */
  last.set(section, [x, y, power, colour]); for (const [el, slate] of slabs) if (section.contains(el) && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)) { const b = el.getBoundingClientRect(); if (b.bottom > -200 && b.top < innerHeight + 200) { const z = zoomOf(el); slate.draw({ x: (x - b.left) / z, y: (y - b.top) / z, power, colour }); } }
}

const last = new Map<HTMLElement, [number, number, number, Light["colour"]]>();
/** after a slab has come into view: the same light once more, on what is there now */
export function shineAgain(section: HTMLElement) { const l = last.get(section); if (l) shine(section, ...l); }

/** One light for a section. `lantern`: it is the lantern of the picture, wherever that is ("lamp", told by world/Living.tsx). Otherwise it rests at the figure. The hand of the visitor takes the glow along over the stones, in both cases; the lantern itself stays with the robot */
export function useLight(ref: RefObject<HTMLElement | null>, still = false, { lantern = false, /** the hand carries the lantern itself here */ own = false, colour = AMBER as Light["colour"] } = {}) {
  useEffect(() => {
    const el = ref.current!, stage = el.querySelector<HTMLElement>(".stage") ?? el; let lamp: { x: number; y: number } | null = null, hand: { x: number; y: number } | null = null, raf = 0, soft = false;
    const rest = () => { if (lamp) return lamp; const f = el.querySelector("[data-figure]")?.getBoundingClientRect(), s = stage.getBoundingClientRect(); return f ? { x: f.left + f.width / 2 - s.left, y: f.top + f.height * .55 - s.top } : { x: s.width / 2, y: 0 }; };
    let now = rest(); const show = () => { const s = stage.getBoundingClientRect(); shine(el, s.left + now.x, s.top + now.y, 1, colour); };
    const go = () => { raf = 0; const to = hand ?? rest(), dx = to.x - now.x, dy = to.y - now.y; if (Math.abs(dx) + Math.abs(dy) < 1.5 || still || (lamp && !hand && !soft)) { now = to; soft = false; } else { now = { x: now.x + dx * .22, y: now.y + dy * .22 }; raf = requestAnimationFrame(go); } show(); };
    const wake = () => { if (!raf) raf = requestAnimationFrame(go); }, told = (e: Event) => { lamp = (e as CustomEvent<{ x: number; y: number }>).detail; wake(); };
    const move = (e: PointerEvent) => { const s = stage.getBoundingClientRect(); if (e.pointerType !== "mouse") return; hand = { x: e.clientX - s.left, y: e.clientY - s.top }; soft = true; wake(); }, leave = () => { hand = null; wake(); };
    if (lantern) el.addEventListener("lamp", told); if (!own) { el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerleave", leave); } el.addEventListener("slab", wake);
    const ro = new ResizeObserver(() => { if (!hand) now = rest(); wake(); }); ro.observe(stage);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) wake(); }, { rootMargin: "200px 0px" }); io.observe(stage);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener("lamp", told); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("slab", wake); };
  }, [ref, colour, still, lantern, own]);
}
