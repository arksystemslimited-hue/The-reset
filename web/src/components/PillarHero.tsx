"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { brand, pillars, type PillarId } from "@/lib/content";

const ease = [0.22, 1, 0.36, 1] as const;

export default function PillarHero() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<PillarId | null>(null);
  const activePillar = pillars.find((p) => p.id === active);

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-32 lg:min-h-[100svh] lg:pt-36">
      {/* soft warm wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, #e9bba7 0%, rgba(233,187,167,0) 70%)" }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-10">
        <div>
          <motion.p {...rise(0.05)} className="mb-6 text-xs font-semibold uppercase tracking-[0.28em] text-clay">
            {brand.tagline}
          </motion.p>

          <h1 className="font-serif text-[clamp(2.9rem,6.2vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.02em] text-merlot">
            {["A Space", "for Becoming."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-2">
                <motion.span
                  className="block"
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.14, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p {...rise(0.45)} className="mt-8 max-w-xl text-lg leading-relaxed text-charcoal-soft">
            A personal growth and development community. We create structured spaces to grow, discover,
            connect and move forward, on your own and together.
          </motion.p>

          <motion.div {...rise(0.6)} className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/membership"
              className="rounded-full bg-clay px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_14px_32px_-16px_rgba(201,107,75,0.9)] transition-transform duration-300 hover:-translate-y-0.5 hover:bg-clay-deep"
            >
              Join the community, free
            </Link>
            <a
              href="#grow"
              className="group inline-flex items-center gap-2 rounded-full px-3 py-3.5 text-[15px] font-semibold text-merlot"
            >
              Explore the four pillars
              <span className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden>
                ↓
              </span>
            </a>
          </motion.div>

          <motion.p {...rise(0.75)} className="mt-6 text-sm text-charcoal-soft/80">
            Registration is free. Annual membership ({brand.membershipFee}/year) is optional.
          </motion.p>
        </div>

        {/* Four pillars as arches: hover or tap to open */}
        <div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4" onMouseLeave={() => setActive(null)}>
            {pillars.map((p, i) => {
              const isActive = active === p.id;
              const dim = active !== null && !isActive;
              return (
                <motion.a
                  key={p.id}
                  href={`/${p.id}`}
                  onMouseEnter={() => setActive(p.id)}
                  onFocus={() => setActive(p.id)}
                  initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }}
                  animate={{ opacity: dim ? 0.55 : 1, y: 0, scale: isActive ? 1.02 : 1 }}
                  transition={{ duration: 0.8, delay: reduce ? 0 : 0.3 + i * 0.1, ease }}
                  className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-t-[999px] rounded-b-3xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-merlot focus-visible:ring-offset-4 focus-visible:ring-offset-ivory sm:p-7"
                  style={{ background: p.colorVar, color: p.inkOnColor }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-6 top-6 bottom-1/2 rounded-t-[999px] border opacity-30 transition-all duration-700 group-hover:inset-x-4 group-hover:top-4"
                    style={{ borderColor: p.inkOnColor }}
                  />
                  <span className="text-[11px] font-semibold tracking-[0.3em] opacity-70">0{i + 1}</span>
                  <span className="mt-1 font-serif text-2xl font-semibold tracking-[0.08em] sm:text-3xl">{p.name}</span>
                  <span className="mt-2 hidden text-sm leading-snug opacity-90 sm:block">{p.invitation}</span>
                </motion.a>
              );
            })}
          </div>
          <p className="mt-5 min-h-[3rem] text-sm leading-relaxed text-charcoal-soft" aria-live="polite">
            {activePillar ? (
              <>
                <span className="font-semibold text-merlot">{activePillar.name}.</span> {activePillar.meaning}
              </>
            ) : (
              "Four pillars hold everything we do. Hover or tap one to begin."
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
