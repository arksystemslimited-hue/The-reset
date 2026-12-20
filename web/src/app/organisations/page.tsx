import type { Metadata } from "next";
import EngagementBuilder from "@/components/EngagementBuilder";
import { ButtonLink, Container, PageIntro, SectionTitle } from "@/components/ui";
import { brand, engagementJourney, organisations } from "@/lib/content";

export const metadata: Metadata = {
  title: "For Organisations",
  description:
    "The Reset | Organisational Development & Learning. Facilitated programmes for corporates and churches.",
};

export default function OrganisationsPage() {
  return (
    <main>
      <PageIntro
        title="Develop people. Strengthen teams."
        lede={`${organisations.identity}. Facilitated learning and group experiences for corporates and churches, designed around your context and the outcomes you need.`}
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="#plan">Plan an engagement</ButtonLink>
          <ButtonLink href={brand.whatsappLink} tone="outline">
            WhatsApp {brand.whatsappDisplay}
          </ButtonLink>
        </div>
      </PageIntro>

      <section className="bg-merlot-deep py-20 text-ivory lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-3">
            {organisations.audiences.map((a) => (
              <div key={a.name}>
                <h2 className="border-b border-ivory/20 pb-4 font-serif text-3xl">{a.name}</h2>
                <ul className="mt-5 space-y-3 text-[17px] text-ivory/80">
                  {a.areas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2 className="border-b border-ivory/20 pb-4 font-serif text-3xl">Signature workshops</h2>
              <ul className="mt-5 space-y-3 font-serif text-xl italic text-peach">
                {organisations.workshops.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-14 max-w-3xl text-[16px] text-ivory/65">
            Formats range from {organisations.formats.map((f) => f.toLowerCase()).slice(0, -1).join(", ")} to{" "}
            {organisations.formats[organisations.formats.length - 1].toLowerCase()}.
          </p>
        </Container>
      </section>

      <section id="plan" className="scroll-mt-20 py-20 lg:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.4fr]">
          <div>
            <SectionTitle>Start with three quick choices</SectionTitle>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-charcoal-soft">
              Tell us who it is for, what you want to achieve and the format that fits. We suggest a starting point,
              then shape the programme with you in a discovery conversation.
            </p>
          </div>
          <EngagementBuilder />
        </Container>
      </section>

      <section className="bg-ivory-deep py-20 lg:py-28">
        <Container>
          <SectionTitle>From first conversation to follow-up</SectionTitle>
          <ol className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {engagementJourney.map((step, i) => (
              <li key={step} className="border-t border-merlot/25 pt-4">
                <span className="font-serif text-lg text-clay-deep">{i + 1}</span>
                <p className="mt-1 font-serif text-[1.4rem] leading-snug text-merlot">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-14 max-w-3xl text-[16px] leading-relaxed text-charcoal-soft">
            For churches, we work alongside church leadership on theological teaching and pastoral matters. Our role is
            facilitation, structured learning and group experiences, not replacing pastors, counsellors or clinical
            professionals.
          </p>
        </Container>
      </section>
    </main>
  );
}
