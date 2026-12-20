import type { Metadata } from "next";
import JoinForm from "@/components/JoinForm";
import { Container } from "@/components/ui";
import { membershipTiers } from "@/lib/content";

export const metadata: Metadata = {
  title: "Join free",
  description: "Join The Reset community free. No payment needed.",
};

export default function JoinPage() {
  return (
    <main className="pt-32 pb-24 sm:pt-40 lg:pb-32">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <h1 className="font-serif text-[clamp(2.75rem,7vw,5.75rem)] font-[420] leading-[0.98] tracking-[-0.025em] text-merlot">
            Start where you are.
          </h1>
          <p className="mt-8 max-w-md text-xl leading-relaxed text-charcoal-soft">
            Registering is free and takes a minute. Here is what you get straight away.
          </p>
          <ul className="mt-10 max-w-md">
            {membershipTiers.free.map((f) => (
              <li key={f} className="border-t border-ivory-line py-4 text-[17px] text-charcoal-soft last:border-b">
                {f}
              </li>
            ))}
          </ul>
        </div>
        <JoinForm />
      </Container>
    </main>
  );
}
