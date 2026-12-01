"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pillars, type Pillar } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

/**
 * The four pillars as stacked panels: each one pins while the next slides over it,
 * and the one underneath settles back. Anchors (#grow, #discover...) still work.
 */
export default function PillarStory() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root.current);
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        gsap.to(panel.querySelector("[data-card]"), {
          scale: 0.92,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current).forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section aria-labelledby="pillars-heading" className="relative">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-10 lg:pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">The four pillars</p>
        <h2 id="pillars-heading" className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-merlot sm:text-5xl">
          Grow, discover, connect, move. Start wherever you are.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal-soft">
          There is no single path through The Reset. Each pillar is a way in, and each one leads to the others.
        </p>
      </div>

      <div ref={root}>
        {pillars.map((p, i) => (
          <PillarPanel key={p.id} pillar={p} index={i} />
        ))}
      </div>
    </section>
  );
}

function PillarPanel({ pillar: p, index }: { pillar: Pillar; index: number }) {
  const [done, setDone] = useState(false);
  const dark = p.id === "move";

  return (
    <div id={p.id} data-panel className="scroll-mt-20 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center">
      <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-10">
        <article
          data-card
          className="relative grid origin-top gap-10 overflow-hidden rounded-[2rem] p-7 shadow-[0_40px_80px_-40px_rgba(58,31,40,0.45)] sm:p-10 lg:min-h-[72svh] lg:grid-cols-[1.15fr_1fr] lg:p-14"
          style={{ background: p.colorVar, color: p.inkOnColor }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -bottom-24 select-none font-serif text-[clamp(8rem,22vw,20rem)] font-semibold leading-none opacity-[0.08]"
          >
            {p.name}
          </span>

          <div className="relative flex flex-col justify-between gap-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.3em] opacity-70">0{index + 1} / 04</p>
              <h3 data-reveal className="mt-4 font-serif text-5xl font-semibold tracking-[0.06em] sm:text-7xl">
                {p.name}
              </h3>
              <p data-reveal className="mt-6 max-w-lg text-xl leading-relaxed sm:text-2xl">
                {p.invitation}
              </p>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed opacity-80">{p.meaning}</p>
            </div>
            <ul className="flex flex-wrap gap-3">
              {p.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                      dark ? "border-ivory/40 hover:bg-ivory hover:text-merlot" : "border-current/30 hover:bg-white/40"
                    }`}
                  >
                    {l.label} <span aria-hidden>→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-end">
            <div
              className={`w-full rounded-3xl p-6 sm:p-8 ${dark ? "bg-ivory text-charcoal" : "bg-ivory/90 text-charcoal"}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Try this today</p>
              <p className="mt-4 font-serif text-xl leading-snug text-merlot sm:text-2xl">{p.tryThis}</p>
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
          </div>
        </article>
      </div>
    </div>
  );
}
