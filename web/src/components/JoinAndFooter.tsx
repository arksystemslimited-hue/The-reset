import Link from "next/link";
import { brand } from "@/lib/content";

export function JoinBand() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10 lg:py-32">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <h2 className="font-serif text-4xl leading-tight text-merlot sm:text-6xl">
          Begin free.
          <br />
          <span className="text-clay">Keep growing</span> with the community.
        </h2>
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-ivory-line p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Free</p>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
                Register, get oriented, and join open conversations and introductory learning.
              </p>
            </div>
            <div className="rounded-3xl bg-merlot p-6 text-ivory">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">
                Annual · {brand.membershipFee}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-ivory/85">
                Official membership, including one place in the 30-Day Reset each membership year.
              </p>
            </div>
          </div>
          <Link
            href="/membership"
            className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-clay px-7 py-4 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-clay-deep sm:w-auto"
          >
            Join the community, free
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ivory-line bg-ivory-deep">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <span className="brand-logo block h-24 w-24 text-merlot" role="img" aria-label="The Reset logo" />
          <p className="mt-4 font-serif text-xl text-merlot">{brand.signature}</p>
          <p className="text-sm text-charcoal-soft">{brand.tagline}</p>
        </div>
        <div className="text-sm text-charcoal-soft">
          <p className="font-semibold text-merlot">Contact</p>
          <ul className="mt-3 space-y-2">
            <li>
              <a href={`mailto:${brand.email}`} className="hover:text-merlot">
                {brand.email}
              </a>
            </li>
            <li>
              <a href={brand.whatsappLink} className="hover:text-merlot">
                WhatsApp {brand.whatsappDisplay}
              </a>
            </li>
            <li>
              <Link href="/contact" className="hover:text-merlot">
                Contact form
              </Link>
            </li>
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-charcoal-soft/80">
          The Reset offers personal development, practical learning and community. It is not a clinical, therapy,
          legal, financial or pastoral-care service. Where specialist support is needed, please consult a qualified
          professional.
        </p>
      </div>
    </footer>
  );
}
