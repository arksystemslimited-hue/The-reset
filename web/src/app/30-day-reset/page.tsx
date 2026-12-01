import type { Metadata } from "next";
import Link from "next/link";
import FlagshipCycle from "@/components/FlagshipCycle";
import StageJourney from "@/components/StageJourney";
import Reveal from "@/components/Reveal";
import { flagship, flagshipOutputs } from "@/lib/content";

export const metadata: Metadata = {
  title: "The 30-Day Reset",
  description: "30 days. Four stages. A more intentional way forward. The Reset's quarterly flagship programme.",
};

export default function ThirtyDayResetPage() {
  return (
    <main>
      <section className="bg-merlot-deep pt-32 pb-20 text-ivory sm:pt-40 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-peach">MOVE · Quarterly flagship</p>
          <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[1.02] sm:text-7xl">{flagship.name}</h1>
          <p className="mt-6 max-w-2xl text-2xl leading-relaxed text-ivory/85">{flagship.line}</p>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/70">
            A guided personal-development experience combining reflection, practical learning, conversations,
            exercises, community and accountability. It is not a promise to fix everything in 30 days. It is a
            structured chance to notice, adjust, and leave with a plan for what comes next.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/membership" className="rounded-full bg-clay px-7 py-3.5 text-[15px] font-semibold text-white hover:bg-clay-deep">
              Join and take part
            </Link>
            <a href="#journey" className="rounded-full border border-ivory/30 px-7 py-3.5 text-[15px] font-semibold hover:bg-ivory/10">
              See the four stages
            </a>
          </div>
        </div>
      </section>

      <FlagshipCycle />
      <StageJourney />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">What you leave with</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-merlot">A 90-day plan you can actually keep</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-charcoal-soft">
              Each week balances learning with application, without piling on tasks. Facilitators share general
              education, not professional financial, medical, psychological or legal advice, and will point you to a
              qualified professional when that is what you need.
            </p>
          </div>
          <ul className="grid gap-3">
            {flagshipOutputs.map((o, i) => (
              <Reveal key={o} delay={i * 0.06}>
                <li className="flex items-center gap-5 rounded-2xl border border-ivory-line bg-white/40 px-6 py-5">
                  <span className="font-serif text-2xl text-clay">0{i + 1}</span>
                  <span className="text-[15px] text-charcoal">{o}</span>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ivory-deep">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p className="max-w-2xl font-serif text-2xl leading-snug text-merlot">
            One place in the 30-Day Reset is included each year with annual membership (KES 1,000/year).
          </p>
          <Link href="/membership" className="shrink-0 rounded-full bg-merlot px-7 py-3.5 text-[15px] font-semibold text-ivory">
            Compare free and annual
          </Link>
        </div>
      </section>
    </main>
  );
}
