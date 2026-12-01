import Link from "next/link";
import { brand, organisations } from "@/lib/content";

export default function OrganisationsDoor() {
  return (
    <section id="organisations" className="bg-merlot-deep text-ivory scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-peach">For your team</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Develop people. Strengthen teams.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ivory/75">
              {organisations.identity}. Facilitated learning and group experiences for corporates and churches,
              designed around your context and the outcomes you need.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/organisations#plan"
                className="rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                Start a conversation
              </Link>
              <a
                href={brand.whatsappLink}
                className="rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold hover:bg-ivory/10"
              >
                WhatsApp {brand.whatsappDisplay}
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {organisations.audiences.map((a) => (
              <div key={a.name} className="rounded-3xl border border-ivory/15 p-6 sm:p-8">
                <h3 className="font-serif text-2xl">{a.name}</h3>
                <ul className="mt-5 space-y-3 text-[15px] text-ivory/80">
                  {a.areas.map((area) => (
                    <li key={area} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-peach" aria-hidden />
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="rounded-3xl bg-ivory/[0.06] p-6 sm:col-span-2 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">Signature workshops</p>
              <ul className="mt-4 grid gap-x-8 gap-y-2 font-serif text-lg sm:grid-cols-2">
                {organisations.workshops.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-ivory/60">Formats: {organisations.formats.join(" · ")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
