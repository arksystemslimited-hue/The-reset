"use client";

import { useState } from "react";

/** A small, optional action the visitor can tick off. State stays on the page only. */
export default function TryThisCard({ text, className = "" }: { text: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`border-l-2 border-clay pl-6 ${className}`}>
      <p className="text-[15px] font-semibold text-clay-deep">Try this today</p>
      <p className="mt-3 font-serif text-2xl italic leading-snug text-merlot sm:text-[1.7rem]">{text}</p>
      <button
        type="button"
        onClick={() => setDone((v) => !v)}
        aria-pressed={done}
        className="mt-6 inline-flex min-h-11 items-center gap-3 text-[15px] font-semibold text-merlot"
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
            done ? "border-clay bg-clay text-white" : "border-merlot/30"
          }`}
          aria-hidden
        >
          <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 transition-transform duration-300 ${done ? "scale-100" : "scale-0"}`}>
            <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {done ? "Done. That is growth in motion." : "Mark as done"}
      </button>
    </div>
  );
}
