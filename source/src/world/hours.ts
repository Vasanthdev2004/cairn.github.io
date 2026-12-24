import all from "./hours.json";
import { blend } from "./engine";
import type { Hour } from "./types";
export const HOURS = all as unknown as Record<"deep" | "moon" | "darkest" | "blue" | "violet" | "rose" | "sunrise", Hour>;
const ROW = [HOURS.deep, HOURS.moon, HOURS.darkest, HOURS.blue, HOURS.violet, HOURS.rose, HOURS.sunrise];
/** the same hour with only this much of its light left: while a place goes, its lantern is the last thing that shines */
export const dimmed = (h: Hour, left: number): Hour => { const by = (v: unknown): unknown => (typeof v === "number" ? v * left : (v as unknown[]).map(by)); return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, by(v)])) as unknown as Hour; };
/** 0 is the first screen, 1 the trail, 2 the gate, 3 the valley, 4 the fire, 5 the camp, 6 the summit. 3.5 lies between two of them */
export const hourAt = (t: number) => { const i = Math.min(ROW.length - 2, Math.max(0, Math.floor(t))); return blend(ROW[i], ROW[i + 1], Math.min(1, Math.max(0, t - i))); };
