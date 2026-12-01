"use client";

import { useState } from "react";

/** A small, optional action the visitor can tick off. State stays on the page only. */
export default function TryThisCard({ text, className = "" }: { text: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`rounded-3xl bg-ivory/90 p-6 text-charcoal sm:p-8 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Try this today</p>
      <p className="mt-4 font-serif text-xl leading-snug text-merlot sm:text-2xl">{text}</p>
      <button
        type="button"
        onClick={() => setDone((v) => !v)}
        aria-pressed={done}
        className="mt-6 inline-flex items-center gap-3 text-sm font-semibold text-merlot"
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-500 ${
            done ? "border-clay bg-clay text-white" : "border-merlot/30"
          }`}
          aria-hidden
        >
          <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 transition-all duration-500 ${done ? "scale-100" : "scale-0"}`}>
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {done ? "Done. That is growth in motion." : "Mark as done"}
      </button>
    </div>
  );
}
