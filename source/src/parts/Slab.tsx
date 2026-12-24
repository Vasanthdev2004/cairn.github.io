import { useEffect, useRef, type ButtonHTMLAttributes, type ElementType, type HTMLAttributes, type Ref } from "react";
import { AMBER, register, zoomOf } from "../world/light";
import { Slate, type Stone } from "../world/slate";
import { inSlices } from "../world/work";

type Props = { as?: ElementType; seed?: number; stone?: Stone; inner?: Ref<HTMLElement> } & HTMLAttributes<HTMLElement> & Pick<ButtonHTMLAttributes<HTMLButtonElement>, "type">;

/** A piece of slate with words on it. Without a canvas it is a plain dark slab, and the words are the same. The stone is cut when it comes near, a slice at a time. */
export function Slab({ as: Tag = "div", seed = 1, stone = "slate", className = "", inner, children, ...rest }: Props) {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!, slate = new Slate(canvas.current!, seed, stone); let near = false, gone = false, asked = false, off = () => {};
    const fit = () => {
      if (!near || asked || el.closest("[hidden]")) return; const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; asked = true;
      inSlices(() => slate.size(w, h, (parseFloat(getComputedStyle(el).getPropertyValue("--px")) || 3) / zoomOf(el)), !!el.closest("#top, .menu")).then(() => {
        asked = false; if (gone) return; if (el.offsetWidth !== w || el.offsetHeight !== h) { fit(); return; }
        slate.draw({ x: w * 1.3, y: -40, power: .5, colour: AMBER }); if (el.dataset.slate === undefined) { off = register(el, slate); el.dataset.slate = ""; } el.dispatchEvent(new CustomEvent("slab", { bubbles: true }));
      });
    };
    const ro = new ResizeObserver(fit), io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !near) { near = true; fit(); } }, { rootMargin: "150% 0px" }); ro.observe(el); io.observe(el);
    return () => { gone = true; off(); ro.disconnect(); io.disconnect(); delete el.dataset.slate; };
  }, [seed, stone]);
  const hold = (n: HTMLElement | null) => { box.current = n; if (typeof inner === "function") inner(n); else if (inner) inner.current = n; };
  return <Tag className={`slab ${className}`} data-stone={stone} ref={hold} {...rest}><canvas ref={canvas} aria-hidden="true" />{children}</Tag>;
}
