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
        'A guided 30-day experience to reflect on your year, learn from your experiences, strengthen your personal and financial wellbeing, and prepare for the year ahead.',
    },
    {
      question: 'Who should join?',
      answer:
        'Anyone who wants to grow intentionally, learn from the year they’ve lived, improve their everyday habits, and approach the next year with greater clarity.',
    },
    {
      question: 'Do I need to have achieved my goals this year?',
      answer:
        'No. The Reset is about learning from your actual experiences, not presenting a perfect year. Both successes and setbacks can offer useful lessons.',
    },
    {
      question: 'What does the KSh 1,000 fee include?',
      answer:
        'Participation in the full 30-day guided virtual experience and the complete participant workbook.',
    },
    {
      question: 'Will there be expert sessions?',
      answer:
        'The programme is designed to include practical learning on financial wellbeing and health, with relevant guest contributors as confirmed.',
    },
    {
      question: 'Is the programme virtual?',
      answer:
        'Yes. The experience is delivered online. Daily prompts, workbook materials, and group check-ins are accessible from anywhere via your phone or laptop.',
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF8F5] border-t border-stone-200 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-3">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-3">
            Common Questions
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Clear, honest answers to help you decide if The Reset is right for you.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-white border border-stone-200/90 overflow-hidden transition-all duration-200 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3629]"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-base sm:text-lg font-bold text-stone-900 leading-snug">
                    {faq.question}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full bg-[#FAF8F5] border border-stone-200 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 bg-[#1B3629] text-white border-[#1B3629]' : 'text-stone-500'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-sm sm:text-base text-stone-600 leading-relaxed border-t border-stone-100">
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
