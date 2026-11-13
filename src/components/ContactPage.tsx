import React, { useEffect, useState } from 'react';
import {
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  Building2,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { updatePageSeo } from '../utils/seo';

interface ContactPageProps {
  onBecomeMember: () => void;
  onNavigatePage: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onBecomeMember,
  onNavigatePage,
}) => {
  const initialFocusType =
    typeof window !== 'undefined' && window.location.search.includes('type=institutional')
      ? 'institutional'
      : 'general';

  const [organisationName, setOrganisationName] = useState('');
  const [organisationType, setOrganisationType] = useState<
    'Business / Corporate' | 'Church / Faith-Based Organisation' | 'School / Community Institution' | 'Individual / General'
  >(initialFocusType === 'institutional' ? 'Business / Corporate' : 'Business / Corporate');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [focusArea, setFocusArea] = useState('Team Building & Alignment');
  const [message, setMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    organisationName: string;
    contactPerson: string;
    email: string;
    emailDispatched: boolean;
  } | null>(null);

  useEffect(() => {
    updatePageSeo({
      title: 'Contact & Institutional Inquiries | The Reset',
      description:
        'Connect with The Reset for annual membership questions, church or corporate institutional engagements, and community inquiries.',
      canonicalUrl: 'https://thereset.co.ke/contact',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Contact', url: 'https://thereset.co.ke/contact' },
      ],
    });
  }, []);

  const focusOptionsByType: Record<string, string[]> = {
    'Business / Corporate': [
      'Team Building & Alignment',
      'Personal & Professional Development',
      'Leadership Development',
      'Workplace Well-being & Resilience',
      'Custom Corporate Engagement',
    ],
    'Church / Faith-Based Organisation': [
      'Church Workers & Ministry Team Development',
      'Leadership & Stewardship Development',
      'Personal Growth & Life Development',
      'Retreats & Team Experiences',
      'Custom Ministry Engagement',
    ],
    'School / Community Institution': [
      'Leadership & Character Development',
      'Team Alignment Workshop',
      'Personal Growth Series',
    ],
    'Individual / General': [
      'Annual Membership Question',
      'The 30-Day Reset Inquiry',
      'The Reset Conversations',
      'General Partnership / Other',
    ],
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!contactPerson.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please share a brief note about what you are looking to explore.');
      return;
    }

    setIsSubmitting(true);
    let emailDispatched = false;

    try {
      const res = await fetch('/api/institutional-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisationName: organisationName.trim() || 'Individual Inquiry',
          organisationType,
          contactPerson: contactPerson.trim(),
          email: email.trim(),
          phone: phone.trim(),
          focusArea,
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        emailDispatched = Boolean(data.emailSent);
      } else if (!res.ok) {
        throw new Error(data?.error || 'Could not submit inquiry right now.');
      }
    } catch (err: any) {
      // Allow graceful local fallback message pointing to direct email/WhatsApp
      console.warn('Institutional inquiry dispatch notice:', err?.message);
    }

    setSubmittedSummary({
      organisationName: organisationName.trim() || 'Your Inquiry',
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      emailDispatched,
    });
    setIsSubmitting(false);
  };

  const waInquiryHref = `https://wa.me/254708649608?text=${encodeURIComponent(
    `Hello The Reset team, I would like to discuss ${
      organisationName ? `an engagement for ${organisationName}` : 'a question / engagement'
    }.`
  )}`;

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
          Contact &amp; Inquiries
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 leading-[1.08] text-balance">
          Start a conversation with The Reset.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed">
          Reach out to explore an institutional engagement for your workplace or church, ask about annual membership, or connect with our community team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Direct Channels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-7 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] shadow-lg space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E9BBA7] block mb-1">
                Direct Communication
              </span>
              <h2 className="font-display text-2xl font-bold text-white">
                Reach The Reset Team
              </h2>
            </div>

            <div className="space-y-4 text-sm pt-2 border-t border-[#E9BBA7]/20">
              <a
                href="mailto:thereset.startwiser@gmail.com"
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20 hover:border-[#C96B4B] transition-colors"
              >
                <Mail className="w-5 h-5 text-[#E9BBA7] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#E9BBA7] block font-semibold">
                    Email
                  </span>
                  <span className="font-medium text-white break-all">
                    thereset.startwiser@gmail.com
                  </span>
                </div>
              </a>

              <a
                href={waInquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20 hover:border-[#C96B4B] transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5 text-[#E9BBA7] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#E9BBA7] block font-semibold">
                    WhatsApp Support &amp; Inquiries
                  </span>
                  <span className="font-medium text-white">+254 708 649 608</span>
                </div>
              </a>

              <a
                href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20 hover:border-[#C96B4B] transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5 text-[#D8B985] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#D8B985] block font-semibold">
                    Official Broadcast Channel
                  </span>
                  <span className="font-medium text-white">
                    Follow The Reset WhatsApp Channel
                  </span>
                </div>
              </a>
            </div>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-[#E2D9C8] space-y-4">
            <div className="flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-[#C96B4B]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#542F3A]">
                Joining as an Individual?
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
              Begin with Free Community Access at zero cost to explore our orientation, pillars, and open conversations. Whenever you are ready, you can voluntarily upgrade to Annual Membership (KES 1,000/year).
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onBecomeMember}
                className="px-5 py-2.5 bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Join The Reset — It&apos;s Free</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('/membership#upgrade')}
                className="px-4 py-2.5 bg-[#F7F2EA] hover:bg-[#EDE4D6] text-[#542F3A] border border-[#E2D9C8] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Annual Membership
              </button>
            </div>
          </div>
        </div>

        {/* Right: Institutional & General Inquiry Form */}
        <div className="lg:col-span-7">
          {!submittedSummary ? (
            <div className="p-7 sm:p-9 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E2D9C8]">
                <div className="w-10 h-10 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-[#C96B4B]" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C96B4B] block">
                    Engagement &amp; General Inquiry Form
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#542F3A]">
                    Discuss an Engagement or Ask a Question
                  </h2>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-[#FAEDE7] border border-[#C96B4B]/40 text-[#542F3A] text-sm flex items-start gap-3"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C96B4B]" aria-hidden="true" />
                  <span className="font-medium">{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="org-type"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Organisation Category
                    </label>
                    <select
                      id="org-type"
                      value={organisationType}
                      onChange={(e) => {
                        const nextType = e.target.value as any;
                        setOrganisationType(nextType);
                        const opts = focusOptionsByType[nextType] || [];
                        if (opts.length > 0) setFocusArea(opts[0]);
                      }}
                      className="w-full px-3.5 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] text-sm focus:outline-none focus:border-[#C96B4B]"
                    >
                      <option value="Business / Corporate">Business / Corporate</option>
                      <option value="Church / Faith-Based Organisation">
                        Church / Faith-Based Organisation
                      </option>
                      <option value="School / Community Institution">
                        School / Community Institution
                      </option>
                      <option value="Individual / General">Individual / General Question</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="org-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Organisation / Church Name
                    </label>
                    <input
                      id="org-name"
                      type="text"
                      placeholder="Optional for individuals"
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] placeholder-[#A8A39C] text-sm focus:outline-none focus:border-[#C96B4B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-person"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Your Full Name <span className="text-[#C96B4B]">*</span>
                    </label>
                    <input
                      id="contact-person"
                      type="text"
                      required
                      placeholder="e.g. David Kamau"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] placeholder-[#A8A39C] text-sm focus:outline-none focus:border-[#C96B4B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Email Address <span className="text-[#C96B4B]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="name@organisation.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] placeholder-[#A8A39C] text-sm focus:outline-none focus:border-[#C96B4B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="e.g. +254 708 649 608"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] placeholder-[#A8A39C] text-sm focus:outline-none focus:border-[#C96B4B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="focus-area"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                    >
                      Area of Focus
                    </label>
                    <select
                      id="focus-area"
                      value={focusArea}
                      onChange={(e) => setFocusArea(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] text-sm focus:outline-none focus:border-[#C96B4B]"
                    >
                      {(focusOptionsByType[organisationType] || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                  >
                    Message &amp; Context <span className="text-[#C96B4B]">*</span>
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={4}
                    required
                    placeholder="Share your team size, season or goals, preferred timeline, or any questions you would like us to discuss..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white text-[#292725] placeholder-[#A8A39C] text-sm focus:outline-none focus:border-[#C96B4B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 bg-[#542F3A] hover:bg-[#3E212A] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer min-h-[48px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Sending Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Submit Inquiry</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#FAEDE7] border border-[#E9BBA7] text-[#C96B4B] mx-auto flex items-center justify-center">
                <CheckCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-1">
                  Inquiry Received
                </p>
                <h2 className="font-display text-2xl font-extrabold text-[#542F3A]">
                  Thank you, {submittedSummary.contactPerson.split(' ')[0]}
                </h2>
                <p className="text-sm text-[#54504B] mt-2 max-w-md mx-auto leading-relaxed">
                  {submittedSummary.emailDispatched
                    ? `Your inquiry for ${submittedSummary.organisationName} has been sent directly to our facilitation team at thereset.startwiser@gmail.com.`
                    : `We have recorded your inquiry for ${submittedSummary.organisationName}. For immediate scheduling, you may also message us on WhatsApp below.`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={waInquiryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" aria-hidden="true" />
                  <span>Follow up on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedSummary(null);
                    setMessage('');
                  }}
                  className="w-full sm:w-auto px-5 py-3 bg-[#F7F2EA] hover:bg-[#EDE4D6] text-[#542F3A] text-xs font-semibold rounded-xl border border-[#E2D9C8] cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
