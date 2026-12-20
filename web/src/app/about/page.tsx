import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageIntro, SectionTitle } from "@/components/ui";
import { brand, philosophy, pillars, sentence } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: brand.positioning,
};

const notThis = [
  "Not only a 30-day challenge",
  "Not motivational speaking",
  "Not an events company or generic team-building",
  "Not counselling, therapy or a clinical service",
  "Not a substitute for pastoral care",
];

export default function AboutPage() {
  return (
    <main>
      <PageIntro
        title={brand.signature}
        lede={brand.positioning}
        aside={<span className="brand-logo mx-auto block h-56 w-56 text-merlot lg:h-72 lg:w-72" role="img" aria-label="The Reset logo" />}
      />

      <section className="bg-merlot-deep py-20 text-ivory lg:py-28">
        <Container>
          <p className="max-w-[26ch] font-serif text-[clamp(2rem,4.4vw,3.4rem)] font-[380] leading-[1.1] tracking-[-0.02em]">
            We exist to create space for people to become more intentional about who they are, how they live and where
            they are going.
          </p>
        </Container>
      </section>

      <section className="py-20 lg:py-28">
        <Container>
          <SectionTitle>What we believe</SectionTitle>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {philosophy.map((b) => (
              <div key={b.title} className="border-t border-ivory-line pt-5">
                <dt className="font-serif text-2xl text-merlot">{b.title}</dt>
                <dd className="mt-2 text-[16px] leading-relaxed text-charcoal-soft">{b.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-ivory-deep py-20 lg:py-28">
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <SectionTitle>Four pillars</SectionTitle>
            <ul className="mt-10">
              {pillars.map((p) => (
                <li key={p.id} className="border-t border-merlot/15 last:border-b">
                  <Link href={`/${p.id}`} className="group flex items-start gap-5 py-5">
                    <span className="mt-2.5 h-3 w-3 shrink-0 rounded-full" style={{ background: p.colorVar }} aria-hidden />
                    <span>
                      <span className="block font-serif text-2xl text-merlot group-hover:text-clay-deep">{sentence(p.name)}</span>
                      <span className="mt-1 block text-[16px] text-charcoal-soft">{p.meaning}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionTitle>What we are not</SectionTitle>
            <ul className="mt-10">
              {notThis.map((n) => (
                <li key={n} className="border-t border-merlot/15 py-4 font-serif text-2xl italic text-merlot last:border-b">
                  {n}
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-md text-[17px] leading-relaxed text-charcoal-soft">
              Our work is personal development, practical learning, facilitated group experiences, community and
              organisational development. We are faith-aware where it is relevant, and open to everyone.
            </p>
          </div>
        </Container>
      </section>
    </main>
  );
}
