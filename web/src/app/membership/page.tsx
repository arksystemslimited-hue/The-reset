import type { Metadata } from "next";
import UpgradeForm from "@/components/UpgradeForm";
import { ButtonLink, Container, PageIntro, SectionTitle } from "@/components/ui";
import { brand, membershipPromises, membershipTiers, upgradeSteps } from "@/lib/content";

export const metadata: Metadata = {
  title: "Membership",
  description: "Join The Reset free. Annual membership (KES 1,000/year) is optional and includes one place in the 30-Day Reset.",
};

export default function MembershipPage() {
  return (
    <main>
      <PageIntro
        title="Experience it first. Decide later."
        lede="Joining The Reset is free. Once you know what the community offers, you can choose annual membership. There is no pressure and no catch."
      />

      <section className="pb-20 lg:pb-28">
        <Container className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col rounded-[1.75rem] border border-merlot/20 p-8 sm:p-12">
            <h2 className="font-serif text-3xl text-merlot">Free registration</h2>
            <p className="mt-2 font-serif text-6xl tracking-[-0.03em] text-merlot">KES 0</p>
            <ul className="mt-10 flex-1 space-y-4 text-[17px] text-charcoal-soft">
              {membershipTiers.free.map((f) => (
                <li key={f} className="border-t border-ivory-line pt-4">
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="/join" className="mt-10 self-start">
              Join free
            </ButtonLink>
          </div>
          <div className="flex flex-col rounded-[1.75rem] bg-merlot p-8 text-ivory sm:p-12">
            <h2 className="font-serif text-3xl">Annual membership</h2>
            <p className="mt-2 font-serif text-6xl tracking-[-0.03em]">
              {brand.membershipFee}
              <span className="ml-3 font-sans text-lg tracking-normal text-ivory/65">a year</span>
            </p>
            <ul className="mt-10 flex-1 space-y-4 text-[17px] text-ivory/85">
              {membershipTiers.annual.map((f) => (
                <li key={f} className="border-t border-ivory/15 pt-4">
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="#pay" tone="ivory" className="mt-10 self-start">
              Upgrade by M-Pesa
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section id="upgrade" className="scroll-mt-20 bg-ivory-deep py-20 lg:py-28">
        <Container>
          <SectionTitle>How upgrading works</SectionTitle>
          <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {upgradeSteps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-merlot pt-5">
                <p className="font-serif text-lg text-clay-deep">Step {i + 1}</p>
                <p className="mt-1 font-serif text-2xl text-merlot">{s.title}</p>
                <p className="mt-3 text-[16px] leading-relaxed text-charcoal-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-14 grid gap-4 text-[16px] text-merlot md:grid-cols-3">
            {membershipPromises.map((p) => (
              <li key={p} className="font-serif text-xl italic leading-snug">
                {p}
              </li>
            ))}
          </ul>
          <div id="pay" className="mt-20 scroll-mt-24">
            <UpgradeForm />
          </div>
        </Container>
      </section>
    </main>
  );
}
