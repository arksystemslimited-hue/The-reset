"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { stageDetails } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

const stageColors = ["var(--color-move)", "var(--color-grow)", "var(--color-connect)", "var(--color-discover)"];
const stageInk = ["#f7f2ea", "#fff", "#3a1f28", "#3a1f28"];

/**
 * The four stages of the 30-Day Reset. On large screens the left column pins and
 * the stage marker advances as each stage scrolls past.
 */
export default function StageJourney() {
  const root = useRef<HTMLDivElement>(null);
  const markers = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!root.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]", root.current);
      stages.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            const m = markers.current[i];
            if (!m) return;
            m.dataset.active = self.isActive ? "true" : "false";
          },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="journey" ref={root} className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">The journey</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight text-merlot">Four stages, one direction</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-charcoal-soft">
            The stages run in order through the 30 days, but they are also a rhythm you can return to whenever life
            shifts.
          </p>
          <ol className="mt-8 hidden space-y-3 lg:block">
            {stageDetails.map((s, i) => (
              <li
                key={s.name}
                ref={(el) => {
                  markers.current[i] = el;
                }}
                data-active="false"
                className="group flex items-center gap-4 text-sm font-semibold tracking-[0.2em] text-charcoal-soft/60 transition-colors duration-500 data-[active=true]:text-merlot"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full transition-all duration-500 group-data-[active=true]:h-2.5 group-data-[active=true]:w-10"
                  style={{ background: stageColors[i] }}
                />
                {s.name}
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-6">
          {stageDetails.map((s, i) => (
            <article
              key={s.name}
              data-stage
              className="rounded-[2rem] p-8 sm:p-10"
              style={{ background: stageColors[i], color: stageInk[i] }}
            >
              <p className="text-xs font-semibold tracking-[0.3em] opacity-70">STAGE 0{i + 1}</p>
              <h3 className="mt-3 font-serif text-4xl font-semibold tracking-[0.06em] sm:text-5xl">{s.name}</h3>
              <p className="mt-4 max-w-xl text-lg leading-relaxed">{s.focus}</p>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-70">Questions we ask</p>
                  <ul className="mt-3 space-y-2 font-serif text-lg">
                    {s.questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-70">What you work on</p>
                  <ul className="mt-3 space-y-2 text-[15px] opacity-90">
                    {s.practices.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className="mt-2 h-1 w-3 shrink-0 rounded-full bg-current opacity-60" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
