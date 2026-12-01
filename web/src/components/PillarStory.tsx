"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import TryThisCard from "./TryThisCard";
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
              <li>
                <Link
                  href={`/${p.id}`}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${
                    dark ? "bg-ivory text-merlot" : "bg-merlot-deep text-ivory"
                  }`}
                >
                  Explore {p.name.charAt(0) + p.name.slice(1).toLowerCase()} <span aria-hidden>→</span>
                </Link>
              </li>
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
            <TryThisCard text={p.tryThis} className="w-full" />
          </div>
        </article>
      </div>
    </div>
  );
}
