import type { Metadata } from "next";
import JoinForm from "@/components/JoinForm";
import { membershipTiers } from "@/lib/content";

export const metadata: Metadata = {
  title: "Join free",
  description: "Join The Reset community free. No payment needed.",
};

export default function JoinPage() {
  return (
    <main className="pt-32 pb-24 sm:pt-40">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-clay">Join free</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.02] text-merlot sm:text-6xl">Start where you are.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-charcoal-soft">
            Registering is free and takes a minute. Here is what you get straight away.
          </p>
          <ul className="mt-8 space-y-4">
            {membershipTiers.free.map((f) => (
              <li key={f} className="flex gap-3 text-[15px] text-charcoal-soft">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-clay" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <JoinForm />
      </div>
    </main>
  );
}
