import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { brand, philosophy, pillars } from "@/lib/content";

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
      <section className="pt-32 pb-20 sm:pt-40">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">About The Reset</p>
            <h1 className="mt-5 font-serif text-5xl leading-[1.02] text-merlot sm:text-7xl">{brand.signature}</h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-charcoal-soft">{brand.positioning}</p>
          </div>
          <span className="brand-logo mx-auto block h-56 w-56 text-merlot lg:h-72 lg:w-72" role="img" aria-label="The Reset logo" />
        </div>
      </section>

      <section className="bg-ivory-deep">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <h2 className="max-w-2xl font-serif text-4xl leading-tight text-merlot">
            We exist to create space for people to become more intentional about who they are, how they live and where
            they are going.
          </h2>
          <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {philosophy.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.05}>
                <p className="font-serif text-xl text-merlot">{b.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{b.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">Four pillars</p>
            <ul className="mt-6 grid grid-cols-2 gap-3">
              {pillars.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/${p.id}`}
                    className="block rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1"
                    style={{ background: p.colorVar, color: p.inkOnColor }}
                  >
                    <span className="font-serif text-2xl font-semibold tracking-[0.06em]">{p.name}</span>
                    <span className="mt-2 block text-sm opacity-85">{p.meaning}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">What we are not</p>
            <ul className="mt-6 divide-y divide-ivory-line border-y border-ivory-line">
              {notThis.map((n) => (
                <li key={n} className="py-4 font-serif text-xl text-merlot">
                  {n}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] leading-relaxed text-charcoal-soft">
              Our work is personal development, practical learning, facilitated group experiences, community and
              organisational development. We are faith-aware where it is relevant, and open to everyone.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
