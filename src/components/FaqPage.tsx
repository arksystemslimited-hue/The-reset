import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CreditCard,
  Calendar,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';

interface FaqPageProps {
  onNavigateHome: () => void;
  onNavigateRegister: () => void;
  onNavigatePage: (path: string) => void;
}

interface FaqItem {
  id: string;
  category: 'Programme & Format' | 'Registration & Payment' | 'Privacy & Community' | 'Continuity & 90 Days';
  question: string;
  answer: string;
  details?: string[];
}

export const FaqPage: React.FC<FaqPageProps> = ({
  onNavigateHome,
  onNavigateRegister,
  onNavigatePage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(['faq-1', 'faq-2']);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const faqs: FaqItem[] = [
    {
      id: 'faq-1',
      category: 'Programme & Format',
      question: 'What is The Reset, and who is it designed for?',
      answer:
        'The Reset is a guided 30-day personal growth and life realignment platform with a 90-day continuity framework. It is created for thoughtful professionals, founders, leaders, and creators who want to step back from everyday busyness, reflect honestly on their year, eliminate friction, and set grounded, sustainable goals for the year ahead.',
    },
    {
      id: 'faq-2',
      category: 'Programme & Format',
      question: 'When does the upcoming cohort start, and what is the schedule?',
      answer:
        'The upcoming cohort (The Reset: Q4 Edition) begins on Sunday, 15 November 2026 and runs through 15 December 2026. Daily exercises are self-paced (taking 15–20 minutes), and cohort alignment circles occur virtually on Sunday evenings (WAT/EAT) with recordings available for asynchronous viewing.',
    },
    {
      id: 'faq-3',
      category: 'Programme & Format',
      question: 'What are the four stages of The Reset?',
      answer:
        'The programme progresses through four structured weekly stages: Stage 1: REFLECT (honestly assessing your year without guilt); Stage 2: REBUILD (designing keystone habits and daily anchor routines); Stage 3: RESTORE (re-establishing physical rest and financial peace of mind); and Stage 4: REALIGN (crafting your 90-day personal continuity plan).',
    },
    {
      id: 'faq-4',
      category: 'Registration & Payment',
      question: 'How much does The Reset cost, and what does it include?',
      answer:
        'The total investment for the complete 30-day experience is KSh 1,000 (approximately $10 USD). This includes the digital participant workbook (48 pages), full access to the My Reset digital workspace, weekly alignment circles, and entry to The Commons library.',
    },
    {
      id: 'faq-5',
      category: 'Registration & Payment',
      question: 'How do I pay via M-Pesa in Kenya or East Africa?',
      answer:
        'You can pay instantly via M-Pesa using our verified Paybill details: Paybill Number 542542, Account Number 02407742106150, Amount KSh 1,000. Once you submit the registration form and complete your transaction, you will receive an immediate confirmation email and access link.',
      details: [
        'Paybill Number: 542542',
        'Account Number: 02407742106150',
        'Amount: KSh 1,000',
        'WhatsApp confirmation line: +254 722 161 957',
      ],
    },
    {
      id: 'faq-6',
      category: 'Privacy & Community',
      question: 'Do I have to share my private journal entries or financial numbers?',
      answer:
        'No. Your personal reflections, financial audit numbers, and private goals remain completely confidential inside your own password-protected My Reset space. In community circles and gatherings, you only share what you consciously choose to share. We practice strict psychological safety and zero forced exposure.',
    },
    {
      id: 'faq-7',
      category: 'Privacy & Community',
      question: 'How do the Accountability Circles work?',
      answer:
        'Accountability Circles are voluntary small groups of 4 to 8 participants with similar goals (e.g., founders, financial reset, morning vitality). Circles check in weekly to share their chosen Next Steps and offer gentle encouragement. You can also participate completely independently if you prefer a self-paced solo track.',
    },
    {
      id: 'faq-8',
      category: 'Continuity & 90 Days',
      question: 'What happens after the 30 days are finished?',
      answer:
        'The 30 days culminate in your 90-Day Personal Continuity Plan. You continue to have access to your My Reset dashboard, habit tracker, and community circles throughout the first quarter of the new year, ensuring that your December clarity turns into steady January, February, and March execution.',
    },
    {
      id: 'faq-9',
      category: 'Continuity & 90 Days',
      question: 'Can teams or organizations enroll together?',
      answer:
        'Yes. We offer Team Cohort Tracks where departments, leadership teams, or community boards can experience The Reset together with a shared team charter, collaborative alignment sessions, and collective 90-day priorities.',
    },
  ];

  useEffect(() => {
    updatePageSeo({
      title: 'Frequently Asked Questions | The Reset',
      description:
        'Find factual answers to common questions about The Reset programme, cohort dates, registration fees, M-Pesa payment, accountability circles, and data privacy.',
      canonicalUrl: 'https://thereset.co.ke/faq',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'FAQ', url: 'https://thereset.co.ke/faq' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    });
  }, []);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const categories = [
    'All',
    'Programme & Format',
    'Registration & Payment',
    'Privacy & Community',
    'Continuity & 90 Days',
  ];

  const filteredFaqs = faqs.filter((f) => {
    const matchesCategory =
      selectedCategory === 'All' || f.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#151817]">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <ol className="flex items-center gap-2 text-xs text-stone-500 font-medium">
          <li>
            <button
              onClick={onNavigateHome}
              type="button"
              className="hover:text-[#193B2B] transition-colors cursor-pointer"
            >
              Home
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </li>
          <li aria-current="page" className="text-stone-900 font-semibold">
            FAQs
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFCCB] border border-[#A3E635]/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#193B2B]">
            Questions &amp; Direct Answers
          </span>
        </div>

        {/* Primary H1 */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#151817] leading-[1.15] max-w-4xl mx-auto mb-4 text-balance">
          Frequently Asked Questions About The Reset
        </h1>

        <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto font-normal leading-relaxed">
          Clear, factual answers regarding programme format, cohort start dates, investment, M-Pesa payment,
          community circles, and privacy policies.
        </p>

        {/* Search & Category Filter */}
        <div className="mt-8 max-w-2xl mx-auto space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. price, M-Pesa, schedule, privacy)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-stone-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#193B2B] shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#193B2B] text-white shadow-2xs font-semibold'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* FAQ Accordion List */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-4">
        {filteredFaqs.map((faq) => {
          const isOpen = openIds.includes(faq.id);
          return (
            <div
              key={faq.id}
              className="rounded-2xl bg-white border border-stone-200/90 shadow-2xs overflow-hidden transition-all"
            >
              <button
                type="button"
                onClick={() => toggleFaq(faq.id)}
                className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer hover:bg-stone-50/60 transition-colors"
                aria-expanded={isOpen}
              >
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#193B2B] bg-[#ECFCCB] px-2 py-0.5 rounded-md inline-block mb-1.5">
                    {faq.category}
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-bold text-stone-900 leading-snug">
                    {faq.question}
                  </h2>
                </div>
                <div className="p-1 rounded-lg bg-stone-100 text-stone-600 shrink-0 mt-1">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-stone-700 leading-relaxed font-normal border-t border-stone-100 animate-in fade-in duration-200">
                  <p>{faq.answer}</p>
                  {faq.details && (
                    <ul className="mt-3 space-y-1.5 p-3 rounded-xl bg-[#FAF9F6] border border-stone-200/80 text-xs text-stone-800 font-mono">
                      {faq.details.map((d, dIdx) => (
                        <li key={dIdx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#193B2B]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredFaqs.length === 0 && (
          <div className="p-10 text-center bg-white rounded-3xl border border-stone-200">
            <HelpCircle className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            <p className="font-bold text-stone-800">No matching questions found</p>
            <p className="text-xs text-stone-500 mt-1">Try another search term or ask us directly on WhatsApp.</p>
          </div>
        )}

        {/* Still Have Questions Box */}
        <div className="mt-12 p-8 rounded-3xl bg-[#FAF8F5] border border-stone-200 text-center space-y-3">
          <h3 className="font-display text-xl font-bold text-stone-900">Still have a question?</h3>
          <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
            Our facilitator team is available directly via WhatsApp or email to answer any specific questions about
            your participation.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://wa.me/254722161957?text=Hi%2C%20I%20have%20a%20question%20about%20The%20Reset."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-2 shadow-2xs"
            >
              <span>Ask on WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onNavigateRegister}
              type="button"
              className="px-5 py-2.5 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-2 shadow-2xs cursor-pointer"
            >
              <span>Reserve Spot for KSh 1,000</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
