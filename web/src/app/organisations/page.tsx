import type { Metadata } from "next";
import EngagementBuilder from "@/components/EngagementBuilder";
import OrganisationsDoor from "@/components/OrganisationsDoor";
import { engagementJourney } from "@/lib/content";

export const metadata: Metadata = {
  title: "For Organisations",
  description:
    "The Reset | Organisational Development & Learning. Facilitated programmes for corporates and churches.",
};

export default function OrganisationsPage() {
  return (
    <main className="pt-16 lg:pt-20">
      <OrganisationsDoor />

      <section id="plan" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">Plan an engagement</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-merlot">Start with three quick choices</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-charcoal-soft">
              Tell us who it is for, what you want to achieve and the format that fits. We suggest a starting point,
              then shape the programme with you in a discovery conversation.
            </p>
          </div>
          <EngagementBuilder />
        </div>
      </section>

      <section className="bg-ivory-deep">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">How an engagement runs</p>
          <h2 className="mt-4 font-serif text-4xl text-merlot">From first conversation to follow-up</h2>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {engagementJourney.map((step, i) => (
              <li key={step} className="rounded-2xl bg-ivory px-5 py-5">
                <span className="font-serif text-2xl text-clay">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 text-[15px] font-medium text-merlot">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-charcoal-soft">
            For churches, we work alongside church leadership on theological teaching and pastoral matters. Our role is
            facilitation, structured learning and group experiences, not replacing pastors, counsellors or clinical
            professionals.
          </p>
        </div>
      </section>
    </main>
  );
}
