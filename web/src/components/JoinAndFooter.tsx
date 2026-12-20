import Link from "next/link";
import { brand, pillars, sentence } from "@/lib/content";
import { ButtonLink, Container } from "./ui";

/** Closing invitation used at the foot of most pages. */
export function JoinBand() {
  return (
    <section className="py-24 lg:py-32">
      <Container className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <h2 className="max-w-[14ch] font-serif text-[clamp(2.5rem,6vw,4.75rem)] font-[420] leading-[1] tracking-[-0.025em] text-merlot">
          Begin free, and grow with others.
        </h2>
        <div>
          <p className="max-w-md text-lg leading-relaxed text-charcoal-soft">
            Registration is free and takes a minute. Annual membership ({brand.membershipFee} a year) is there when you
            want it, and includes a place in the 30-Day Reset.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/join">Join free</ButtonLink>
            <ButtonLink href="/membership" tone="outline">
              Compare free and annual
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

const more = [
  { label: "The 30-Day Reset", href: "/30-day-reset" },
  { label: "Membership", href: "/membership" },
  { label: "For organisations", href: "/organisations" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteFooter() {
  return (
    <footer className="bg-merlot-deep text-ivory">
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
        <div>
          <span className="brand-logo block h-24 w-24 text-ivory" role="img" aria-label="The Reset logo" />
          <p className="mt-5 font-serif text-2xl">{brand.signature}</p>
          <p className="mt-1 text-[15px] text-ivory/65">{brand.tagline}</p>
        </div>
        <nav aria-label="Pillars">
          <ul className="space-y-2.5 text-[15px]">
            {pillars.map((p) => (
              <li key={p.id}>
                <Link href={`/${p.id}`} className="flex items-center gap-2.5 text-ivory/80 hover:text-ivory">
                  <span className="h-2 w-2 rounded-full" style={{ background: p.id === "move" ? "var(--color-ivory)" : p.colorVar }} aria-hidden />
                  {sentence(p.name)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="More">
          <ul className="space-y-2.5 text-[15px]">
            {more.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-ivory/80 hover:text-ivory">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-[15px]">
          <ul className="space-y-2.5">
            <li>
              <a href={brand.whatsappLink} className="text-ivory/80 hover:text-ivory">
                WhatsApp {brand.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`} className="break-all text-ivory/80 hover:text-ivory">
                {brand.email}
              </a>
            </li>
          </ul>
          <p className="mt-8 text-[13px] leading-relaxed text-ivory/50">
            The Reset offers personal development, practical learning and community. It is not a clinical, therapy,
            legal, financial or pastoral-care service. Where specialist support is needed, please consult a qualified
            professional.
          </p>
        </div>
      </Container>
    </footer>
  );
}
