import { useSyncExternalStore } from "react";
const q = () => matchMedia("(prefers-reduced-motion: reduce)");
export const isStill = () => q().matches;
/** true when the reader asked for less motion */
export const useStill = () => useSyncExternalStore((f) => { const m = q(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, isStill, () => false);
