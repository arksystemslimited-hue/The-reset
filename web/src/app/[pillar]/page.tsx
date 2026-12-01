import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TryThisCard from "@/components/TryThisCard";
import Reveal from "@/components/Reveal";
import { JoinBand } from "@/components/JoinAndFooter";
import {
  detoxEditions,
  philosophy,
  pillarSections,
  pillars,
  readingArc,
  type PillarId,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return pillars.map((p) => ({ pillar: p.id }));
}

type Props = { params: Promise<{ pillar: string }> };

function findPillar(id: string) {
  return pillars.find((p) => p.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = findPillar((await params).pillar);
  if (!p) return {};
  return { title: p.name.charAt(0) + p.name.slice(1).toLowerCase(), description: p.meaning };
}

export default async function PillarPage({ params }: Props) {
  const p = findPillar((await params).pillar);
  if (!p) notFound();
  const index = pillars.indexOf(p);
  const next = pillars[(index + 1) % pillars.length];
  const sections = pillarSections[p.id as PillarId];
  const dark = p.id === "move";

  return (
    <main>
      {/* Pillar hero */}
      <section className="relative overflow-hidden pt-28 sm:pt-32" style={{ background: p.colorVar, color: p.inkOnColor }}>
        <span
          aria-hidden
          className="pointer-events-none absolute -right-8 bottom-0 translate-y-1/4 select-none font-serif text-[clamp(9rem,26vw,24rem)] font-semibold leading-none opacity-[0.08]"
        >
          {p.name}
        </span>
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:px-10 lg:pb-28">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] opacity-70">PILLAR 0{index + 1} OF 04</p>
            <h1 className="mt-4 font-serif text-6xl font-semibold tracking-[0.06em] sm:text-8xl">{p.name}</h1>
            <p className="mt-6 max-w-xl text-2xl leading-relaxed">{p.invitation}</p>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed opacity-80">{p.meaning}</p>
          </div>
          <TryThisCard text={p.tryThis} />
        </div>
      </section>

      {/* What you'll find here */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">In this pillar</p>
        <div className={`mt-8 grid gap-5 ${sections.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {sections.map((s, i) => (
            <Reveal key={s.heading} delay={i * 0.08}>
              <article className="flex h-full flex-col rounded-3xl border border-ivory-line bg-white/40 p-7 sm:p-8">
                <span className="block h-1.5 w-10 rounded-full" style={{ background: p.colorVar }} aria-hidden />
                <h2 className="mt-6 font-serif text-2xl text-merlot">{s.heading}</h2>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-charcoal-soft">{s.body}</p>
                {s.href && (
                  <a href={s.href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-merlot hover:text-clay">
                    {s.cta} <span aria-hidden>→</span>
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {p.id === "grow" && <GrowFeature />}
      {p.id === "discover" && <DiscoverFeature />}

      {/* Next pillar */}
      <section className="border-t border-ivory-line">
        <Link
          href={`/${next.id}`}
          className="group mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-10"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-charcoal-soft">Next pillar</p>
            <p className="mt-2 font-serif text-4xl font-semibold tracking-[0.06em] text-merlot sm:text-6xl">{next.name}</p>
          </div>
          <span
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-2xl transition-transform duration-500 group-hover:translate-x-2"
            style={{ background: next.colorVar, color: next.inkOnColor }}
            aria-hidden
          >
            →
          </span>
        </Link>
      </section>

      {!dark && <JoinBand />}
    </main>
  );
}

function GrowFeature() {
  return (
    <section className="bg-ivory-deep">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">The Detox Series</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-merlot">The Attention Reset</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-charcoal-soft">
              Five guided readings on how digital environments shape attention, and how to direct it towards what
              matters. Each one follows the same arc:
            </p>
            <ol className="mt-6 flex flex-wrap gap-2">
              {readingArc.map((step, i) => (
                <li key={step} className="rounded-full border border-ivory-line bg-ivory px-4 py-1.5 text-sm text-merlot">
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
          </div>
          <ol className="divide-y divide-ivory-line border-y border-ivory-line">
            {detoxEditions.map((e) => (
              <li key={e.no} className="flex items-baseline gap-6 py-5">
                <span className="font-serif text-3xl text-clay">{e.no}</span>
                <div>
                  <p className="font-serif text-xl text-merlot">{e.title}</p>
                  <p className="text-sm text-charcoal-soft">{e.subtitle}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function DiscoverFeature() {
  return (
    <section className="bg-ivory-deep">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">What we believe</p>
        <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-tight text-merlot">Six ideas behind everything we do</h2>
        <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {philosophy.map((b, i) => (
            <Reveal key={b.title} delay={i * 0.05}>
              <p className="font-serif text-xl text-merlot">{b.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{b.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
