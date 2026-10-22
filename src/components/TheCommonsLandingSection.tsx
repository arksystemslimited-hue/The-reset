import React, { useState } from 'react';
import {
  BookOpen,
  Tv,
  Headphones,
  Compass,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Users,
  Calendar,
} from 'lucide-react';

interface TheCommonsLandingSectionProps {
  onExploreClick: () => void;
}

export const TheCommonsLandingSection: React.FC<TheCommonsLandingSectionProps> = ({ onExploreClick }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'watch' | 'listen' | 'read' | 'explore'>('all');

  const sampleResources = [
    {
      id: '1',
      title: 'The Art of Slowing Down in a Fast World',
      type: 'watch',
      author: 'Carl Honoré · TED Talk',
      tag: 'Reflection',
      quote: 'Changed how I view rest from a reward to a requirement.',
      coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '2',
      title: 'The Psychology of Money & Building a 90-Day Cash Buffer',
      type: 'listen',
      author: 'Morgan Housel with Tim Ferriss',
      tag: 'Financial Freedom',
      quote: 'Removes shame around personal spending and focuses on quiet peace of mind.',
      coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '3',
      title: 'Essentialism: The Disciplined Pursuit of Less',
      type: 'read',
      author: 'Greg McKeown',
      tag: 'Clarity & Focus',
      quote: 'Read this right before starting your 90-day plan.',
      coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: '4',
      title: 'The 90-Day Personal Operating Canvas',
      type: 'explore',
      author: 'The Reset Framework Labs',
      tag: 'Quarterly Goals',
      quote: 'Our team companion workbook digitized into an actionable Notion board.',
      coverImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const filtered = sampleResources.filter((r) => activeTab === 'all' || r.type === activeTab);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-stone-200/90">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFCCB] text-[#193B2B] text-xs font-bold uppercase tracking-wider mb-3">
            <BookOpen className="w-3.5 h-3.5 text-[#193B2B]" />
            <span>The Commons</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-3 text-balance">
            Ideas, stories &amp; tools to fuel your reset.
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed text-balance">
            A visual, member-curated library of books, podcast episodes, documentaries, and operating templates to expand your thinking.
          </p>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center justify-center gap-1.5 p-1 rounded-2xl bg-stone-100 max-w-fit mx-auto mb-8 border border-stone-200/70 overflow-x-auto">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'watch', label: 'Watch', icon: Tv },
            { id: 'listen', label: 'Listen', icon: Headphones },
            { id: 'read', label: 'Read', icon: BookOpen },
            { id: 'explore', label: 'Explore', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#193B2B] text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
                }`}
              >
                {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#A3E635]' : 'text-stone-400'}`} />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Visual Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#FAF9F6] border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all overflow-hidden flex flex-col justify-between group"
            >
              <div className="aspect-video w-full bg-stone-100 overflow-hidden relative">
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-md">
                  {item.type}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-stone-500 block mb-1">
                    {item.tag} · {item.author}
                  </span>
                  <h4 className="font-display text-sm font-bold text-[#151817] leading-snug line-clamp-2 mb-2">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-stone-600 italic line-clamp-2 bg-white p-2 rounded-lg border border-stone-200/60 mb-3">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onExploreClick}
                  className="text-[11px] font-bold text-[#193B2B] hover:underline flex items-center gap-1 cursor-pointer pt-2 border-t border-stone-200/60"
                >
                  <span>Explore in Companion</span>
                  <ArrowRight className="w-3 h-3 text-[#193B2B]" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Callout Footer */}
        <div className="text-center">
          <button
            onClick={onExploreClick}
            type="button"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer active:scale-[0.98]"
          >
            <span>Browse Full Library in The Commons</span>
            <ArrowRight className="w-4 h-4 text-[#A3E635]" />
          </button>
        </div>
      </div>
    </section>
  );
};
