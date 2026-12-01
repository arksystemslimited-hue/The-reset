"use client";

import { useState } from "react";
import Link from "next/link";
import { brand } from "@/lib/content";
import { interestOptions, registerFree } from "@/lib/members";

const field =
  "mt-2 w-full rounded-2xl border border-ivory-line bg-ivory px-4 py-3 text-[15px] text-charcoal outline-none transition focus:border-clay focus:ring-2 focus:ring-clay/20";

export default function JoinForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", interestArea: "" });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ name: string; again: boolean; emailSent: boolean } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim()) || form.phone.trim().length < 7) {
      setError("Please add your name, a valid email and your phone number.");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box so we can send you your welcome and community updates.");
      return;
    }
    setBusy(true);
    const r = await registerFree(form);
    setBusy(false);
    if (!r.ok) return setError(r.error || "Something went wrong. Please try again.");
    setDone({ name: form.name.trim().split(" ")[0], again: r.alreadyRegistered, emailSent: r.emailSent });
  }

  if (done) {
    return (
      <div className="rounded-[2rem] bg-merlot p-8 text-ivory sm:p-12" role="status">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">
          {done.again ? "Welcome back" : "You're in"}
        </p>
        <h2 className="mt-4 font-serif text-4xl">
          {done.again ? `Good to see you again, ${done.name}.` : `Welcome to The Reset, ${done.name}.`}
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-ivory/85">
          {done.again
            ? "You were already registered, so we've updated your details."
            : done.emailSent
              ? "Your welcome email is on its way. If you don't see it in a few minutes, check your spam folder."
              : "Your registration is saved. Our team will be in touch with your welcome details."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={brand.whatsappLink} className="rounded-full bg-clay px-6 py-3 text-sm font-semibold text-white">
            Say hello on WhatsApp
          </a>
          <Link href="/#grow" className="rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold">
            Explore the four pillars
          </Link>
          <Link href="/membership#upgrade" className="rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold">
            About annual membership
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[2rem] border border-ivory-line bg-white/50 p-6 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-merlot sm:col-span-2">
          Full name
          <input className={field} value={form.name} onChange={set("name")} autoComplete="name" required />
        </label>
        <label className="text-sm font-semibold text-merlot">
          Email
          <input className={field} type="email" value={form.email} onChange={set("email")} autoComplete="email" required />
        </label>
        <label className="text-sm font-semibold text-merlot">
          Phone (WhatsApp)
          <input className={field} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+254…" required />
        </label>
        <label className="text-sm font-semibold text-merlot sm:col-span-2">
          Where would you like to start? <span className="font-normal text-charcoal-soft">(optional)</span>
          <select className={field} value={form.interestArea} onChange={set("interestArea")}>
            <option value="">No preference yet</option>
            {interestOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-charcoal-soft">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-clay"
        />
        I agree to receive my welcome and community updates, and to The Reset keeping these details to run the community.
      </label>
      {error && (
        <p className="mt-5 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay-deep" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-8 w-full rounded-full bg-clay px-7 py-4 text-[15px] font-semibold text-white transition hover:bg-clay-deep disabled:opacity-60 sm:w-auto"
      >
        {busy ? "Saving…" : "Join free"}
      </button>
      <p className="mt-4 text-xs text-charcoal-soft">No payment needed. Annual membership is a separate, optional choice.</p>
    </form>
  );
}
