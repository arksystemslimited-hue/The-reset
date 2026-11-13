import React, { useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { updatePageSeo } from '../utils/seo';

interface FaqPageProps {
  onNavigateHome: () => void;
  onNavigateRegister: () => void;
  onNavigatePage: (path: string) => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({
  onNavigateRegister,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Frequently Asked Questions | The Reset',
      description:
        'Answers about The Reset annual membership (KES 1,000/year), the flagship 30-Day Reset programme, MyReset, Conversations, and organisational services.',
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
      a: 'The Reset is a personal growth and development community that brings people together to reflect, learn, develop, build meaningful connections, and make intentional progress across four pillars: GROW, DISCOVER, CONNECT, and MOVE.',
    },
    {
      q: 'Do I have to pay to join The Reset?',
      a: 'No. Anyone can join The Reset through Free Community Access at zero cost. Registration requires no payment and unlocks your welcome and orientation journey, introduction to the four pillars (GROW, DISCOVER, CONNECT, MOVE), selected open conversations, The Commons, and introductory access to MyReset.',
    },
    {
      q: 'How is Free Community Access different from Annual Membership (KES 1,000/year)?',
      a: 'Free Community Access lets you discover our philosophy, explore introductory experiences, and get oriented without financial commitment. Annual Membership (KES 1,000 per year) is a voluntary upgrade that grants official annual member status, one annual participation entitlement in the flagship 30-Day Reset programme, full MyReset annual member benefits, selected member learning experiences, and eligible discounts on specialist workshops.',
    },
    {
      q: 'Do I pay separately for the 30-Day Reset programme?',
      a: 'No. Your annual participation entitlement in the flagship 30-Day Reset programme is included in the voluntary KES 1,000 Annual Membership.',
    },
    {
      q: 'What does the 30-Day Reset cover?',
      a: 'It follows four stages: REFLECT (review experiences and self-awareness), REBUILD (practical and financial foundations including budgeting, saving, debt management, and planning), RESTORE (health, routines, rest, and sustainable habits), and REALIGN (priorities, intentional decisions, and a practical 90-day continuity plan).',
    },
    {
      q: 'How does voluntary Annual Membership payment and verification work?',
      a: 'When you choose to upgrade from Free Community Access on the Membership page (/membership#upgrade) or inside your MyReset Account, you send KES 1,000 via M-Pesa Paybill (Business Number: 542542, Account: 02407742106150) and submit your M-Pesa confirmation code. Your payment is verified by our team before activating Annual Member status—and your free community access remains active throughout.',
    },
    {
      q: 'How do organisations or churches inquire about institutional services?',
      a: 'Visit our Organisational Services page (/institutional) or Contact page (/contact) to submit an institutional engagement inquiry tailored to your corporate team, church ministry workers, or congregation.',
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="max-w-2xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <HelpCircle className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
          <span>Help &amp; Answers</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4">
          Frequently Asked Questions
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed">
          Clear information about The Reset annual membership, programmes, digital environment, and institutional work.
        </p>
      </div>

      <div className="space-y-4 mb-14">
        {faqs.map((faq) => (
          <div
            key={faq.q}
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
          Reach out directly to our team via WhatsApp or email. We are glad to assist.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="https://wa.me/254708649608"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 bg-[#3E212A] hover:bg-[#2E171E] border border-[#E9BBA7]/30 text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#E9BBA7]" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
          <button
            onClick={onNavigateRegister}
            type="button"
            className="w-full sm:w-auto px-6 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Join The Reset — It&apos;s Free
          </button>
        </div>
      </div>
    </div>
  );
};
