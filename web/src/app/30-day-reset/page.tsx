import type { Metadata } from "next";
import CycleRing, { stageInk } from "@/components/CycleRing";
import { ButtonLink, Container, SectionTitle } from "@/components/ui";
import { brand, flagship, flagshipOutputs, formatStageDays, sentence, stageDetails } from "@/lib/content";
import { formatDate } from "@/lib/cycle";

export const metadata: Metadata = {
  title: "The 30-Day Reset",
  description: "30 days. Four stages. A more intentional way forward. The Reset's quarterly flagship programme.",
};

export default function ThirtyDayResetPage() {
  return (
    <main>
      <section className="bg-merlot-deep pt-32 pb-20 text-ivory sm:pt-40 lg:pb-28">
        <Container className="grid items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="max-w-[12ch] font-serif text-[clamp(3rem,8vw,6.5rem)] font-[400] leading-[0.95] tracking-[-0.035em]">
              {flagship.name}
            </h1>
            <p className="mt-8 max-w-[32rem] font-serif text-[1.75rem] leading-snug text-peach">{flagship.line}</p>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ivory/75">
              A guided experience of reflection, practical learning, conversation and accountability that runs four
              times a year. It is not a promise to fix everything in 30 days. It is a structured chance to notice,
              adjust, and leave with a plan for what comes next.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/membership">Join and take part</ButtonLink>
              <ButtonLink href="#stages" tone="outline-light">
                See the four stages
              </ButtonLink>
            </div>
            <p className="mt-6 text-sm text-ivory/55">
              Most recent cycle: {formatDate(flagship.cycle.start)} to {formatDate(flagship.cycle.end)} 2026.
            </p>
          </div>
          <CycleRing />
        </Container>
      </section>

      <section id="stages" className="scroll-mt-20 py-20 lg:py-28">
        <Container>
          <SectionTitle>Four stages, one direction</SectionTitle>
          <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-charcoal-soft">
            The stages run in order through the 30 days. They are also a rhythm you can come back to whenever life
            shifts.
          </p>

          <ol className="mt-14">
            {stageDetails.map((s, i) => (
              <li key={s.name} className="grid gap-8 border-t border-ivory-line py-12 lg:grid-cols-[0.9fr_1fr_1fr] lg:gap-12">
                <div>
                  <p className="flex items-center gap-3 text-[15px] text-charcoal-soft">
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-merlot/20"
                      style={{ background: stageInk[i] === "var(--color-ivory)" ? "var(--color-merlot)" : stageInk[i] }}
                      aria-hidden
                    />
                    {formatStageDays(flagship.stages[i].days)}
                  </p>
                  <h3 className="mt-3 font-serif text-5xl tracking-[-0.02em] text-merlot">{sentence(s.name)}</h3>
                  <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-charcoal-soft">{s.focus}</p>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-merlot">Questions we ask</p>
                  <ul className="mt-3 space-y-2 font-serif text-xl italic text-merlot">
                    {s.questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-merlot">What you work on</p>
                  <ul className="mt-3 space-y-2 text-[16px] leading-relaxed text-charcoal-soft">
                    {s.practices.map((pr) => (
                      <li key={pr}>{pr}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-ivory-deep py-20 lg:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionTitle>A 90-day plan you can actually keep</SectionTitle>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-charcoal-soft">
              Each week balances learning with application, without piling on tasks. Facilitators share general
              education, not professional financial, medical, psychological or legal advice, and will point you to a
              qualified professional when that is what you need.
            </p>
          </div>
          <div>
            <p className="text-[15px] font-semibold text-merlot">What you leave with</p>
            <ul className="mt-4">
              {flagshipOutputs.map((o) => (
                <li key={o} className="border-t border-merlot/15 py-4 font-serif text-[1.4rem] leading-snug text-merlot last:border-b">
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-20 lg:py-24">
        <Container className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[30ch] font-serif text-[clamp(1.75rem,3.4vw,2.5rem)] leading-tight text-merlot">
            One place in the 30-Day Reset is included each year with annual membership ({brand.membershipFee} a year).
          </p>
          <ButtonLink href="/membership" tone="merlot" className="shrink-0">
            Compare free and annual
          </ButtonLink>
        </Container>
      </section>
    </main>
  );
}
