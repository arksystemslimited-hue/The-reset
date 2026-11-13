import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FaqItem[] = [
    {
      question: 'What is The Reset?',
      answer:
        'The Reset is a personal growth and development community that creates opportunities for people to reflect, learn, develop, build meaningful connections, and make intentional progress in their lives across four pillars: GROW, DISCOVER, CONNECT, and MOVE.',
    },
    {
      question: 'Do I have to pay to join The Reset?',
      answer:
        'No. Free Community Access is open to everyone at zero cost. When you register for free, you receive your welcome and orientation journey, an introduction to the four pillars (GROW, DISCOVER, CONNECT, MOVE), selected open conversations, The Commons essays, and introductory MyReset access.',
    },
    {
      question: 'How is Free Community Access different from Annual Membership (KES 1,000/year)?',
      answer:
        'Free Community Access lets you experience The Reset first with zero payment required. When you are ready, Annual Membership (KES 1,000/year) is a voluntary upgrade that gives official annual member status, one annual participation entitlement in the flagship 30-Day Reset programme, full MyReset member benefits, selected member learning sessions, and eligible workshop discounts.',
    },
    {
      question: 'Is the 30-Day Reset an extra KES 1,000 payment?',
      answer:
        'No. Participation in one annual cohort of The 30-Day Reset is included within your voluntary KES 1,000 Annual Membership.',
    },
    {
      question: 'What is MyReset?',
      answer:
        'MyReset is The Reset’s digital personal development workspace (accessible at /companion), designed around ongoing reflection, planning, daily next-step tracking, weekly reviews, and continued progress—starting with introductory access for free participants.',
    },
    {
      question: 'What are The Reset Conversations and The Ship of Theseus series?',
      answer:
        'The Reset Conversations create room for honest dialogue on meaningful questions. Our ongoing Identity series, The Ship of Theseus, explores personal identity, continuity, seasons of transition, and remaining grounded—drawing from philosophy, lived experience, practical reflection, and Scripture.',
    },
    {
      question: 'Do you work with corporates, churches, and organisations?',
      answer:
        'Yes. Through The Reset | Organisational Development & Learning, we partner with businesses and corporates (team alignment, personal/professional development, leadership, and workplace resilience) as well as churches and faith-based organisations (ministry team development, leadership & stewardship, personal growth, and retreats).',
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2D9C8] scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
            <HelpCircle className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
            <span>Common Questions</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#542F3A] tracking-tight mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-[#54504B] text-sm sm:text-base">
            Clear answers about The Reset annual membership, programmes, conversations, and institutional services.
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] overflow-hidden transition-all duration-200 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C96B4B]"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-base sm:text-lg font-bold text-[#542F3A] leading-snug">
                    {faq.question}
                  </span>
                  <div className={`p-1.5 rounded-xl border border-[#E2D9C8] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 bg-[#C96B4B] text-white border-[#C96B4B]' : 'bg-white text-[#542F3A]'}`}>
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-3 text-xs sm:text-sm text-[#54504B] leading-relaxed border-t border-[#E2D9C8]/60 bg-white">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
