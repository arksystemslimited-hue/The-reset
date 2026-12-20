import type { Metadata } from "next";
import ContactRouter from "@/components/ContactRouter";
import { Container, TextLink } from "@/components/ui";
import { brand } from "@/lib/content";

export const metadata: Metadata = { title: "Contact", description: "Reach The Reset team by WhatsApp or email." };

export default function ContactPage() {
  return (
    <main className="pt-32 pb-24 sm:pt-40 lg:pb-32">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h1 className="font-serif text-[clamp(2.75rem,7vw,5.75rem)] font-[420] leading-[0.98] tracking-[-0.025em] text-merlot">
            Let&apos;s talk.
          </h1>
          <p className="mt-8 max-w-md text-xl leading-relaxed text-charcoal-soft">
            Tell us what you are looking for and we will point you to the right person.
          </p>
          <dl className="mt-12 space-y-6 text-[17px]">
            <div>
              <dt className="text-[15px] text-charcoal-soft">WhatsApp</dt>
              <dd className="mt-1">
                <TextLink href={brand.whatsappLink}>{brand.whatsappDisplay}</TextLink>
              </dd>
            </div>
            <div>
              <dt className="text-[15px] text-charcoal-soft">Email</dt>
              <dd className="mt-1 break-all">
                <TextLink href={`mailto:${brand.email}`}>{brand.email}</TextLink>
              </dd>
            </div>
          </dl>
        </div>
        <ContactRouter />
      </Container>
    </main>
  );
}
