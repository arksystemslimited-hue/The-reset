/**
 * Registration and membership upgrade, using the same server functions and
 * Firestore collections as the existing site, so the admin dashboard and
 * payment approvals keep working unchanged.
 */
import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const cleanId = (raw: string, prefix: string) =>
  String(raw || "").trim().replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) ||
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const interestOptions = [
  "GROW — Personal & Practical Growth",
  "DISCOVER — Identity & Purpose",
  "CONNECT — Relationships & Community",
  "MOVE — Intentional Action",
  "The 30-Day Reset",
];

export type RegisterInput = { name: string; email: string; phone: string; interestArea: string };
export type RegisterResult = { ok: boolean; alreadyRegistered: boolean; emailSent: boolean; error?: string };

export async function registerFree(input: RegisterInput): Promise<RegisterResult> {
  let registrationId = `reg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  let persisted = false;
  let emailSent = false;
  let alreadyRegistered = false;
  let serverError: string | undefined;

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, consentAccepted: true }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      registrationId = data.registrationId || registrationId;
      persisted = Boolean(data.firestorePersisted);
      emailSent = Boolean(data.emailSent);
      alreadyRegistered = Boolean(data.alreadyRegistered);
    } else if (res.status === 400) {
      return { ok: false, alreadyRegistered: false, emailSent: false, error: data?.error || "Please check your details." };
    } else {
      serverError = data?.error;
    }
  } catch {
    serverError = "network";
  }

  // Same fallback as the existing site: if the server could not store it, save it directly.
  if (!persisted) {
    const now = new Date().toISOString();
    const email = input.email.trim();
    const id = cleanId(registrationId, "reg");
    try {
      await setDoc(doc(db(), "registrations", id), {
        id,
        name: input.name.trim().slice(0, 120),
        email,
        normalizedEmail: email.toLowerCase(),
        phone: input.phone.trim().slice(0, 40),
        interestArea: input.interestArea.slice(0, 160),
        consentAccepted: true,
        consentTimestamp: now,
        registrationStatus: "registered",
        communityAccessActive: true,
        status: "community_participant",
        membershipStartDate: null,
        membershipExpiryDate: null,
        emailDispatched: emailSent,
        createdAt: now,
        updatedAt: now,
        source: "web_form_client",
      });
      persisted = true;
    } catch {
      /* reported below */
    }
  }

  if (!persisted && serverError) {
    return { ok: false, alreadyRegistered: false, emailSent: false, error: "We couldn't save your registration just now. Please try again, or message us on WhatsApp." };
  }
  return { ok: true, alreadyRegistered, emailSent };
}

export type UpgradeInput = { email: string; name: string; phone: string; mpesaReference: string };

export async function submitUpgrade(input: UpgradeInput): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/membership/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: input.email.trim(),
        name: input.name.trim() || undefined,
        phone: input.phone.trim() || undefined,
        mpesaReference: input.mpesaReference.trim().toUpperCase(),
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      return { ok: false, error: data?.error || "We couldn't record your M-Pesa code. Please try again." };
    }
    if (!data.firestorePersisted && data.transaction) {
      const tx = data.transaction;
      const txId = cleanId(tx.txId, "tx");
      await setDoc(doc(db(), "payment_transactions", txId), {
        txId,
        participantId: cleanId(tx.participantId || "", "reg"),
        email: String(tx.email || "").slice(0, 160),
        displayName: String(tx.displayName || "").slice(0, 120),
        amount: Number(tx.amount) > 0 ? Number(tx.amount) : 1000,
        currency: "KES",
        method: "mpesa_paybill",
        mpesaReference: String(tx.mpesaReference || "").toUpperCase().slice(0, 40),
        status: "pending_payment",
        type: tx.type === "renewal" ? "renewal" : "upgrade",
        notes: "",
        createdAt: String(tx.createdAt || new Date().toISOString()).slice(0, 64),
        verifiedAt: null,
        verifiedBy: null,
      }).catch(() => undefined);
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Please check your connection and try again." };
  }
}
