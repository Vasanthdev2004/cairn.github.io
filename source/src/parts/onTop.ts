import { useEffect, useRef, useState } from "react";
import type { Id } from "../data/story";
import { page } from "../world/scroll";

/** A click plays on top of the story. The next scrolling takes over again. */
export function useOnTop<T>(id: Id): [T | null, (v: T | null) => void] {
  const [on, setOn] = useState<T | null>(null), at = useRef<number | null>(null);
  useEffect(() => page.track(id).on((p) => { if (at.current !== null && page.story && Math.abs(p - at.current) > .008) { at.current = null; setOn(null); } }), [id]);
  return [on, (v) => { at.current = v === null ? null : page.track(id).get(); setOn(v); }];
}
