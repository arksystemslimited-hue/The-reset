import React, { useState } from 'react';
import { Share2, Copy, Check, Eye, ExternalLink, MessageCircle } from 'lucide-react';
import { InsightArticle } from '../data/insightsData';

interface ArticleShareBarProps {
  article: InsightArticle;
  variant?: 'compact' | 'panel';
}

export function getArticleShareUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://thereset.co.ke';
  return `${origin.replace(/\/$/, '')}/insights/${encodeURIComponent(slug)}`;
}

export function getArticleOgImageUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://thereset.co.ke';
  return `${origin.replace(/\/$/, '')}/api/snapshot?path=${encodeURIComponent(`/insights/${slug}`)}`;
}

export const ArticleShareBar: React.FC<ArticleShareBarProps> = ({
  article,
  variant = 'panel',
}) => {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const shareUrl = getArticleShareUrl(article.slug);
  const ogImageUrl = getArticleOgImageUrl(article.slug);
  const shareSummaryText = `${article.title}\n\n${article.summary}\n\nRead on The Reset:\n${shareUrl}`;
  const shareDomain =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'thereset.co.ke';

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy if user dismissed or unavailable
      }
    }
    handleCopy();
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareSummaryText)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${article.title} — via @theresetke`
  )}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-[11px] font-semibold transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 text-[#E9BBA7]" />
          <span>Share Guide</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#54504B]" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-[11px] font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>WhatsApp</span>
        </a>
      </div>
    );
  }

  return (
    <section
      aria-label="Share this article"
      className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#C96B4B] block mb-1">
            Share This Reading
          </span>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#542F3A]">
            Send this reading with a live page snapshot
          </h3>
          <p className="text-xs text-[#54504B] mt-0.5">
            Sharing this URL automatically attaches an actual snapshot of this article page alongside its headline and summary in WhatsApp, X, and LinkedIn.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>{showPreview ? 'Hide Page Snapshot' : 'Preview Page Snapshot'}</span>
        </button>
      </div>

      {/* Share Link Input + Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] text-xs text-[#54504B] font-mono truncate select-all">
          {shareUrl}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied Link</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Article Link</span>
            </>
          )}
        </button>
      </div>

      {/* Channel Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-xs font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#E9BBA7]" />
          <span>Share on WhatsApp</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </a>

        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-xs font-semibold transition-colors"
        >
          <span>Share on X</span>
          <ExternalLink className="w-3 h-3 text-[#C96B4B]" />
        </a>

        <a
          href={linkedInHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-xs font-semibold transition-colors"
        >
          <span>Share on LinkedIn</span>
          <ExternalLink className="w-3 h-3 text-[#C96B4B]" />
        </a>

        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-xs font-semibold transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>Device Share</span>
        </button>
      </div>

      {/* Live Social / Messenger Page Snapshot Preview */}
      {showPreview && (
        <div className="pt-4 border-t border-[#E2D9C8]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#54504B] mb-2.5">
            Live Page Snapshot (as attached when shared)
          </p>
          <div className="max-w-lg rounded-2xl overflow-hidden border border-[#E2D9C8] bg-[#F7F2EA] shadow-sm">
            <div className="aspect-[1200/630] bg-[#F7F2EA] overflow-hidden">
              <img
                src={ogImageUrl}
                alt={`${article.title} live page snapshot`}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-4 space-y-1 bg-white">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#C96B4B]">
                {shareDomain} · {article.category}
              </p>
              <p className="font-display font-bold text-sm text-[#542F3A] leading-snug">
                {article.title}
              </p>
              <p className="text-xs text-[#54504B] line-clamp-2 leading-relaxed">
                {article.metaDescription || article.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
