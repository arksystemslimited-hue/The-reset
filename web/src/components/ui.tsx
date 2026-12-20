import Link from "next/link";

/** Page width and side margins, shared by every section. */
export function Container({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`mx-auto w-full max-w-[76rem] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

type Tone = "clay" | "merlot" | "ivory" | "outline" | "outline-light";

const tones: Record<Tone, string> = {
  clay: "bg-clay text-white hover:bg-clay-deep",
  merlot: "bg-merlot text-ivory hover:bg-merlot-deep",
  ivory: "bg-ivory text-merlot hover:bg-white",
  outline: "border border-merlot/25 text-merlot hover:border-merlot hover:bg-merlot/[0.04]",
  "outline-light": "border border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory/[0.06]",
};

export const buttonClass = (tone: Tone = "clay") =>
  `inline-flex min-h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold transition-colors duration-300 ${tones[tone]}`;

/** A link styled as a button. External links open in a new tab. */
export function ButtonLink({
  href,
  tone = "clay",
  className = "",
  children,
}: {
  href: string;
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = `${buttonClass(tone)} ${className}`;
  if (href.startsWith("http")) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("#")) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** Underlined text link used inside content. */
export function TextLink({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
  const cls = `font-semibold text-merlot underline decoration-merlot/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-clay ${className}`;
  if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#")) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** Opening block for inner pages: one large serif statement and a short lede. */
export function PageIntro({
  title,
  lede,
  children,
  aside,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="pt-32 pb-16 sm:pt-40 lg:pb-24">
      <Container className={aside ? "grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end" : ""}>
        <div>
          <h1 className="max-w-[16ch] font-serif text-[clamp(2.75rem,7vw,5.75rem)] font-[420] leading-[0.98] tracking-[-0.025em] text-merlot">
            {title}
          </h1>
          {lede && <p className="mt-8 max-w-[38rem] text-xl leading-relaxed text-charcoal-soft">{lede}</p>}
          {children}
        </div>
        {aside}
      </Container>
    </section>
  );
}

/** Section heading: serif, merlot, sentence case. No eyebrow labels. */
export function SectionTitle({ children, className = "", light = false }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <h2
      className={`max-w-[22ch] font-serif text-[clamp(2rem,4.2vw,3.25rem)] font-[420] leading-[1.06] tracking-[-0.02em] ${
        light ? "text-ivory" : "text-merlot"
      } ${className}`}
    >
      {children}
    </h2>
  );
}
