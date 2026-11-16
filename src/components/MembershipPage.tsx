import React, { useEffect, useState } from 'react';
import {
  Check,
  ArrowRight,
  Users,
  Compass,
  Calendar,
  MessageSquare,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Copy,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { savePendingTransactionToFirestore } from '../services/registrationService';

interface MembershipPageProps {
  onNavigateHome: () => void;
  onBecomeMember: () => void;
  onNavigatePage: (path: string) => void;
}

interface LookupStatus {
  found: boolean;
  participantId?: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  communityAccessActive?: boolean;
  membershipStartDate?: string | null;
  membershipExpiryDate?: string | null;
  entitlements?: {
    thirtyDayResetRemaining: number;
    myResetTier: 'introductory' | 'annual_member';
    specialistDiscountEligible: boolean;
  };
}

export const MembershipPage: React.FC<MembershipPageProps> = ({
  onBecomeMember,
  onNavigatePage,
}) => {
  const [lookupEmail, setLookupEmail] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('the_reset_last_email') || '';
  });
  const [statusData, setStatusData] = useState<LookupStatus | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [mpesaRef, setMpesaRef] = useState('');
  const [upgradeName, setUpgradeName] = useState('');
  const [upgradePhone, setUpgradePhone] = useState('');
  const [submittingUpgrade, setSubmittingUpgrade] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [upgradeSubmitted, setUpgradeSubmitted] = useState<{
    txId: string;
    mpesaReference: string;
    email: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    updatePageSeo({
      title: 'Community & Annual Membership | The Reset',
      description:
        'Start with Free Community Access to explore The Reset, or voluntarily upgrade to Annual Membership (KES 1,000/year) for The 30-Day Reset, MyReset benefits, and specialist discounts.',
      canonicalUrl: 'https://thereset.co.ke/membership',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Membership', url: 'https://thereset.co.ke/membership' },
      ],
    });
  }, []);

  useEffect(() => {
    if (lookupEmail && lookupEmail.includes('@')) {
      handleCheckStatus(lookupEmail);
    }
  }, []);

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const handleCheckStatus = async (emailToQuery?: string) => {
    const cleanEmail = String(emailToQuery ?? lookupEmail).trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setUpgradeError('Please enter a valid email address to check your account status.');
      return;
    }
    setUpgradeError(null);
    setCheckingStatus(true);
    try {
      const res = await fetch(`/api/membership/status?email=${encodeURIComponent(cleanEmail)}`);
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setStatusData(data);
        if (data.name) setUpgradeName(data.name);
        if (data.phone) setUpgradePhone(data.phone);
        localStorage.setItem('the_reset_last_email', cleanEmail);
      }
    } catch {
      setUpgradeError('Could not connect to server right now. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleSubmitUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgradeError(null);
    const cleanEmail = lookupEmail.trim();
    const cleanRef = mpesaRef.trim().toUpperCase();

    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setUpgradeError('Please provide the email address associated with your Reset profile.');
      return;
    }
    if (!cleanRef || cleanRef.length < 5) {
      setUpgradeError('Please enter your M-Pesa confirmation code (e.g. UBC12XYZ90).');
      return;
    }

    setSubmittingUpgrade(true);
    try {
      const res = await fetch('/api/membership/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          name: upgradeName.trim() || undefined,
          phone: upgradePhone.trim() || undefined,
          mpesaReference: cleanRef,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not record payment confirmation code.');
      }
      if (!data.firestorePersisted && data.transaction) {
        await savePendingTransactionToFirestore(data.transaction);
      }
      setUpgradeSubmitted({
        txId: data.transaction.txId,
        mpesaReference: cleanRef,
        email: cleanEmail,
      });
      setMpesaRef('');
      await handleCheckStatus(cleanEmail);
    } catch (err: any) {
      setUpgradeError(err?.message || 'Error submitting payment reference.');
    } finally {
      setSubmittingUpgrade(false);
    }
  };

  const benefits = [
    {
      title: 'Official Annual Member Status',
      description:
        'Connect year-round in a thoughtful community committed to steady growth across GROW, DISCOVER, CONNECT, and MOVE.',
      icon: Users,
    },
    {
      title: 'Defined MyReset Member Benefits',
      description:
        'Use the MyReset digital workspace (/companion) for 90-day goal architecture, weekly reflections, wellbeing check-ins, and continuity.',
      icon: Compass,
    },
    {
      title: 'One Annual 30-Day Reset Entitlement',
      description:
        'Your membership includes one annual participation seat in the flagship 30-Day Reset guided programme—not an extra fee.',
      icon: Calendar,
    },
    {
      title: 'Selected Member Conversations & Learning',
      description:
        'Join ongoing dialogue series including The Ship of Theseus on Identity and practical member learning workshops.',
      icon: MessageSquare,
    },
    {
      title: 'Community Reflection & Accountability',
      description:
        'Consistent spaces to pause, check in on priorities, share honest challenges, and stay grounded across changing seasons.',
      icon: Sparkles,
    },
    {
      title: 'Eligible Discounts on Specialist Programmes',
      description:
        'Receive member rates when registering for additional specialist workshops, intensives, and curated learning experiences.',
      icon: BookOpen,
    },
  ];

  const journeySteps = [
    {
      step: '01',
      title: 'Join The Reset for Free',
      description:
        'Submit your name, email, and WhatsApp number in under a minute. Receive instant Free Community Access with zero payment obligation.',
    },
    {
      step: '02',
      title: 'Experience Community & MyReset',
      description:
        'Follow our 4-stage orientation, join open conversations like The Ship of Theseus, browse The Commons, and explore MyReset at your pace.',
    },
    {
      step: '03',
      title: 'Voluntarily Upgrade to Annual Membership',
      description:
        'Whenever you decide you want full annual benefits and a seat in The 30-Day Reset, complete KES 1,000/year via M-Pesa Paybill below.',
    },
  ];

  const statusBadgeLabel: Record<string, string> = {
    registered: 'Registered — Free Community Access Active',
    community_participant: 'Community Participant — Free Access Active',
    pending_payment: 'Upgrade Pending Verification (Free Access Active)',
    annual_member: 'Verified Annual Member',
    membership_expired: 'Membership Expired (Free Access Active)',
  };

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Editorial Header */}
      <div className="max-w-3xl mb-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
          Experience First · Community &amp; Membership
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#542F3A] tracking-tight mb-5 leading-[1.08] text-balance">
          Discover The Reset freely. Upgrade intentionally.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          Every person enters The Reset through Free Community Access—giving you space to experience our philosophy, community, and conversations before choosing Annual Membership (KES 1,000/year).
        </p>
      </div>

      {/* Stage Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-stretch">
        {/* Stage A: Free Community Access */}
        <div className="lg:col-span-6 p-8 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs uppercase tracking-[0.18em] text-[#C96B4B] font-bold">
                Stage 01 · Entry Point
              </span>
              <span className="text-xs font-bold text-[#542F3A] bg-[#F7F2EA] border border-[#E2D9C8] px-3 py-1 rounded-lg">
                Free · No Payment Required
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#542F3A] mb-3">
              Free Community Access
            </h2>
            <p className="text-sm text-[#54504B] leading-relaxed mb-6">
              A genuine welcome into The Reset—created so you can build familiarity with our community and approach at your own pace without financial pressure.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#54504B]">
              {[
                'Access to the introductory community experience',
                '4-stage welcome & orientation journey',
                'Overview of GROW, DISCOVER, CONNECT, and MOVE',
                'Selected open conversations & The Commons guides',
                'Introductory MyReset workspace & WhatsApp Channel',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onBecomeMember}
            className="w-full py-3.5 px-6 bg-[#542F3A] hover:bg-[#3E212A] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            <span>Join The Reset — It&apos;s Free</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Stage B: Voluntary Annual Membership */}
        <div className="lg:col-span-6 p-8 sm:p-10 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] shadow-lg flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.2em] text-[#E9BBA7] font-semibold">
                Stage 02 · Voluntary Upgrade
              </span>
              <span className="text-xs font-semibold text-[#D8B985]">
                Optional Next Step
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              The Reset Annual Membership
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl sm:text-5xl font-extrabold text-white tabular-nums">
                KES 1,000
              </span>
              <span className="text-sm text-[#E9BBA7]">per year</span>
            </div>
            <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed">
              For members ready to step into official annual status, structured participation in The 30-Day Reset, and eligible discounts across specialist programmes.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#F7F2EA]/90 pt-2">
              {[
                'Official annual membership status',
                '1 participation entitlement in The 30-Day Reset per year',
                'Defined MyReset membership benefits & full continuity tools',
                'Selected member learning experiences & dialogues',
                'Eligible discounts on specialist workshops & programmes',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#E9BBA7] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <a
              href="#upgrade"
              className="w-full py-3.5 px-6 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>Become an Annual Member — KES 1,000/year</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigatePage('/programmes')}
              className="w-full py-3 px-6 bg-transparent hover:bg-white/10 text-[#F7F2EA] border border-[#E9BBA7]/35 font-semibold text-xs tracking-wide rounded-xl transition-all cursor-pointer"
            >
              Explore The 30-Day Reset Inside Membership
            </button>
          </div>
        </div>
      </div>

      {/* Member Entitlements Grid */}
      <div className="mb-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-2 font-display">
            Member Entitlements
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            What Annual Members receive
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="p-6 rounded-3xl bg-white border border-[#E2D9C8] flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FAEDE7] border border-[#E9BBA7]/50 text-[#C96B4B] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#542F3A] mb-2">
                    {b.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How the Experience-First Journey Works */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[#ECE5D8]/50 border border-[#E2D9C8] mb-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-2 font-display">
            Your Journey
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            How experience-first membership works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {journeySteps.map((item) => (
            <div
              key={item.step}
              className="p-6 rounded-2xl bg-white border border-[#E2D9C8] space-y-2"
            >
              <span className="font-display text-xs font-extrabold text-[#C96B4B] tracking-wider block">
                {item.step}.
              </span>
              <h3 className="font-display text-lg font-bold text-[#542F3A]">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Voluntary Annual Membership Upgrade & Status Panel */}
      <div
        id="upgrade"
        className="p-6 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm scroll-mt-24 space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D9C8] pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-2 font-display">
              Voluntary Membership Upgrade &amp; Renewal
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
              Become an Annual Member — KES 1,000/year
            </h2>
            <p className="text-xs sm:text-sm text-[#54504B] mt-1 max-w-2xl">
              Your upgrade attaches directly to your existing community profile so you never lose progress or duplicate your account.
            </p>
          </div>
          <button
            type="button"
            onClick={onBecomeMember}
            className="text-xs font-semibold text-[#542F3A] hover:text-[#C96B4B] underline cursor-pointer shrink-0 text-left"
          >
            New here? Join The Reset Free first &rarr;
          </button>
        </div>

        {/* Step 1: Check Existing Participant Status */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <label
                htmlFor="upgrade-lookup-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
              >
                1. Enter Your Registered Email Address
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="upgrade-lookup-email"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="e.g. wanjiru@example.com"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#E2D9C8] bg-white text-sm focus:outline-none focus:border-[#C96B4B]"
                />
                <button
                  type="button"
                  onClick={() => handleCheckStatus()}
                  disabled={checkingStatus}
                  className="px-5 py-2.5 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {checkingStatus ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  <span>Check My Status</span>
                </button>
              </div>
            </div>
          </div>

          {statusData && (
            <div className="p-4 rounded-xl bg-white border border-[#E2D9C8] text-xs sm:text-sm space-y-2">
              {statusData.found ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#542F3A]">
                      {statusData.name || statusData.email}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#FAEDE7] border border-[#E9BBA7] text-[#542F3A] text-xs font-semibold">
                      {statusBadgeLabel[statusData.status || 'community_participant'] ||
                        statusData.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-[#54504B]">
                    <div>
                      <span className="block text-[11px] text-[#7A756F]">Community Access</span>
                      <strong className="text-[#542F3A]">
                        {statusData.communityAccessActive ? 'Active' : 'Inactive'}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#7A756F]">30-Day Reset Seat</span>
                      <strong className="text-[#542F3A]">
                        {statusData.entitlements?.thirtyDayResetRemaining ?? 0} remaining
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#7A756F]">Valid Until</span>
                      <strong className="text-[#542F3A]">
                        {statusData.membershipExpiryDate
                          ? new Date(statusData.membershipExpiryDate).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Free Tier (No expiry)'}
                      </strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[#54504B]">
                    We did not find a prior free registration for <strong>{lookupEmail}</strong>. You can register free first or proceed to submit your membership payment below (a unified profile will be created).
                  </span>
                  <button
                    type="button"
                    onClick={onBecomeMember}
                    className="px-4 py-2 rounded-xl bg-[#542F3A] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Join Free First
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Step 2: M-Pesa Paybill Instructions & Reference Submission */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* M-Pesa Paybill Details */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2D9C8] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#542F3A]">
                2. M-Pesa Paybill Details
              </span>
              <span className="text-xs font-semibold text-[#542F3A] bg-[#E9BBA7]/40 px-2.5 py-0.5 rounded-md">
                KES 1,000 / year
              </span>
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: 'Paybill (Business No)', value: '542542', key: 'paybill' },
                { label: 'Account Number', value: '02407742106150', key: 'account' },
                { label: 'Amount', value: 'KES 1,000', copyVal: '1000', key: 'amount' },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-[#E2D9C8]"
                >
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#54504B] block font-medium">
                      {row.label}
                    </span>
                    <span className="font-mono font-bold text-base text-[#292725] tabular-nums">
                      {row.value}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(row.copyVal || row.value, row.key)}
                    className="p-2 rounded-lg hover:bg-[#F7F2EA] text-[#54504B] flex items-center gap-1 text-xs font-medium cursor-pointer"
                  >
                    {copiedField === row.key ? (
                      <>
                        <Check className="w-4 h-4 text-[#C96B4B]" />
                        <span className="text-[#C96B4B] font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#54504B] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Manual Paybill Verification:</strong> No automated STK push is triggered. Complete Paybill payment on your phone, then submit your M-Pesa confirmation code on the right so our team can verify and activate your Annual Membership.
              </span>
            </div>
          </div>

          {/* Submit M-Pesa Confirmation Code */}
          <div className="lg:col-span-7">
            {upgradeSubmitted ? (
              <div className="p-6 sm:p-8 rounded-2xl bg-[#FAEDE7] border border-[#E9BBA7] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#C96B4B] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#C96B4B] block">
                      Payment Reference Recorded · Pending Verification
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#542F3A] mt-1">
                      Thank you! Reference {upgradeSubmitted.mpesaReference} received.
                    </h3>
                    <p className="text-xs sm:text-sm text-[#54504B] mt-2 leading-relaxed">
                      Your Annual Membership request (ID: <span className="font-mono">{upgradeSubmitted.txId}</span>) is queued for verification against Paybill <strong>542542</strong>. Your <strong>Free Community Access remains active uninterrupted</strong> while we confirm your payment.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://wa.me/254708649608?text=${encodeURIComponent(
                      `Hi The Reset team! I just submitted M-Pesa confirmation code ${upgradeSubmitted.mpesaReference} for my Annual Membership (${upgradeSubmitted.email}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-xs font-semibold inline-flex items-center gap-2"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#E9BBA7]" />
                    <span>Message Team on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setUpgradeSubmitted(null)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#E2D9C8] text-[#542F3A] text-xs font-semibold cursor-pointer"
                  >
                    Submit Another Reference
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitUpgrade}
                className="p-6 sm:p-8 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#542F3A]">
                  3. Confirm Your M-Pesa Payment Reference
                </h3>
                <p className="text-xs text-[#54504B]">
                  If a payment fails or isn&apos;t completed right now, your Free Community Access stays completely intact—you will never be locked out.
                </p>

                {upgradeError && (
                  <div className="p-3.5 rounded-xl bg-white border border-[#C96B4B]/50 text-[#542F3A] text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" />
                    <span>{upgradeError}</span>
                  </div>
                )}

                {(!statusData || !statusData.found) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#292725] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={upgradeName}
                        onChange={(e) => setUpgradeName(e.target.value)}
                        placeholder="e.g. Wanjiru Kamau"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] bg-white text-sm focus:outline-none focus:border-[#C96B4B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#292725] mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={upgradePhone}
                        onChange={(e) => setUpgradePhone(e.target.value)}
                        placeholder="e.g. 0708 649 608"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] bg-white text-sm focus:outline-none focus:border-[#C96B4B]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="mpesa-ref-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                  >
                    M-Pesa Confirmation Code <span className="text-[#C96B4B]">*</span>
                  </label>
                  <input
                    id="mpesa-ref-input"
                    type="text"
                    required
                    value={mpesaRef}
                    onChange={(e) => setMpesaRef(e.target.value.toUpperCase())}
                    placeholder="e.g. UBC12XYZ90"
                    className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white font-mono text-sm uppercase tracking-wider focus:outline-none focus:border-[#C96B4B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingUpgrade}
                  className="w-full py-3.5 px-6 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer min-h-[48px]"
                >
                  {submittingUpgrade ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Reference...</span>
                    </>
                  ) : (
                    <span>Become an Annual Member — KES 1,000/year</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
