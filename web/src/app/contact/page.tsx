import type { Metadata } from "next";
import ContactRouter from "@/components/ContactRouter";
import { brand } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Reach The Reset team by WhatsApp or email." };

export default function ContactPage() {
  return (
    <main className="pt-32 pb-24 sm:pt-40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">Contact</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.02] text-merlot sm:text-6xl">Let&apos;s talk.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal-soft">
            Tell us what you are looking for and we will point you to the right person.
          </p>
          <ul className="mt-10 space-y-4 text-[15px]">
            <li>
              <a href={brand.whatsappLink} className="font-semibold text-merlot hover:text-clay">
                WhatsApp {brand.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`} className="font-semibold text-merlot hover:text-clay">
                {brand.email}
              </a>
            </li>
          </ul>
        </div>
        <ContactRouter />
      </div>
    </main>
  );
}
