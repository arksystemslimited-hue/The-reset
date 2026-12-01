"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { flagship } from "@/lib/content";
import { formatDate, getCycleState, type CycleState } from "@/lib/cycle";

const stageColors = ["var(--color-move)", "var(--color-grow)", "var(--color-connect)", "var(--color-discover)"];

export default function FlagshipCycle() {
  const reduce = useReducedMotion();
  // Computed on the client so the page can be served statically and stay current.
  const [state, setState] = useState<CycleState | null>(null);
  useEffect(() => setState(getCycleState()), []);

  const progress = state?.phase === "during" ? state.day / state.total : state?.phase === "after" ? 1 : 0;

  return (
    <section id="thirty-day-reset" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">MOVE · Quarterly flagship</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight text-merlot sm:text-5xl">{flagship.name}</h2>
          <p className="mt-5 text-xl leading-relaxed text-charcoal-soft">{flagship.line}</p>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
            A guided experience of reflection, practical learning, conversation and accountability. You leave with{" "}
            {flagship.output.charAt(0).toLowerCase() + flagship.output.slice(1)} Included once a year with annual
            membership.
          </p>
          <Link
            href="/30-day-reset"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-merlot px-6 py-3 text-sm font-semibold text-ivory transition-transform hover:-translate-y-0.5"
          >
            About the 30-Day Reset <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="rounded-[2rem] border border-ivory-line bg-white/50 p-6 sm:p-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-merlot">
              Current cycle: {formatDate(flagship.cycle.start)} to {formatDate(flagship.cycle.end)} 2026
            </p>
            <p className="text-sm text-charcoal-soft" aria-live="polite">
              {state?.phase === "during" && `Day ${state.day} of ${state.total}`}
              {state?.phase === "before" && `Starts in ${state.daysUntil} days`}
              {state?.phase === "after" && "Next cycle dates coming soon"}
            </p>
          </div>

          <div className="relative mt-8 h-1.5 rounded-full bg-ivory-line" aria-hidden>
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-clay"
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${progress * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <ol className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {flagship.stages.map((s, i) => {
              const current = state?.phase === "during" && state.stageIndex === i;
              const past =
                (state?.phase === "during" && i < state.stageIndex) || state?.phase === "after";
              return (
                <li
                  key={s.name}
                  className={`rounded-2xl border p-4 transition-all duration-500 ${
                    current ? "border-merlot bg-ivory shadow-lg" : "border-ivory-line"
                  } ${past ? "opacity-60" : ""}`}
                >
                  <span className="block h-1.5 w-8 rounded-full" style={{ background: stageColors[i] }} aria-hidden />
                  <p className="mt-3 text-xs font-semibold tracking-[0.2em] text-merlot">{s.name}</p>
                  <p className="mt-1 text-sm leading-snug text-charcoal-soft">{s.question}</p>
                  {current && <p className="mt-2 text-xs font-semibold text-clay">This week</p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
