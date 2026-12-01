import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import UpgradeForm from "@/components/UpgradeForm";
import { brand, membershipPromises, membershipTiers, upgradeSteps } from "@/lib/content";

export const metadata: Metadata = {
  title: "Membership",
  description: "Join The Reset free. Annual membership (KES 1,000/year) is optional and includes one place in the 30-Day Reset.",
};

export default function MembershipPage() {
  return (
    <main>
      <section className="pt-32 pb-16 sm:pt-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">Membership</p>
          <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[1.02] text-merlot sm:text-7xl">
            Experience it first. Decide later.
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-charcoal-soft">
            Joining The Reset is free. When you understand what the community offers, you can choose annual membership.
            There is no pressure and no catch.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-10">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col rounded-[2rem] border border-ivory-line bg-white/50 p-8 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Free registration</p>
              <p className="mt-4 font-serif text-5xl text-merlot">KES 0</p>
              <ul className="mt-8 flex-1 space-y-4">
                {membershipTiers.free.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] text-charcoal-soft">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-peach" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/join" className="mt-10 rounded-full bg-clay px-7 py-3.5 text-center text-[15px] font-semibold text-white hover:bg-clay-deep">
                Join free
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="flex h-full flex-col rounded-[2rem] bg-merlot p-8 text-ivory sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">Annual membership</p>
              <p className="mt-4 font-serif text-5xl">
                {brand.membershipFee}
                <span className="ml-2 font-sans text-base text-ivory/70">per year</span>
              </p>
              <ul className="mt-8 flex-1 space-y-4">
                {membershipTiers.annual.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] text-ivory/85">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-clay" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <a href="#pay" className="mt-10 rounded-full bg-ivory px-7 py-3.5 text-center text-[15px] font-semibold text-merlot">
                Upgrade now
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="upgrade" className="scroll-mt-20 bg-ivory-deep">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <h2 className="font-serif text-4xl text-merlot">How upgrading works</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-4">
            {upgradeSteps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.06}>
                <li className="h-full rounded-3xl bg-ivory p-6">
                  <span className="font-serif text-3xl text-clay">{i + 1}</span>
                  <p className="mt-3 font-serif text-xl text-merlot">{s.title}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{s.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <ul className="mt-12 grid gap-3 md:grid-cols-3">
            {membershipPromises.map((p) => (
              <li key={p} className="rounded-2xl border border-ivory-line px-5 py-4 text-sm text-charcoal">
                {p}
              </li>
            ))}
          </ul>
          <div id="pay" className="mt-16 scroll-mt-24">
            <UpgradeForm />
          </div>
        </div>
      </section>
    </main>
  );
}
