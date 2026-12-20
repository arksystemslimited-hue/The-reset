import PillarCompass from "@/components/PillarCompass";
import CycleRing, { StageKey } from "@/components/CycleRing";
import { JoinBand } from "@/components/JoinAndFooter";
import { ButtonLink, Container, SectionTitle, TextLink } from "@/components/ui";
import { brand, flagship, organisations } from "@/lib/content";

export default function Home() {
  return (
    <main>
      {/* Hero: the statement on the left, the four pillars as a compass on the right */}
      <section className="pt-28 pb-20 sm:pt-32 lg:pt-36 lg:pb-28">
        <Container className="grid items-center gap-16 lg:grid-cols-[1.12fr_1fr] lg:gap-12">
          <div>
            <h1 className="font-serif text-[clamp(3.5rem,8.4vw,6.75rem)] font-[400] leading-[0.92] tracking-[-0.035em] text-merlot">
              A space
              <br />
              for becoming.
            </h1>
            <p className="mt-10 max-w-[32rem] text-xl leading-relaxed text-charcoal-soft">
              The Reset is a personal growth and development community. We make room to reflect, learn,
              connect and act, on your own and alongside others.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonLink href="/join">Join free</ButtonLink>
              <ButtonLink href="/organisations" tone="outline">
                For organisations
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-charcoal-soft">
              Free to join. Annual membership is {brand.membershipFee} a year, if and when you want it.
            </p>
          </div>

          <PillarCompass />
        </Container>
      </section>

      {/* A belief, set large, between the pillars and the programme */}
      <section className="border-y border-ivory-line bg-ivory-deep">
        <Container className="py-20 lg:py-28">
          <blockquote className="max-w-[24ch] font-serif text-[clamp(2rem,4.6vw,3.6rem)] font-[380] italic leading-[1.1] tracking-[-0.02em] text-merlot">
            Reflection must lead to action.
          </blockquote>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-charcoal-soft">
            Insight matters when it informs decisions, habits and practical steps. It is one of six beliefs behind
            everything we do. <TextLink href="/about">Read all six</TextLink>
          </p>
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

      {/* Organisations */}
      <section className="py-24 lg:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr]">
            <div>
              <SectionTitle>For teams, leaders and churches</SectionTitle>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal-soft">
                Facilitated workshops, retreats and learning programmes, shaped around your people and the outcomes you
                need.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/organisations#plan" tone="merlot">
                  Plan an engagement
                </ButtonLink>
                <ButtonLink href={brand.whatsappLink} tone="outline">
                  WhatsApp us
                </ButtonLink>
              </div>
            </div>
            <div className="grid gap-10 sm:grid-cols-2">
              {organisations.audiences.map((a) => (
                <div key={a.name}>
                  <h3 className="border-b border-merlot/20 pb-3 font-serif text-2xl text-merlot">{a.name}</h3>
                  <ul className="mt-4 space-y-2.5 text-[15px] text-charcoal-soft">
                    {a.areas.map((area) => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                </div>
              ))}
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
