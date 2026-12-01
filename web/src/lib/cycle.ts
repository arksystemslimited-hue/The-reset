import { flagship } from "./content";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Nairobi calendar date (UTC+3, no DST) as a UTC-midnight timestamp. */
function nairobiDay(now: Date): number {
  const shifted = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}

export type CycleState =
  | { phase: "before"; daysUntil: number }
  | { phase: "during"; day: number; total: number; stageIndex: number }
  | { phase: "after" };

/**
 * Where the current cohort is in the 30-Day Reset.
 * Stage boundaries follow a week-by-week rhythm (see flagship.stages[].days);
 * confirm against the facilitator schedule before launch.
 */
export function getCycleState(now: Date = new Date()): CycleState {
  const start = Date.parse(flagship.cycle.start + "T00:00:00Z");
  const end = Date.parse(flagship.cycle.end + "T00:00:00Z");
  const today = nairobiDay(now);
  const total = Math.round((end - start) / DAY_MS) + 1;

  if (today < start) return { phase: "before", daysUntil: Math.round((start - today) / DAY_MS) };
  if (today > end) return { phase: "after" };

  const day = Math.round((today - start) / DAY_MS) + 1;
  const stageIndex = flagship.stages.findIndex((s) => day >= s.days[0] && day <= s.days[1]);
  return { phase: "during", day, total, stageIndex: Math.max(0, stageIndex) };
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
}
