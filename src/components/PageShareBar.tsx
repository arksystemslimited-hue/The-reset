import React, { useState, useEffect } from 'react';
import { Share2, Copy, Check, Eye, ExternalLink, MessageCircle, Camera } from 'lucide-react';

interface PageShareBarProps {
  currentPath: string;
}

const ROUTE_SHARE_LABELS: Record<string, { label: string; headline: string }> = {
  '/': {
    label: 'The Reset Homepage',
    headline: 'Share The Reset homepage with a live snapshot',
  },
  '/membership': {
    label: 'Membership Page',
    headline: 'Share Community Access & Annual Membership',
  },
  '/programmes': {
    label: 'Programmes Page',
    headline: 'Share Programmes & The 30-Day Reset',
  },
  '/programme': {
    label: 'Programmes Page',
    headline: 'Share Programmes & The 30-Day Reset',
  },
  '/experiences': {
    label: 'Programmes Page',
    headline: 'Share Programmes & The 30-Day Reset',
  },
  '/discover': {
    label: 'Four Pillars Page',
    headline: 'Share Discover & The Four Pillars',
  },
  '/conversations': {
    label: 'Conversations Page',
    headline: 'Share Conversations — Identity Series',
  },
  '/institutional': {
    label: 'Institutional Services',
    headline: 'Share Organisational Development & Learning',
  },
  '/organisations': {
    label: 'Institutional Services',
    headline: 'Share Organisational Development & Learning',
  },
  '/community': {
    label: 'Community Page',
    headline: 'Share Community Circles & Gatherings',
  },
  '/insights': {
    label: 'The Commons Library',
    headline: 'Share The Commons essays & practical guides',
  },
  '/about': {
    label: 'About The Reset',
    headline: 'Share About The Reset — A Space for Becoming',
  },
  '/contact': {
    label: 'Contact Page',
    headline: 'Share Contact & Institutional Inquiries',
  },
  '/faq': {
    label: 'FAQ Page',
    headline: 'Share Frequently Asked Questions',
  },
};

export const PageShareBar: React.FC<PageShareBarProps> = ({ currentPath }) => {
  const [copied, setCopied] = useState(false);
  const [showSnapshot, setShowSnapshot] = useState(false);

  const normalizedPath = currentPath === '/' ? '/' : currentPath.replace(/\/$/, '') || '/';
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin.replace(/\/$/, '')
      : 'https://thereset.co.ke';
  const host =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'thereset.co.ke';

  const shareUrl = `${origin}${normalizedPath}`;
  const snapshotUrl = `${origin}/api/snapshot?path=${encodeURIComponent(normalizedPath)}`;

  const pageTitle =
    typeof document !== 'undefined' && document.title
      ? document.title
      : 'The Reset | A Space for Becoming';
  const pageDesc =
    typeof document !== 'undefined'
      ? document.querySelector('meta[name="description"]')?.getAttribute('content') ||
        'Your growth, in motion. Explore The Reset.'
      : 'Your growth, in motion. Explore The Reset.';

  const meta = ROUTE_SHARE_LABELS[normalizedPath] || {
    label: 'This Page',
    headline: 'Share this page with a live snapshot',
  };

  useEffect(() => {
    setShowSnapshot(false);
    setCopied(false);
  }, [normalizedPath]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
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
          title: pageTitle,
          text: pageDesc,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy();
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${pageTitle}\n\n${pageDesc}\n\n${shareUrl}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${pageTitle} — The Reset`
  )}&url=${encodeURIComponent(shareUrl)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

  return (
    <section
      aria-label="Share this page"
      className="bg-[#F7F2EA] border-t border-[#E2D9C8] py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#C96B4B] inline-flex items-center gap-1.5 mb-1">
              <Camera className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Share {meta.label}</span>
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#542F3A]">
              {meta.headline}
            </h3>
            <p className="text-xs text-[#54504B] mt-0.5">
              Sharing this URL attaches a live snapshot of this page alongside its summary in WhatsApp, X, and LinkedIn.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSnapshot((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#C96B4B]" />
            <span>{showSnapshot ? 'Hide Page Snapshot' : 'Preview Page Snapshot'}</span>
          </button>
        </div>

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
                <span>Copy Page Link</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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

        {showSnapshot && (
          <div className="pt-4 border-t border-[#E2D9C8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#54504B] mb-2.5">
              Live Page Snapshot (as attached when shared)
            </p>
            <div className="max-w-lg rounded-2xl overflow-hidden border border-[#E2D9C8] bg-[#F7F2EA] shadow-sm">
              <div className="aspect-[1200/630] bg-[#F7F2EA] overflow-hidden">
                <img
                  src={snapshotUrl}
                  alt={`${meta.label} live page snapshot`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 space-y-1 bg-white">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#C96B4B]">
                  {host} · {meta.label}
                </p>
                <p className="font-display font-bold text-sm text-[#542F3A] leading-snug">
                  {pageTitle}
                </p>
                <p className="text-xs text-[#54504B] line-clamp-2 leading-relaxed">
                  {pageDesc}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
