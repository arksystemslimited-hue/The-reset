import React, { useState, useEffect } from 'react';
import {
  CommonsResourceItem,
  CommonsCollection,
  ResourceType,
  CommunityCategory,
} from '../../types/companion';
import {
  getCommonsResources,
  getCommonsCollections,
  toggleBookmarkResource,
  shareResource,
} from '../../services/commonsService';
import {
  Tv,
  Headphones,
  BookOpen,
  Compass,
  Bookmark,
  Share2,
  ExternalLink,
  Plus,
  Search,
  Filter,
  Check,
  X,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface TheCommonsViewProps {
  userId: string;
  userName: string;
  userEmail: string;
}

export const TheCommonsView: React.FC<TheCommonsViewProps> = ({
  userId,
  userName,
}) => {
  const [resources, setResources] = useState<CommonsResourceItem[]>([]);
  const [collections, setCollections] = useState<CommonsCollection[]>([]);
  const [activeType, setActiveType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState<CommonsResourceItem | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // New Resource Form
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ResourceType>('watch');
  const [newUrl, setNewUrl] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newRecommendation, setNewRecommendation] = useState('');
  const [newCategory, setNewCategory] = useState<CommunityCategory>('Growth Circle');
  const [newCover, setNewCover] = useState('');
  const [newTags, setNewTags] = useState('Reflection, Clarity');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCommons();
  }, [userId]);

  const loadCommons = async () => {
    const [resList, colList] = await Promise.all([
      getCommonsResources(userId),
      getCommonsCollections(),
    ]);
    setResources(resList);
    setCollections(colList);
  };

  const handleToggleBookmark = async (resourceId: string) => {
    const updated = await toggleBookmarkResource(resourceId, userId);
    setResources(updated);
    if (selectedResource && selectedResource.id === resourceId) {
      setSelectedResource((prev) => (prev ? { ...prev, isBookmarked: !prev.isBookmarked } : null));
    }
  };

  const handleShareSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    setSubmitting(true);
    try {
      await shareResource({
        title: newTitle.trim(),
        type: newType,
        sourceUrl: newUrl.trim(),
        authorOrCreator: newAuthor.trim() || undefined,
        shortDescription: newDescription.trim(),
        recommendation: newRecommendation.trim(),
        tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
        category: newCategory,
        coverImage: newCover.trim() || undefined,
        submittedByUserId: userId,
        submittedByName: userName,
      });
      await loadCommons();
      setShareModalOpen(false);
      setNewTitle('');
      setNewUrl('');
      setNewAuthor('');
      setNewDescription('');
      setNewRecommendation('');
      setNewCover('');
      setNotice('Thank you! Your resource recommendation is now live in The Commons.');
      setTimeout(() => setNotice(null), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered list
  const filtered = resources.filter((item) => {
    const matchesType = activeType === 'all' || item.type === activeType;
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesQuery =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.authorOrCreator && item.authorOrCreator.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesCat && matchesQuery;
  });

  const getTypeIcon = (type: ResourceType) => {
    switch (type) {
      case 'watch':
        return <Tv className="w-3.5 h-3.5" />;
      case 'listen':
        return <Headphones className="w-3.5 h-3.5" />;
      case 'read':
        return <BookOpen className="w-3.5 h-3.5" />;
      case 'explore':
        return <Compass className="w-3.5 h-3.5" />;
    }
  };

  const getTypeColor = (type: ResourceType) => {
    switch (type) {
      case 'watch':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'listen':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'read':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'explore':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Commons Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#542F3A] bg-[#542F3A]/10 px-2.5 py-0.5 rounded-md">
              The Commons
            </span>
            <span className="text-xs text-stone-500">Shared Curated Library</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A] tracking-tight">
            Discover Ideas That Change Direction
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
            Watch, listen, read, and explore handpicked resources recommended by cohort members and facilitators.
          </p>
        </div>

        <button
          onClick={() => setShareModalOpen(true)}
          type="button"
          className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer flex items-center gap-2 shrink-0 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Share a Resource</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-[#542F3A] text-white text-xs sm:text-sm flex items-center gap-2.5 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-[#D8B985] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Curated Stage Collections Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-serif text-sm font-bold text-[#542F3A] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#542F3A]" />
            <span>Curated Collections</span>
          </h4>
          <span className="text-[11px] text-stone-500 font-medium">Stage &amp; Topic Guides</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {collections.map((col) => (
            <div
              key={col.id}
              className="p-3.5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:border-[#542F3A]/40 transition-colors flex items-center gap-3"
            >
              <img
                src={col.coverImage}
                alt={col.title}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="overflow-hidden">
                <h5 className="font-serif text-xs font-bold text-[#292725] truncate leading-tight">
                  {col.title}
                </h5>
                <p className="text-[10px] text-stone-500 truncate mt-0.5">{col.category}</p>
                <span className="text-[10px] font-bold text-[#C96B4B]">
                  {col.itemCount} items
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
        {/* Type Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-stone-200/60 border border-stone-200/90 overflow-x-auto">
          {[
            { id: 'all', label: 'All Items' },
            { id: 'watch', label: 'Watch', icon: Tv },
            { id: 'listen', label: 'Listen', icon: Headphones },
            { id: 'read', label: 'Read', icon: BookOpen },
            { id: 'explore', label: 'Explore', icon: Compass },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveType(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#542F3A] text-white shadow-xs'
                    : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
                }`}
              >
                {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#D8B985]' : 'text-stone-500'}`} />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ideas, topics, authors..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>
      </div>

      {/* Resources Visual Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all overflow-hidden flex flex-col justify-between group"
          >
            {/* 16:9 Visual Cover */}
            <div className="relative aspect-video w-full bg-stone-100 overflow-hidden">
              {item.coverImage ? (
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full bg-[#542F3A] flex items-center justify-center text-[#F7F2EA]">
                  {getTypeIcon(item.type)}
                </div>
              )}

              {/* Type Chip */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1 backdrop-blur-md ${getTypeColor(
                    item.type
                  )}`}
                >
                  {getTypeIcon(item.type)}
                  <span>{item.type}</span>
                </span>
              </div>

              {/* Bookmark Button */}
              <button
                type="button"
                onClick={() => handleToggleBookmark(item.id)}
                className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-md transition-colors cursor-pointer ${
                  item.isBookmarked
                    ? 'bg-[#542F3A] text-[#D8B985]'
                    : 'bg-black/40 text-white hover:bg-black/60'
                }`}
                title={item.isBookmarked ? 'Saved to bookmarks' : 'Save for later'}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>

            {/* Content Details */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[10px] text-stone-500 mb-1">
                  <span>{item.category}</span>
                  {item.authorOrCreator && (
                    <>
                      <span>•</span>
                      <span className="truncate">{item.authorOrCreator}</span>
                    </>
                  )}
                </div>

                <h4 className="font-serif text-base font-bold text-[#542F3A] leading-snug line-clamp-2 mb-1.5">
                  {item.title}
                </h4>

                <p className="text-xs text-stone-600 line-clamp-2 font-normal leading-relaxed mb-3">
                  {item.shortDescription}
                </p>

                {/* Member Recommendation Quote */}
                <div className="p-2.5 rounded-xl bg-[#F7F2EA] border border-stone-200/70 mb-3">
                  <p className="text-[11px] text-stone-700 italic line-clamp-2">
                    &ldquo;{item.recommendation}&rdquo;
                  </p>
                  <p className="text-[9px] text-stone-500 mt-1 font-medium">
                    — {item.submittedByName}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedResource(item)}
                  className="text-xs font-bold text-[#C96B4B] hover:text-[#B05537] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C96B4B]" />
                </button>

                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-[11px] font-semibold text-stone-700 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3 h-3 text-stone-400" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-white border border-stone-200">
          <BookOpen className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <h4 className="font-display text-base font-bold text-stone-700">No resources found</h4>
          <p className="text-xs text-stone-500 mt-1">Try adjusting your filters or share the first resource on this topic.</p>
        </div>
      )}

      {/* DETAIL MODAL / DRAWER */}
      {selectedResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-[#FAF9F6] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${getTypeColor(
                  selectedResource.type
                )}`}
              >
                {getTypeIcon(selectedResource.type)}
                <span>{selectedResource.type}</span>
              </span>

              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedResource.coverImage && (
              <div className="aspect-video w-full rounded-2xl overflow-hidden mb-4 border border-stone-200">
                <img
                  src={selectedResource.coverImage}
                  alt={selectedResource.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <h3 className="font-display text-xl sm:text-2xl font-bold mb-1">
              {selectedResource.title}
            </h3>

            {selectedResource.authorOrCreator && (
              <p className="text-xs font-semibold text-stone-500 mb-3">
                By {selectedResource.authorOrCreator}
              </p>
            )}

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
              {selectedResource.shortDescription}
            </p>

            <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-2xs mb-5">
              <span className="text-[10px] uppercase font-bold text-[#C96B4B] tracking-wider block mb-1">
                Member Recommendation Note
              </span>
              <p className="text-xs text-stone-800 italic leading-relaxed">
                &ldquo;{selectedResource.recommendation}&rdquo;
              </p>
              <p className="text-[11px] text-stone-500 mt-2 font-medium">
                Recommended by {selectedResource.submittedByName}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-6">
              {selectedResource.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-stone-200/70 text-stone-600 text-[10px] font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleToggleBookmark(selectedResource.id)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                  selectedResource.isBookmarked
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-stone-300 bg-white text-stone-700'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
                <span>{selectedResource.isBookmarked ? 'Bookmarked' : 'Save for Later'}</span>
              </button>

              <a
                href={selectedResource.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Open Resource</span>
                <ExternalLink className="w-3.5 h-3.5 text-white" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SHARE A RESOURCE MODAL */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleShareSubmit}
            className="w-full max-w-lg bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#542F3A]/10 text-[#542F3A]">
                  <Share2 className="w-5 h-5 text-[#542F3A]" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Share a Resource</h3>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600 mb-5 leading-relaxed font-normal">
              Recommend an article, video, podcast, or tool that helped you reflect, rebuild, or maintain momentum.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. The Psychology of Money"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Resource Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ResourceType)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="watch">Watch (Video / Talk)</option>
                    <option value="listen">Listen (Podcast / Audio)</option>
                    <option value="read">Read (Book / Essay / Research)</option>
                    <option value="explore">Explore (Tool / Template)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Related Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CommunityCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="Growth Circle">Growth Circle</option>
                    <option value="Builders & Entrepreneurs">Builders & Entrepreneurs</option>
                    <option value="Leadership & Impact">Leadership & Impact</option>
                    <option value="Life Beyond Work">Life Beyond Work</option>
                    <option value="Financial Freedom">Financial Freedom</option>
                    <option value="Well-Being & Health">Well-Being & Health</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Source Link (URL)
                </label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Author, Creator, or Speaker (Optional)
                </label>
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="e.g. Morgan Housel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Short Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What is this resource about in 1-2 sentences?"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Why do you recommend it? (Your note to members)
                </label>
                <textarea
                  required
                  rows={2}
                  value={newRecommendation}
                  onChange={(e) => setNewRecommendation(e.target.value)}
                  placeholder="How did this impact your thinking, habits, or decisions?"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={newCover}
                  onChange={(e) => setNewCover(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? 'Sharing...' : 'Publish to Commons'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
