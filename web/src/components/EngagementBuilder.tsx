"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { brand, engagementGoals, organisations } from "@/lib/content";

type Audience = "Corporate or business" | "Church";
const audiences: Audience[] = ["Corporate or business", "Church"];

/**
 * Three quick choices that suggest a starting workshop and hand the brief to the
 * team on WhatsApp or email. No prices are shown (pricing is not yet confirmed).
 */
export default function EngagementBuilder() {
  const [audience, setAudience] = useState<Audience | null>(null);
  const [goal, setGoal] = useState<(typeof engagementGoals)[number] | null>(null);
  const [format, setFormat] = useState<string | null>(null);
  const complete = audience && goal && format;

  const brief = complete
    ? `Hello The Reset team. We are a ${audience.toLowerCase()} interested in "${goal.workshop}" (format: ${format.toLowerCase()}). Could we arrange an initial conversation?`
    : "";

  return (
    <div className="rounded-[2rem] border border-ivory-line bg-white/50 p-6 sm:p-10">
      <Step n={1} title="Who is it for?">
        {audiences.map((a) => (
          <Choice key={a} active={audience === a} onClick={() => setAudience(a)}>
            {a}
          </Choice>
        ))}
      </Step>
      <Step n={2} title="What do you want to achieve?">
        {engagementGoals.map((g) => (
          <Choice key={g.id} active={goal?.id === g.id} onClick={() => setGoal(g)}>
            {g.label}
          </Choice>
        ))}
      </Step>
      <Step n={3} title="What format suits you?">
        {organisations.formats.map((f) => (
          <Choice key={f} active={format === f} onClick={() => setFormat(f)}>
            {f}
          </Choice>
        ))}
      </Step>

      <AnimatePresence>
        {complete && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 rounded-3xl bg-merlot p-6 text-ivory sm:p-8"
            aria-live="polite"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">A good place to start</p>
            <p className="mt-3 font-serif text-3xl">{goal.workshop}</p>
            <p className="mt-2 text-[15px] text-ivory/75">
              Format: {format}. Shaped for your {audience === "Church" ? "church or ministry team" : "organisation"} in a
              discovery conversation around your context and the outcomes you need.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`${brand.whatsappLink}?text=${encodeURIComponent(brief)}`}
                className="rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white"
              >
                Send this brief on WhatsApp
              </a>
              <a
                href={`mailto:${brand.email}?subject=${encodeURIComponent("Organisational programme enquiry")}&body=${encodeURIComponent(brief)}`}
                className="rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold hover:bg-ivory/10"
              >
                Email it instead
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-ivory-line py-6 first:pt-0 last:border-0">
      <legend className="mb-4 flex items-center gap-3 text-sm font-semibold text-merlot">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory-deep text-xs">{n}</span>
        {title}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
        active ? "border-merlot bg-merlot text-ivory" : "border-ivory-line bg-ivory text-charcoal hover:border-merlot/40"
      }`}
    >
      {children}
    </button>
  );
}
