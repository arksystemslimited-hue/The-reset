"use client";

import { useEffect, useState } from "react";
import { flagship, sentence } from "@/lib/content";
import { formatDate, getCycleState, type CycleState } from "@/lib/cycle";

/** Stage colours as they read on the dark merlot band. */
export const stageInk = ["var(--color-ochre)", "var(--color-clay)", "var(--color-peach)", "var(--color-ivory)"];

const R_DAYS = 150;
const R_ARC = 176;

function pt(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)] as const;
}

function arc(r: number, from: number, to: number) {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${x1} ${y1} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

/**
 * The 30 days of the current cycle as a ring, one mark per day, with the four
 * stages around the outside. Worked out on the client so it stays current on a
 * statically served page.
 */
export default function CycleRing() {
  const [state, setState] = useState<CycleState | null>(null);
  useEffect(() => setState(getCycleState()), []);

  const total = 30;
  const step = 360 / total;
  const today = state?.phase === "during" ? state.day : state?.phase === "after" ? total + 1 : 0;

  let headline = "";
  let sub = "";
  if (state?.phase === "during") {
    headline = `Day ${state.day}`;
    sub = `of ${state.total}, ${sentence(flagship.stages[state.stageIndex].name)} week`;
  } else if (state?.phase === "before") {
    headline = `${state.daysUntil} days`;
    sub = `until the cycle begins on ${formatDate(flagship.cycle.start)}`;
  } else if (state?.phase === "after") {
    headline = "Next cycle";
    sub = "dates are announced soon";
  }

  return (
    <figure className="relative mx-auto aspect-square w-full max-w-[28rem]">
      <svg viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
        {flagship.stages.map((s, i) => {
          const from = (s.days[0] - 1) * step + 1.5;
          const to = s.days[1] * step - 1.5;
          return (
            <path key={s.name} d={arc(R_ARC, from, to)} fill="none" stroke={stageInk[i]} strokeWidth={5} strokeLinecap="round" />
          );
        })}
        {Array.from({ length: total }, (_, i) => {
          const day = i + 1;
          const [x, y] = pt(R_DAYS, i * step + step / 2);
          const past = day < today;
          const now = day === today;
          return (
            <circle
              key={day}
              cx={x}
              cy={y}
              r={now ? 9 : 4.5}
              fill={now ? "var(--color-clay)" : past ? "var(--color-ivory)" : "none"}
              fillOpacity={past ? 0.55 : 1}
              stroke="var(--color-ivory)"
              strokeOpacity={past || now ? 0 : 0.45}
              strokeWidth={1.2}
            />
          );
        })}
      </svg>
      <figcaption className="absolute inset-0 flex flex-col items-center justify-center px-[22%] text-center" aria-live="polite">
        <span className="font-serif text-4xl text-ivory sm:text-5xl">{headline}</span>
        <span className="mt-2 text-sm leading-snug text-ivory/70">{sub}</span>
      </figcaption>
    </figure>
  );
}

/** Stage key for the ring: name, days and the question each stage asks. */
export function StageKey() {
  return (
    <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {flagship.stages.map((s, i) => (
        <li key={s.name} className="flex gap-4">
          <span className="mt-2 h-3 w-3 shrink-0 rounded-full" style={{ background: stageInk[i] }} aria-hidden />
          <div>
            <p className="font-serif text-xl text-ivory">
              {sentence(s.name)}{" "}
              <span className="font-sans text-sm text-ivory/55">
                days {s.days[0]} to {s.days[1]}
              </span>
            </p>
            <p className="mt-1 text-[15px] text-ivory/75">{s.question}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
