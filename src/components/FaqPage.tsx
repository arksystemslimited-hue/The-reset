import React, { useEffect } from 'react';
import {
  HelpCircle,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Calendar,
  BookOpen,
} from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { updatePageSeo } from '../utils/seo';

interface FaqPageProps {
  onNavigateHome: () => void;
  onNavigateRegister: () => void;
  onNavigatePage: (path: string) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({
  onNavigateHome,
  onNavigateRegister,
  onNavigatePage,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Frequently Asked Questions & Participation Details | The Reset',
      description:
        'Complete answers about The Reset community, the 30-Day Reset flagship programme, KES 1,000 fee, schedule, and participation.',
      canonicalUrl: 'https://thereset.co.ke/faq',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'FAQs', url: 'https://thereset.co.ke/faq' },
      ],
    });
  }, []);

  const faqs = [
    {
      q: 'What is The Reset?',
      a: 'The Reset is a personal growth community that brings individuals together through meaningful experiences, practical learning, and intentional action across Grow, Discover, Connect, and Move.',
    },
    {
      q: 'What is the 30-Day Reset flagship programme?',
      a: 'It is our annual 30-day guided cohort starting 15 November 2026. Over four weekly stages (Reflect, Rebuild, Restore, Realign), participants unpack their year, organize finances and health, and build an actionable 90-day plan for the year ahead.',
    },
    {
      q: 'What does the KES 1,000 fee include?',
      a: 'Access to the full 30-day guided virtual programme, daily prompts, the comprehensive participant reflection workbook, guest learning sessions, and access to peer accountability circles.',
    },
    {
      q: 'How does payment work?',
      a: 'Payment is completed via Lipa Na M-Pesa Paybill (Business Number: 542542, Account: 02407742106150, Amount: KES 1,000). Once reserved, instructions are displayed instantly and sent to your email.',
    },
    {
      q: 'Is The Reset only for people in Kenya?',
      a: 'While our primary operations and M-Pesa payments are grounded in Kenya (East Africa), all programme prompts, reflection materials, and community circles are fully virtual and open to international participants.',
    },
    {
      q: 'What if I fall behind during the 30 days?',
      a: 'The Reset is founded on the principle of "continuity over perfection." Missing a day brings zero guilt or disqualification. All prompts and workbook exercises remain accessible in your My Reset workspace.',
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="max-w-2xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <HelpCircle className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>Help &amp; Answers</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4">
          Frequently Asked Questions
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed">
          Everything you need to know about The Reset community, membership, and our flagship 30-Day experience.
        </p>
      </div>

      <div className="space-y-4 mb-14">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="p-6 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs space-y-2"
          >
            <h2 className="font-display text-lg font-bold text-[#542F3A]">
              {faq.q}
            </h2>
            <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
              {faq.a}
            </p>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-[#542F3A] text-white text-center shadow-lg">
        <h3 className="font-display text-2xl font-bold text-white mb-2">
          Still have questions?
        </h3>
        <p className="text-[#E9BBA7] text-sm max-w-md mx-auto mb-6">
          Reach out directly to our team via WhatsApp or email. We are happy to help.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="https://wa.me/254708649608"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <WhatsAppIcon className="w-4 h-4 text-white" />
            <span>Chat on WhatsApp</span>
          </a>
          <button
            onClick={onNavigateRegister}
            type="button"
            className="w-full sm:w-auto px-6 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Reserve Your Spot
          </button>
        </div>
      </div>
    </div>
  );
};
