"use client";

import { useState } from "react";
import { brand } from "@/lib/content";

const reasons = [
  { id: "join", label: "Joining or membership", subject: "Membership question" },
  { id: "programme", label: "The 30-Day Reset", subject: "30-Day Reset question" },
  { id: "corporate", label: "A programme for my organisation", subject: "Organisational programme enquiry" },
  { id: "church", label: "A programme for my church", subject: "Church programme enquiry" },
  { id: "speaker", label: "Speaking or partnering", subject: "Speaker or partnership enquiry" },
  { id: "other", label: "Something else", subject: "Enquiry" },
];

/** Picks a reason and opens a pre-addressed WhatsApp message or email. Nothing is stored. */
export default function ContactRouter() {
  const [reason, setReason] = useState(reasons[0]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const text = `Hello The Reset team${name ? `, this is ${name}` : ""}. ${reason.subject}: ${message}`.trim();

  return (
    <form className="rounded-[2rem] border border-ivory-line bg-white/50 p-6 sm:p-10" onSubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend className="text-sm font-semibold text-merlot">What is it about?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {reasons.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={reason.id === r.id}
              onClick={() => setReason(r)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                reason.id === r.id ? "border-merlot bg-merlot text-ivory" : "border-ivory-line bg-ivory hover:border-merlot/40"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="mt-8 block text-sm font-semibold text-merlot">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 block w-full rounded-2xl border border-ivory-line bg-ivory px-4 py-3 font-normal text-charcoal outline-none focus:border-merlot"
        />
      </label>
      <label className="mt-6 block text-sm font-semibold text-merlot">
        Message
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className="mt-2 block w-full rounded-2xl border border-ivory-line bg-ivory px-4 py-3 font-normal text-charcoal outline-none focus:border-merlot"
        />
      </label>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={`${brand.whatsappLink}?text=${encodeURIComponent(text)}`}
          className="rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white hover:bg-clay-deep"
        >
          Send on WhatsApp
        </a>
        <a
          href={`mailto:${brand.email}?subject=${encodeURIComponent(reason.subject)}&body=${encodeURIComponent(text)}`}
          className="rounded-full border border-merlot/30 px-6 py-3 text-sm font-semibold text-merlot hover:bg-ivory-deep"
        >
          Send by email
        </a>
      </div>
    </form>
  );
}
