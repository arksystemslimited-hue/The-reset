import Link from "next/link";
import CycleRing, { StageKey } from "@/components/CycleRing";
import { JoinBand } from "@/components/JoinAndFooter";
import { ButtonLink, Container, SectionTitle } from "@/components/ui";
import { brand, flagship, organisations, pillarImages, pillars, recentConversations, sentence } from "@/lib/content";

export default function Home() {
  return (
    <main>
      {/* Hero: people first. A full-bleed, warm-graded photograph of a gathering. */}
      <section className="relative mt-16 overflow-hidden bg-merlot-deep lg:mt-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/salon.jpg"
          alt="A small group reading and talking together around a table"
          className="absolute inset-0 h-full w-full object-cover object-[50%_60%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,31,40,0.92)_0%,rgba(58,31,40,0.7)_38%,rgba(58,31,40,0.05)_75%)] max-lg:bg-[linear-gradient(0deg,rgba(58,31,40,0.95)_0%,rgba(58,31,40,0.75)_55%,rgba(58,31,40,0.1)_100%)]"
        />
        <Container className="relative flex min-h-[min(86svh,820px)] items-end pb-14 pt-48 lg:items-center lg:py-24">
          <div className="max-w-[36rem] text-ivory">
            <h1 className="font-serif text-[clamp(3.25rem,7.5vw,6.25rem)] font-[400] leading-[0.95] tracking-[-0.03em]">
              A space for becoming.
            </h1>
            <p className="mt-7 max-w-[30rem] text-xl leading-relaxed text-ivory/85">
              A community for people who want to grow on purpose. We reflect, learn and talk honestly together, and then
              we act on it.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/join">Join free</ButtonLink>
              <ButtonLink href="#pillars" tone="outline-light">
                See how it works
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-ivory/60">Free to join. Membership is {brand.membershipFee} a year if you want it.</p>
          </div>
        </Container>
      </section>

      {/* The four pillars as four doors, each with its own picture */}
      <section id="pillars" className="scroll-mt-20 py-24 lg:py-32">
        <Container>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionTitle>Four ways in. Start wherever you are.</SectionTitle>
            <p className="max-w-md text-lg leading-relaxed text-charcoal-soft">
              Everything at The Reset sits under four pillars. Each one leads to the others.
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-5 lg:grid-cols-4">
            {pillars.map((p) => {
              const img = pillarImages[p.id];
              return (
                <li key={p.id}>
                  <Link href={`/${p.id}`} className="group block">
                    <div
                      className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[1.25rem]"
                      style={{ background: p.colorVar }}
                    >
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-breath)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center px-4 text-center text-ivory sm:px-8">
                          <span className="font-serif text-5xl sm:text-6xl">30</span>
                          <span className="mt-2 text-[15px] text-ivory/75">days, four stages, one plan for what comes next</span>
                        </div>
                      )}
                      <span className="absolute inset-x-0 bottom-0 h-2" style={{ background: p.colorVar }} aria-hidden />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl text-merlot sm:text-3xl">
                      {sentence(p.name)}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-charcoal-soft sm:text-[16px]">{p.invitation}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Real voices from recent sessions */}
      <section className="bg-ivory-deep py-24 lg:py-32">
        <Container>
          <SectionTitle>Real conversations with real people</SectionTitle>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-charcoal-soft">
            Live sessions on Google Meet with people who have walked the road. Come as you are, bring your questions,
            and leave with something to do.
          </p>
          <ul className="mt-14 grid gap-6 lg:grid-cols-2">
            {recentConversations.map((c) => (
              <li
                key={c.person}
                className="relative grid min-h-[22rem] grid-cols-[1fr_auto] overflow-hidden rounded-[1.5rem] bg-ivory"
              >
                <div className="relative z-10 flex flex-col justify-between p-7 sm:p-10">
                  <div>
                    <p className="text-[15px] text-charcoal-soft">{c.when}</p>
                    <h3 className="mt-3 max-w-[14ch] font-serif text-[2rem] leading-[1.08] tracking-[-0.01em] text-merlot">
                      {c.title}
                    </h3>
                    <p className="mt-3 font-serif text-xl italic text-clay-deep">{c.question}</p>
                  </div>
                  <div className="mt-8">
                    <p className="font-semibold text-merlot">{c.person}</p>
                    <p className="text-[15px] text-charcoal-soft">{c.role}</p>
                  </div>
                </div>
                <div className="relative w-[42vw] max-w-[15rem] self-end sm:max-w-[17rem]">
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 top-10 rounded-t-[999px]"
                    style={{ background: c.tone }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt={c.person} className="relative mt-6 w-full" />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/join" tone="merlot">
              Join to hear about the next one
            </ButtonLink>
            <ButtonLink href={brand.whatsappLink} tone="outline">
              Follow on WhatsApp
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* The 30-Day Reset */}
      <section id="thirty-day-reset" className="bg-merlot-deep text-ivory">
        <Container className="grid items-center gap-16 py-24 lg:grid-cols-[1fr_1fr] lg:py-32">
          <div>
            <SectionTitle light>{flagship.name}</SectionTitle>
            <p className="mt-6 max-w-[34rem] text-xl leading-relaxed text-ivory/80">
              Four times a year we spend 30 days together moving through four stages, and everyone leaves with an
              integrated 90-day plan for what comes next.
            </p>
            <div className="mt-10">
              <StageKey />
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <ButtonLink href="/30-day-reset" tone="ivory">
                About the 30-Day Reset
              </ButtonLink>
              <ButtonLink href="/membership" tone="outline-light">
                Included with membership
              </ButtonLink>
            </div>
          </div>
          <CycleRing />
        </Container>
      </section>

      {/* Organisations, with a photograph */}
      <section className="py-24 lg:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[1.5rem] lg:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/view.jpg" alt="" className="h-full w-full object-cover object-[70%_50%]" />
          </div>
          <div>
            <SectionTitle>For teams, leaders and churches</SectionTitle>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal-soft">
              Facilitated workshops, retreats and learning programmes, shaped around your people and the outcomes you
              need.
            </p>
            <ul className="mt-8 space-y-2 font-serif text-xl italic text-merlot">
              {organisations.workshops.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/organisations#plan" tone="merlot">
                Plan an engagement
              </ButtonLink>
              <ButtonLink href={brand.whatsappLink} tone="outline">
                WhatsApp us
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <div className="bg-ivory-deep">
        <JoinBand />
      </div>
    </main>
  );
}
