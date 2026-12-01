"use client";

import { useState } from "react";
import { brand } from "@/lib/content";
import { submitUpgrade } from "@/lib/members";

const field =
  "mt-2 w-full rounded-2xl border border-ivory-line bg-ivory px-4 py-3 text-[15px] text-charcoal outline-none transition focus:border-clay focus:ring-2 focus:ring-clay/20";

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-ivory px-4 py-3">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-charcoal-soft">{label}</p>
        <p className="font-serif text-xl text-merlot">{value}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(value.replace(/[^0-9A-Za-z]/g, "")).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="rounded-full border border-ivory-line px-3 py-1.5 text-xs font-semibold text-merlot hover:border-merlot/40"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function UpgradeForm() {
  const [form, setForm] = useState({ email: "", name: "", phone: "", mpesaReference: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please use the email you registered with.");
    if (form.mpesaReference.trim().length < 5) return setError("Please enter your M-Pesa confirmation code, e.g. UBC12XYZ90.");
    setBusy(true);
    const r = await submitUpgrade(form);
    setBusy(false);
    if (!r.ok) return setError(r.error || "Something went wrong. Please try again.");
    setDone(true);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-[2rem] bg-merlot p-8 text-ivory sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-peach">1 · Pay by M-Pesa</p>
        <p className="mt-4 text-[15px] leading-relaxed text-ivory/80">
          Go to M-Pesa, then Lipa na M-Pesa, then Pay Bill, and use these details.
        </p>
        <div className="mt-6 space-y-3 text-charcoal">
          <CopyRow label="Paybill (business no.)" value={brand.paybill} />
          <CopyRow label="Account number" value={brand.paybillAccount} />
          <CopyRow label="Amount" value={brand.membershipFee} />
        </div>
      </div>

      {done ? (
        <div className="rounded-[2rem] border border-ivory-line bg-white/50 p-8 sm:p-10" role="status">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">Received</p>
          <h3 className="mt-4 font-serif text-3xl text-merlot">Thank you. We&apos;re verifying your payment.</h3>
          <p className="mt-4 text-[15px] leading-relaxed text-charcoal-soft">
            Our team checks each payment by hand. You&apos;ll get an email as soon as your annual membership is confirmed.
            Your free access carries on as normal in the meantime.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="rounded-[2rem] border border-ivory-line bg-white/50 p-8 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">2 · Send us your code</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-merlot sm:col-span-2">
              Email you registered with
              <input className={field} type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </label>
            <label className="text-sm font-semibold text-merlot">
              Name <span className="font-normal text-charcoal-soft">(optional)</span>
              <input className={field} value={form.name} onChange={set("name")} autoComplete="name" />
            </label>
            <label className="text-sm font-semibold text-merlot">
              Phone <span className="font-normal text-charcoal-soft">(optional)</span>
              <input className={field} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </label>
            <label className="text-sm font-semibold text-merlot sm:col-span-2">
              M-Pesa confirmation code
              <input
                className={`${field} uppercase tracking-[0.12em]`}
                value={form.mpesaReference}
                onChange={set("mpesaReference")}
                placeholder="UBC12XYZ90"
                autoCapitalize="characters"
              />
            </label>
          </div>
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
            {busy ? "Sending…" : "Submit my payment code"}
          </button>
          <p className="mt-4 text-xs text-charcoal-soft">
            Not registered yet? That&apos;s fine. We&apos;ll create your free account with this email at the same time.
          </p>
        </form>
      )}
    </div>
  );
}
