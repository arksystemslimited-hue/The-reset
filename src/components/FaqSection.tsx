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
        'The Reset is a personal growth community that brings individuals together through meaningful experiences, practical learning, and intentional action. While our flagship 30-Day Reset runs annually starting 15 November, our community gathers year-round through reading circles, topical communities, and peer accountability.',
    },
    {
      question: 'How is The Reset different from conventional courses or wellness apps?',
      answer:
        'The Reset does not position people as broken individuals who need fixing. We reject shame-based marketing and hyper-rigid regimes. We provide thoughtful, grounded frameworks for self-awareness, financial wellbeing, sustainable vitality, and quarterly continuity.',
    },
    {
      question: 'What does the KES 1,000 fee for the 30-Day Reset include?',
      answer:
        'Full participation in the 30-day guided virtual cohort, the comprehensive participant reflection workbook, practical learning sessions, and access to peer accountability circles.',
    },
    {
      question: 'Can I participate if my year was difficult or unproductive?',
      answer:
        'Yes, absolutely. The Reset is about learning from your actual experiences, not presenting a curated highlight reel. Setbacks, transitions, and unfinished plans often provide the deepest clarity.',
    },
    {
      question: 'What are the Four Pillars of The Reset?',
      answer:
        'Our platform is built around four interconnected dimensions: GROW (personal development, health, financial wellbeing), DISCOVER (books, workshops, exploration), CONNECT (communities, circles, accountability), and MOVE (goals, practical plans, 90-day progress).',
    },
    {
      question: 'How do I access the member experience (My Reset)?',
      answer:
        'All registered members can access My Reset directly from the website header or by visiting /companion. It provides your personal reflection space, joined circles, goal tracking, and community access.',
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8] scroll-mt-20">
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
            Clear, honest answers about The Reset community and our flagship guided experiences.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-white border border-[#E2D9C8] overflow-hidden transition-all duration-200 shadow-2xs"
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
                  <div className={`p-1.5 rounded-xl bg-[#F7F2EA] text-[#542F3A] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 bg-[#C96B4B] text-white' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-[#54504B] leading-relaxed border-t border-[#E2D9C8]/40">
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
