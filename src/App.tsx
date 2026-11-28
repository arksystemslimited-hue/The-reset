import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth } from './services/firebaseAuth';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { FourPillarsSection } from './components/FourPillarsSection';
import { MembershipSection } from './components/MembershipSection';
import { FlagshipProgrammeSection } from './components/FlagshipProgrammeSection';
import { MyResetSection } from './components/MyResetSection';
import { ConversationsSection } from './components/ConversationsSection';
import { InstitutionalSection } from './components/InstitutionalSection';
import { FaqSection } from './components/FaqSection';
import { RegistrationForm } from './components/RegistrationForm';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { PageShareBar } from './components/PageShareBar';
import { CompanionApp } from './components/companion/CompanionApp';

// Public Pages
import { DiscoverPage } from './components/DiscoverPage';
import { MembershipPage } from './components/MembershipPage';
import { ProgrammePage } from './components/ProgrammePage';
import { ConversationsPage } from './components/ConversationsPage';
import { InstitutionalPage } from './components/InstitutionalPage';
import { ContactPage } from './components/ContactPage';
import { CommunityPage } from './components/CommunityPage';
import { InsightsPage } from './components/InsightsPage';
import { ArticleDetailPage } from './components/ArticleDetailPage';
import { AboutPage } from './components/AboutPage';
import { FaqPage } from './components/FaqPage';
import { INSIGHTS_ARTICLES, InsightArticle } from './data/insightsData';
import { getArticleBySlug } from './services/articleService';
import { isAuthorizedAdminEmail } from './services/registrationService';
import { updatePageSeo } from './utils/seo';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  const cleanPath = ((currentPath.split('?')[0] || '/').replace(/\/$/, '')) || '/';
  const isSnapshotMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('snapshot') === '1';
  const [resolvedArticleState, setResolvedArticleState] = useState<{
    slug: string;
    article: InsightArticle | null;
    loading: boolean;
  }>({ slug: '', article: null, loading: false });

  useEffect(() => {
    if (!cleanPath.startsWith('/insights/')) return;
    const slug = decodeURIComponent(cleanPath.replace('/insights/', '').replace(/\/$/, ''));
    if (!slug) return;

    const syncMatch = INSIGHTS_ARTICLES.find((a) => a.slug === slug);
    if (syncMatch) {
      setResolvedArticleState({ slug, article: syncMatch, loading: false });
      return;
    }

    if (typeof window !== 'undefined') {
      try {
        const local = JSON.parse(localStorage.getItem('the_reset_editorial_articles_v1') || '[]');
        const localMatch = local.find((a: any) => a.slug === slug && (!a.status || a.status === 'published'));
        if (localMatch) {
          setResolvedArticleState({ slug, article: localMatch as InsightArticle, loading: false });
          return;
        }
      } catch {
        // ignore
      }
    }

    let cancelled = false;
    setResolvedArticleState({ slug, article: null, loading: true });
    getArticleBySlug(slug)
      .then((fetched) => {
        if (!cancelled) {
          setResolvedArticleState({
            slug,
            article: fetched ? (fetched as unknown as InsightArticle) : null,
            loading: false,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedArticleState({ slug, article: null, loading: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cleanPath]);

  // Track location changes (pushState, popstate, hashchange)
  useEffect(() => {
    const handleLocationChange = () => {
      const pathname = window.location.pathname || '/';
      const hash = window.location.hash || '';

      if (hash.startsWith('#admin')) {
        setCurrentPath('/admin');
      } else if (hash.startsWith('#companion')) {
        setCurrentPath('/companion');
      } else {
        setCurrentPath(pathname);
        if (hash.length > 1) {
          const targetId = hash.slice(1);
          setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 140);
        }
      }

      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'page_view', {
          page_path: pathname + window.location.search + hash,
          page_title: document.title,
        });
      }
    };

    if (typeof window !== 'undefined') {
      const initialHash = window.location.hash || '';
      if (initialHash.length > 1 && !initialHash.startsWith('#admin') && !initialHash.startsWith('#companion')) {
        setTimeout(() => {
          const el = document.getElementById(initialHash.slice(1));
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 180);
      }
    }

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Route-level SEO metadata
  useEffect(() => {
    if (cleanPath.startsWith('/admin')) {
      updatePageSeo({
        title: 'Admin Portal | The Reset',
        description: 'Internal administration dashboard for The Reset.',
        canonicalUrl: 'https://thereset.co.ke/admin',
        noindex: true,
      });
    } else if (cleanPath.startsWith('/companion')) {
      updatePageSeo({
        title: 'MyReset | Digital Personal Development Environment | The Reset',
        description: 'Personal growth workspace, reflection, planning, and accountability.',
        canonicalUrl: 'https://thereset.co.ke/companion',
        noindex: true,
      });
    } else if (cleanPath === '/membership') {
      updatePageSeo({
        title: 'Community Access & Annual Membership | The Reset',
        description:
          'Start with Free Community Access—no payment required—and voluntarily upgrade to The Reset Annual Membership (KES 1,000/year) for The 30-Day Reset and full member benefits.',
        canonicalUrl: 'https://thereset.co.ke/membership',
        noindex: false,
      });
    } else if (cleanPath === '/discover') {
      updatePageSeo({
        title: 'The Four Pillars | Discover The Reset',
        description:
          'Explore GROW, DISCOVER, CONNECT, and MOVE—the four foundational pillars of The Reset personal growth community.',
        canonicalUrl: 'https://thereset.co.ke/discover',
        noindex: false,
      });
    } else if (
      cleanPath === '/programmes' ||
      cleanPath === '/experiences' ||
      cleanPath === '/programme'
    ) {
      updatePageSeo({
        title: 'Programmes & The 30-Day Reset | The Reset',
        description:
          'Structured development programmes including the flagship 30-Day Reset (included in annual membership): Reflect, Rebuild, Restore, and Realign.',
        canonicalUrl: 'https://thereset.co.ke/programmes',
        noindex: false,
      });
    } else if (cleanPath === '/conversations') {
      updatePageSeo({
        title: 'Conversations — IDENTITY: The Ship of Theseus | The Reset',
        description:
          'An ongoing conversation series exploring personal identity, change, continuity, and authenticity through transitions.',
        canonicalUrl: 'https://thereset.co.ke/conversations',
        noindex: false,
      });
    } else if (cleanPath === '/institutional' || cleanPath === '/organisations') {
      updatePageSeo({
        title: 'Organisational Development & Learning | The Reset',
        description:
          'Tailored personal and leadership development, team alignment, well-being programmes, and retreats for corporates, churches, and faith-based organisations.',
        canonicalUrl: 'https://thereset.co.ke/institutional',
        noindex: false,
      });
    } else if (cleanPath === '/contact') {
      updatePageSeo({
        title: 'Contact & Institutional Inquiries | The Reset',
        description:
          'Connect with The Reset for annual membership inquiries, corporate or church engagements, and community support.',
        canonicalUrl: 'https://thereset.co.ke/contact',
        noindex: false,
      });
    } else if (cleanPath === '/about') {
      updatePageSeo({
        title: 'About The Reset | A Space for Becoming',
        description:
          'The Reset is a personal growth and development community combining guided experiences, practical learning, and accountability.',
        canonicalUrl: 'https://thereset.co.ke/about',
        noindex: false,
      });
    } else if (cleanPath === '/community') {
      updatePageSeo({
        title: 'Community Circles & Gatherings | The Reset',
        description:
          'Connect with peers through circles, workshops, reading groups, and member gatherings.',
        canonicalUrl: 'https://thereset.co.ke/community',
        noindex: false,
      });
    } else if (cleanPath === '/insights') {
      updatePageSeo({
        title: 'The Commons | Essays & Practical Guides | The Reset',
        description:
          'Curated thinking, book reflections, and practical guides across self-awareness, financial well-being, habits, and intentional living.',
        canonicalUrl: 'https://thereset.co.ke/insights',
        noindex: false,
      });
    } else if (cleanPath === '/faq') {
      updatePageSeo({
        title: 'Frequently Asked Questions | The Reset',
        description:
          'Answers on Free Community Access, voluntary Annual Membership (KES 1,000/yr), The 30-Day Reset, MyReset, Conversations, and organisational services.',
        canonicalUrl: 'https://thereset.co.ke/faq',
        noindex: false,
      });
    } else if (cleanPath === '/') {
      updatePageSeo({
        title: 'The Reset | A Space for Becoming — Your growth, in motion',
        description:
          'Your growth, in motion. Join The Reset free to experience community pillars, open conversations, MyReset & optional Annual Membership.',
        canonicalUrl: 'https://thereset.co.ke/',
        noindex: false,
      });
    }
  }, [cleanPath]);

  // Record public page views (skip headless snapshot captures)
  useEffect(() => {
    if (!isSnapshotMode && !cleanPath.startsWith('/admin') && !cleanPath.startsWith('/companion')) {
      const sessionKey = 'thereset_view_recorded';
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, 'true');
        const currentViews = parseInt(localStorage.getItem('the_reset_views') || '0', 10);
        localStorage.setItem('the_reset_views', String(currentViews + 1));
        fetch('/api/analytics/view', { method: 'POST' }).catch(() => {});
      }
    }
  }, [cleanPath, isSnapshotMode]);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => setCurrentUser(user),
      () => setCurrentUser(null)
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Navigation helpers
  const navigateTo = (path: string, scroll = true) => {
    const [rawPath, hashPart] = path.split('#');
    const normalizedPath = ((rawPath.split('?')[0] || '/').replace(/\/$/, '')) || '/';
    window.history.pushState({}, '', path);
    setCurrentPath(normalizedPath);
    if (hashPart) {
      setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (scroll) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 140);
    } else if (scroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        page_path: path,
        page_title: document.title,
      });
    }
  };

  const handleScrollToRegister = () => {
    if (cleanPath !== '/') {
      navigateTo('/', false);
      setTimeout(() => {
        const el = document.getElementById('register');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => {
            const input = document.getElementById('full-name');
            if (input) input.focus();
          }, 450);
        }
      }, 120);
    } else {
      const el = document.getElementById('register');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const input = document.getElementById('full-name');
          if (input) input.focus();
        }, 450);
      }
    }
  };

  const wrapPublicPage = (content: React.ReactNode) => (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
      {!isSnapshotMode && <ScrollProgressBar />}
      <Header
        currentPath={cleanPath}
        onScrollToRegister={handleScrollToRegister}
        onNavigateCompanion={() => navigateTo('/companion')}
        onNavigatePage={(p) => navigateTo(p)}
      />
      <main className="flex-1">{content}</main>
      {!isSnapshotMode && !cleanPath.startsWith('/insights/') && (
        <PageShareBar currentPath={cleanPath} />
      )}
      <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
      {!isSnapshotMode && <FloatingWhatsApp />}
    </div>
  );

  // ROUTE: MYRESET WORKSPACE (/companion)
  if (cleanPath.startsWith('/companion')) {
    return <CompanionApp onBackToPublic={() => navigateTo('/')} />;
  }

  // ROUTE: ADMIN DASHBOARD (/admin)
  if (cleanPath.startsWith('/admin')) {
    const isAuthorized =
      isAuthorizedAdminEmail(currentUser?.email) ||
      (typeof window !== 'undefined' &&
        (sessionStorage.getItem('thereset_admin_authenticated') === 'true' ||
          localStorage.getItem('thereset_admin_authenticated') === 'true'));

    if (!isAuthorized) {
      return (
        <AdminLoginGate
          onSuccess={(user) => setCurrentUser(user)}
          onCancel={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminDashboard
        currentUser={
          currentUser ||
          ({
            email: 'thereset.startwiser@gmail.com',
            uid: 'admin_passcode_session',
          } as unknown as User)
        }
        onNavigateHome={() => navigateTo('/')}
        onNavigateCompanion={() => navigateTo('/companion')}
        onAuthSuccess={(user) => setCurrentUser(user)}
        onAuthLogout={() => setCurrentUser(null)}
      />
    );
  }

  // ROUTE: ARTICLE DETAIL (/insights/:slug)
  if (cleanPath.startsWith('/insights/')) {
    const slug = decodeURIComponent(cleanPath.replace('/insights/', '').replace(/\/$/, ''));
    let article: InsightArticle | null = INSIGHTS_ARTICLES.find((a) => a.slug === slug) || null;

    if (!article && typeof window !== 'undefined') {
      try {
        const local = JSON.parse(localStorage.getItem('the_reset_editorial_articles_v1') || '[]');
        article = local.find((a: any) => a.slug === slug && (!a.status || a.status === 'published')) || null;
      } catch {}
    }

    if (!article && resolvedArticleState.slug === slug && resolvedArticleState.article) {
      article = resolvedArticleState.article;
    }

    if (article) {
      return wrapPublicPage(
        <ArticleDetailPage
          article={article}
          onNavigateHome={() => navigateTo('/')}
          onNavigateInsights={() => navigateTo('/insights')}
          onSelectArticle={(s) => navigateTo(`/insights/${s}`)}
          onNavigateRegister={handleScrollToRegister}
        />
      );
    }

    const isResolving = resolvedArticleState.slug !== slug || resolvedArticleState.loading;
    if (isResolving) {
      return wrapPublicPage(
        <div className="min-h-[60vh] bg-[#F7F2EA] flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="w-10 h-10 rounded-full border-2 border-[#C96B4B] border-t-transparent animate-spin mb-4" />
          <p className="text-sm font-semibold text-[#542F3A]">Loading article from The Commons…</p>
        </div>
      );
    }

    return wrapPublicPage(
      <div className="min-h-[60vh] bg-[#F7F2EA] flex flex-col items-center justify-center px-6 py-20 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C96B4B] mb-2">The Commons</p>
        <h1 className="font-display text-3xl font-extrabold text-[#542F3A] mb-3">Article not found</h1>
        <p className="text-sm text-[#54504B] max-w-md mb-6">
          This guide may have been moved or unpublished. Explore all essays and practical reflections in The Commons.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('/insights')}
          className="px-6 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
        >
          Browse The Commons
        </button>
      </div>
    );
  }

  // ROUTE: ANNUAL MEMBERSHIP (/membership)
  if (cleanPath === '/membership') {
    return wrapPublicPage(
      <MembershipPage
        onNavigateHome={() => navigateTo('/')}
        onBecomeMember={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: CONVERSATIONS (/conversations)
  if (cleanPath === '/conversations') {
    return wrapPublicPage(
      <ConversationsPage
        onNavigateHome={() => navigateTo('/')}
        onBecomeMember={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: INSTITUTIONAL SERVICES (/institutional or /organisations)
  if (cleanPath === '/institutional' || cleanPath === '/organisations') {
    return wrapPublicPage(
      <InstitutionalPage
        onDiscussEngagement={() => navigateTo('/contact?type=institutional')}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: CONTACT & ENGAGEMENT INQUIRIES (/contact)
  if (cleanPath === '/contact') {
    return wrapPublicPage(
      <ContactPage
        onBecomeMember={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: DISCOVER PILLARS (/discover)
  if (cleanPath === '/discover') {
    return wrapPublicPage(
      <DiscoverPage
        onNavigateHome={() => navigateTo('/')}
        onNavigatePage={(p) => navigateTo(p)}
        onReserveClick={handleScrollToRegister}
      />
    );
  }

  // ROUTE: PROGRAMMES & EXPERIENCES (/programmes, /experiences, /programme)
  if (cleanPath === '/programmes' || cleanPath === '/experiences' || cleanPath === '/programme') {
    return wrapPublicPage(
      <ProgrammePage
        onNavigateHome={() => navigateTo('/')}
        onNavigateRegister={handleScrollToRegister}
        onNavigateCompanion={() => navigateTo('/companion')}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: COMMUNITY (/community)
  if (cleanPath === '/community') {
    return wrapPublicPage(
      <CommunityPage
        onNavigateHome={() => navigateTo('/')}
        onNavigateCompanion={() => navigateTo('/companion')}
        onNavigateRegister={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: INSIGHTS / THE COMMONS (/insights)
  if (cleanPath === '/insights') {
    return wrapPublicPage(
      <InsightsPage
        onNavigateHome={() => navigateTo('/')}
        onSelectArticle={(s) => navigateTo(`/insights/${s}`)}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // ROUTE: ABOUT (/about)
  if (cleanPath === '/about') {
    return wrapPublicPage(
      <AboutPage
        onNavigateHome={() => navigateTo('/')}
        onNavigatePage={(p) => navigateTo(p)}
        onReserveClick={handleScrollToRegister}
      />
    );
  }

  // ROUTE: FAQs (/faq)
  if (cleanPath === '/faq') {
    return wrapPublicPage(
      <FaqPage
        onNavigateHome={() => navigateTo('/')}
        onNavigateRegister={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
    );
  }

  // HOMEPAGE (/)
  return wrapPublicPage(
    <>
      <Hero
        onReserveClick={handleScrollToRegister}
        onDiscoverClick={() => navigateTo('/about')}
        onNavigateCompanion={() => navigateTo('/companion')}
        onNavigatePage={(p) => navigateTo(p)}
      />
      <FourPillarsSection onNavigatePage={(p) => navigateTo(p)} />
      <MembershipSection
        onBecomeMember={handleScrollToRegister}
        onLearnMore={() => navigateTo('/membership')}
        onNavigatePage={(p) => navigateTo(p)}
      />
      <FlagshipProgrammeSection
        onReserveClick={handleScrollToRegister}
        onNavigatePage={(p) => navigateTo(p)}
      />
      <MyResetSection
        onOpenMyReset={() => navigateTo('/companion')}
        onBecomeMember={handleScrollToRegister}
      />
      <ConversationsSection
        onExploreConversations={() => navigateTo('/conversations')}
        onBecomeMember={handleScrollToRegister}
      />
      <InstitutionalSection
        onExploreInstitutional={() => navigateTo('/institutional')}
        onDiscussEngagement={() => navigateTo('/contact?type=institutional')}
      />
      <FaqSection />
      <RegistrationForm onNavigatePage={(p) => navigateTo(p)} />
    </>
  );
}
