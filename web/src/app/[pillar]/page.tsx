import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TryThisCard from "@/components/TryThisCard";
import PillarQuarter from "@/components/PillarQuarter";
import { JoinBand } from "@/components/JoinAndFooter";
import { Container, SectionTitle, TextLink } from "@/components/ui";
import {
  detoxEditions,
  philosophy,
  pillarSections,
  pillars,
  readingArc,
  sentence,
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
  return { title: sentence(p.name), description: p.meaning };
}

export default async function PillarPage({ params }: Props) {
  const p = findPillar((await params).pillar);
  if (!p) notFound();
  const index = pillars.indexOf(p);
  const next = pillars[(index + 1) % pillars.length];
  const sections = pillarSections[p.id as PillarId];

  return (
    <main>
      <section className="overflow-hidden pt-32 pb-20 sm:pt-40 lg:pb-28">
        <Container className="relative grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="flex items-center gap-2.5 text-[15px] text-charcoal-soft">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.colorVar }} aria-hidden />
              One of four pillars
            </p>
            <h1 className="mt-4 font-serif text-[clamp(4rem,12vw,9rem)] font-[400] leading-[0.9] tracking-[-0.04em] text-merlot">
              {sentence(p.name)}
            </h1>
            <p className="mt-8 max-w-[30rem] font-serif text-[1.75rem] leading-snug text-merlot">{p.invitation}</p>
            <p className="mt-4 max-w-[30rem] text-lg leading-relaxed text-charcoal-soft">{p.meaning}</p>
          </div>
          <div className="relative">
            <PillarQuarter id={p.id} className="mx-auto hidden w-full max-w-[24rem] lg:block" />
          </div>
        </Container>
        <Container className="mt-16 lg:mt-8">
          <TryThisCard text={p.tryThis} className="max-w-[40rem]" />
        </Container>
      </section>

      <section className="border-t border-ivory-line py-20 lg:py-28">
        <Container>
          <SectionTitle>What you will find here</SectionTitle>
          <ul className="mt-12">
            {sections.map((s) => (
              <li key={s.heading} className="grid gap-4 border-t border-ivory-line py-8 md:grid-cols-[1fr_1.4fr] md:gap-12">
                <h3 className="font-serif text-[1.75rem] leading-tight text-merlot">{s.heading}</h3>
                <div>
                  <p className="max-w-[36rem] text-[17px] leading-relaxed text-charcoal-soft">{s.body}</p>
                  {s.href && s.cta && (
                    <p className="mt-4">
                      <TextLink href={s.href}>{s.cta}</TextLink>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {p.id === "grow" && <GrowFeature />}
      {p.id === "discover" && <DiscoverFeature />}

      <section className="bg-merlot-deep text-ivory">
        <Link href={`/${next.id}`} className="group block">
          <Container className="flex items-center justify-between gap-8 py-16 lg:py-20">
            <div>
              <p className="text-[15px] text-ivory/60">Next pillar</p>
              <p className="mt-2 font-serif text-[clamp(3rem,8vw,6rem)] leading-none tracking-[-0.03em] transition-colors group-hover:text-peach">
                {sentence(next.name)}
              </p>
              <p className="mt-4 max-w-md text-[17px] text-ivory/75">{next.invitation}</p>
            </div>
            <span
              className="h-20 w-20 shrink-0 rounded-full transition-transform duration-500 group-hover:scale-110 sm:h-28 sm:w-28"
              style={{ background: next.id === "move" ? "var(--color-ivory)" : next.colorVar }}
              aria-hidden
            />
          </Container>
        </Link>
      </section>

      <JoinBand />
    </main>
  );
}

function GrowFeature() {
  return (
    <section className="bg-ivory-deep py-20 lg:py-28">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionTitle>The Attention Reset</SectionTitle>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal-soft">
            The first Detox Series sequence: five guided readings on how digital environments shape attention, and how
            to direct it towards what matters. Each reading moves through the same five steps.
          </p>
          <ol className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-merlot">
            {readingArc.map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                {step}
                {i < readingArc.length - 1 && <span className="h-px w-5 bg-merlot/30" aria-hidden />}
              </li>
            ))}
          </ol>
        </div>
        <ol>
          {detoxEditions.map((e) => (
            <li key={e.no} className="grid grid-cols-[3.5rem_1fr] items-baseline border-t border-merlot/15 py-5 last:border-b">
              <span className="font-serif text-2xl text-clay-deep">{Number(e.no)}</span>
              <div>
                <p className="font-serif text-2xl text-merlot">{e.title}</p>
                <p className="mt-1 text-[15px] text-charcoal-soft">{e.subtitle}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function DiscoverFeature() {
  return (
    <section className="bg-ivory-deep py-20 lg:py-28">
      <Container>
        <SectionTitle>Six ideas behind everything we do</SectionTitle>
        <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {philosophy.map((b) => (
            <div key={b.title}>
              <dt className="font-serif text-2xl text-merlot">{b.title}</dt>
              <dd className="mt-2 text-[16px] leading-relaxed text-charcoal-soft">{b.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
