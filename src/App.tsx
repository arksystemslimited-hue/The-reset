import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth } from './services/firebaseAuth';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { FourPillarsSection } from './components/FourPillarsSection';
import { FlagshipProgrammeSection } from './components/FlagshipProgrammeSection';
import { GatheringsSection } from './components/GatheringsSection';
import { TheCommonsLandingSection } from './components/TheCommonsLandingSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { RegistrationForm } from './components/RegistrationForm';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CompanionApp } from './components/companion/CompanionApp';

// SEO Dedicated Public Pages
import { DiscoverPage } from './components/DiscoverPage';
import { ProgrammePage } from './components/ProgrammePage';
import { CommunityPage } from './components/CommunityPage';
import { InsightsPage } from './components/InsightsPage';
import { ArticleDetailPage } from './components/ArticleDetailPage';
import { AboutPage } from './components/AboutPage';
import { FaqPage } from './components/FaqPage';
import { INSIGHTS_ARTICLES } from './data/insightsData';
import { updatePageSeo } from './utils/seo';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  // Track location changes (pushState, popState, hashchange)
  useEffect(() => {
    const handleLocationChange = () => {
      const pathname = window.location.pathname || '/';
      const hash = window.location.hash || '';

      // Normalize hash fallbacks
      if (hash.startsWith('#admin')) {
        setCurrentPath('/admin');
      } else if (hash.startsWith('#companion')) {
        setCurrentPath('/companion');
      } else {
        setCurrentPath(pathname);
      }

      // Track GA4 page view
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'page_view', {
          page_path: pathname + window.location.search + hash,
          page_title: document.title,
        });
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Update SEO metadata and enforce noindex for private routes
  useEffect(() => {
    if (currentPath.startsWith('/admin')) {
      updatePageSeo({
        title: 'Admin Portal | The Reset',
        description: 'Internal administration dashboard for The Reset.',
        canonicalUrl: 'https://thereset.co.ke/admin',
        noindex: true,
      });
    } else if (currentPath.startsWith('/companion')) {
      updatePageSeo({
        title: 'My Reset | Personal Workspace',
        description: 'Private personal growth workspace, daily focus, and community accountability.',
        canonicalUrl: 'https://thereset.co.ke/companion',
        noindex: true,
      });
    } else if (currentPath === '/discover' || currentPath === '/discover/') {
      updatePageSeo({
        title: 'Discover The Reset | Four Pillars of Personal Growth',
        description:
          'Explore our four interconnected pillars: GROW, DISCOVER, CONNECT, and MOVE. Experiences, learning, and accountability for personal progress.',
        canonicalUrl: 'https://thereset.co.ke/discover',
        noindex: false,
      });
    } else if (
      currentPath === '/experiences' ||
      currentPath === '/experiences/' ||
      currentPath === '/programme' ||
      currentPath === '/programme/'
    ) {
      updatePageSeo({
        title: 'Experiences & The 30-Day Reset | The Reset',
        description:
          'Guided 30-day cohort journey and intentional gatherings designed to help you reflect, rebuild habits, restore vitality, and realign your trajectory.',
        canonicalUrl: 'https://thereset.co.ke/experiences',
        noindex: false,
      });
    } else if (currentPath === '/about' || currentPath === '/about/') {
      updatePageSeo({
        title: 'About The Reset | A Space for Becoming',
        description:
          'Learn about our philosophy: Growth is ongoing. It is shaped by experiences, learning, relationships and decisions. We create spaces for people to explore and grow.',
        canonicalUrl: 'https://thereset.co.ke/about',
        noindex: false,
      });
    } else if (currentPath === '/community' || currentPath === '/community/') {
      updatePageSeo({
        title: 'Community Circles & Gatherings | The Reset',
        description:
          'Connect with thoughtful individuals, join reading circles, attend practical workshops, and grow together in a supportive environment.',
        canonicalUrl: 'https://thereset.co.ke/community',
        noindex: false,
      });
    } else if (currentPath === '/insights' || currentPath === '/insights/') {
      updatePageSeo({
        title: 'The Commons | Curated Insights, Essays & Ideas | The Reset',
        description:
          'Practical thinking, essays, book reflections, and frameworks across self-awareness, habits, health, and intentional living.',
        canonicalUrl: 'https://thereset.co.ke/insights',
        noindex: false,
      });
    } else if (currentPath === '/') {
      updatePageSeo({
        title: 'The Reset | A Space for Becoming. Your Growth, in Motion.',
        description:
          'A personal growth community bringing individuals together through meaningful experiences, practical learning, and intentional action across GROW, DISCOVER, CONNECT, and MOVE.',
        canonicalUrl: 'https://thereset.co.ke/',
        noindex: false,
      });
    }
  }, [currentPath]);

  // Record public page views
  useEffect(() => {
    if (!currentPath.startsWith('/admin') && !currentPath.startsWith('/companion')) {
      const sessionKey = 'thereset_view_recorded';
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, 'true');
        const currentViews = parseInt(localStorage.getItem('the_reset_views') || '0', 10);
        localStorage.setItem('the_reset_views', String(currentViews + 1));
        fetch('/api/analytics/view', { method: 'POST' }).catch(() => {});
      }
    }
  }, [currentPath]);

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
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    if (scroll) {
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
    if (currentPath !== '/') {
      navigateTo('/');
      setTimeout(() => {
        const el = document.getElementById('register');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById('register');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const input = document.getElementById('full-name');
          if (input) input.focus();
        }, 500);
      }
    }
  };

  const handleScrollToAbout = () => {
    navigateTo('/about');
  };

  // ROUTE 1: PRIVATE COMPANION WORKSPACE (/companion)
  if (currentPath.startsWith('/companion')) {
    return <CompanionApp onBackToPublic={() => navigateTo('/')} />;
  }

  // ROUTE 2: PRIVATE ADMIN DASHBOARD (/admin)
  if (currentPath.startsWith('/admin')) {
    const isAuthorized =
      Boolean(currentUser?.email?.toLowerCase() === 'thereset.startwiser@gmail.com') ||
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
        onAuthSuccess={(user) => setCurrentUser(user)}
        onAuthLogout={() => setCurrentUser(null)}
      />
    );
  }

  // ROUTE 3: DEDICATED ARTICLE READER (/insights/:slug)
  if (currentPath.startsWith('/insights/')) {
    const slug = currentPath.replace('/insights/', '').replace(/\/$/, '');
    let article: any = INSIGHTS_ARTICLES.find((a) => a.slug === slug);

    if (!article && typeof window !== 'undefined') {
      try {
        const local = JSON.parse(localStorage.getItem('the_reset_editorial_articles_v1') || '[]');
        article = local.find((a: any) => a.slug === slug && a.status === 'published');
      } catch {}
    }

    if (article) {
      return (
        <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
          <ScrollProgressBar />
          <Header
            currentPath={currentPath}
            onScrollToRegister={handleScrollToRegister}
            onNavigateCompanion={() => navigateTo('/companion')}
            onNavigatePage={(p) => navigateTo(p)}
          />
          <main className="flex-1">
            <ArticleDetailPage
              article={article}
              onNavigateHome={() => navigateTo('/')}
              onNavigateInsights={() => navigateTo('/insights')}
              onSelectArticle={(s) => navigateTo(`/insights/${s}`)}
              onNavigateRegister={handleScrollToRegister}
            />
          </main>
          <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
          <FloatingWhatsApp />
        </div>
      );
    }
  }

  // ROUTE 4: DISCOVER PAGE (/discover)
  if (currentPath === '/discover' || currentPath === '/discover/') {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <DiscoverPage
            onNavigateHome={() => navigateTo('/')}
            onNavigatePage={(p) => navigateTo(p)}
            onReserveClick={handleScrollToRegister}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 5: EXPERIENCES & GUIDED PROGRAMME (/experiences or /programme)
  if (
    currentPath === '/experiences' ||
    currentPath === '/experiences/' ||
    currentPath === '/programme' ||
    currentPath === '/programme/'
  ) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <ProgrammePage
            onNavigateHome={() => navigateTo('/')}
            onNavigateRegister={handleScrollToRegister}
            onNavigateCompanion={() => navigateTo('/companion')}
            onNavigatePage={(p) => navigateTo(p)}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 6: COMMUNITY & CIRCLES (/community)
  if (currentPath === '/community' || currentPath === '/community/') {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <CommunityPage
            onNavigateHome={() => navigateTo('/')}
            onNavigateCompanion={() => navigateTo('/companion')}
            onNavigateRegister={handleScrollToRegister}
            onNavigatePage={(p) => navigateTo(p)}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 7: THE COMMONS / INSIGHTS DIRECTORY (/insights)
  if (currentPath === '/insights' || currentPath === '/insights/') {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <InsightsPage
            onNavigateHome={() => navigateTo('/')}
            onSelectArticle={(s) => navigateTo(`/insights/${s}`)}
            onNavigatePage={(p) => navigateTo(p)}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 8: ABOUT THE RESET (/about)
  if (currentPath === '/about' || currentPath === '/about/') {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <AboutPage
            onNavigateHome={() => navigateTo('/')}
            onNavigatePage={(p) => navigateTo(p)}
            onReserveClick={handleScrollToRegister}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 9: FREQUENTLY ASKED QUESTIONS (/faq)
  if (currentPath === '/faq' || currentPath === '/faq/') {
    return (
      <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
        <ScrollProgressBar />
        <Header
          currentPath={currentPath}
          onScrollToRegister={handleScrollToRegister}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />
        <main className="flex-1">
          <FaqPage
            onNavigateHome={() => navigateTo('/')}
            onNavigateRegister={handleScrollToRegister}
            onNavigatePage={(p) => navigateTo(p)}
          />
        </main>
        <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />
        <FloatingWhatsApp />
      </div>
    );
  }

  // ROUTE 10: BRAND HOMEPAGE (/)
  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col font-sans selection:bg-[#542F3A] selection:text-[#F7F2EA]">
      {/* Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/* Navigation / Header */}
      <Header
        currentPath={currentPath}
        onScrollToRegister={handleScrollToRegister}
        onNavigateCompanion={() => navigateTo('/companion')}
        onNavigatePage={(p) => navigateTo(p)}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Brand Hero */}
        <Hero
          onReserveClick={handleScrollToRegister}
          onDiscoverClick={handleScrollToAbout}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />

        {/* 2. The Four Pillars (GROW, DISCOVER, CONNECT, MOVE) */}
        <FourPillarsSection onNavigatePage={(p) => navigateTo(p)} />

        {/* 3. The Flagship Experience (The 30-Day Reset) */}
        <FlagshipProgrammeSection
          onReserveClick={handleScrollToRegister}
          onNavigatePage={(p) => navigateTo(p)}
        />

        {/* 4. Gatherings & Learning */}
        <GatheringsSection
          onNavigatePage={(p) => navigateTo(p)}
          onJoinClick={() => navigateTo('/community')}
        />

        {/* 5. The Commons (Curated Books, Essays, Ideas) */}
        <TheCommonsLandingSection
          onExploreClick={() => navigateTo('/insights')}
          onNavigatePage={(p) => navigateTo(p)}
        />

        {/* 6. Philosophy & Space for Becoming */}
        <AboutSection onNavigatePage={(p) => navigateTo(p)} />

        {/* 7. FAQs */}
        <FaqSection />

        {/* 8. Registration & Membership */}
        <RegistrationForm />
      </main>

      {/* Public Footer */}
      <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />

      {/* Floating WhatsApp Contact */}
      <FloatingWhatsApp />
    </div>
  );
}
