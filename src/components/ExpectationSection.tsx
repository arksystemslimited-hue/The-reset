import React from 'react';
import { Target, MessageSquare, BookOpen, Users, CalendarCheck } from 'lucide-react';

export const ExpectationSection: React.FC = () => {
  const features = [
    {
      title: 'Daily reflection prompts and practical activities',
      description: 'Bite-sized, thoughtful daily actions that fit your schedule without overwhelm.',
      icon: CalendarCheck,
    },
    {
      title: 'A participant workbook',
      description: 'Your personal guided journal to capture insights, exercises, and your strategic roadmap.',
      icon: BookOpen,
    },
    {
      title: 'Guided conversations and periodic group check-ins',
      description: 'Structured sessions to unpack patterns, test assumptions, and share perspective.',
      icon: MessageSquare,
    },
    {
      title: 'A supportive community and accountability',
      description: 'Stay committed alongside peers who are also dedicating intentional time to their direction.',
      icon: Users,
    },
  ];

  return (
    <section
      id="experience"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F4EFEB]/50 border-t border-stone-200/80 scroll-mt-20"
    >
      <div className="max-w-2xl mx-auto">
        {/* Section Kicker */}
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2F5D47] mb-4">
          <Target className="w-4 h-4" aria-hidden="true" />
          <span>The Experience</span>
        </div>

        {/* Section Title */}
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-4 leading-snug">
          What to Expect
        </h2>

        <p className="text-base sm:text-lg text-[#363E3B] mb-8 leading-relaxed">
          A guided 30-day virtual experience featuring:
        </p>

        {/* 2x2 Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-shadow duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-stone-200/90 text-[#1B3629] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-stone-900 mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Intended Outcome Box (Replaced thick left accent border with refined editorial framing) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs relative overflow-hidden">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs uppercase tracking-[0.18em] font-bold text-[#1B3629] mb-2">
            <span>The Intended Outcome</span>
          </div>
          <p className="text-sm sm:text-base text-stone-800 font-medium leading-relaxed font-serif">
            The goal is to leave with clearer priorities, lessons from the year, and a practical plan for moving forward.
          </p>
        </div>
      </div>
    </section>
  );
};
