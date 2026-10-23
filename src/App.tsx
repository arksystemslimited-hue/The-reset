import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth } from './services/firebaseAuth';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { FourPillarsSection } from './components/FourPillarsSection';
import { TakeawaysSection } from './components/TakeawaysSection';
import { ExpectationSection } from './components/ExpectationSection';
import { AudienceSection } from './components/AudienceSection';
import { ExplainerVideo } from './components/ExplainerVideo';
import { TheCommonsLandingSection } from './components/TheCommonsLandingSection';
import { DetailsSection } from './components/DetailsSection';
import { FaqSection } from './components/FaqSection';
import { RegistrationForm } from './components/RegistrationForm';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CompanionApp } from './components/companion/CompanionApp';

// SEO Dedicated Public Pages
import { ProgrammePage } from './components/ProgrammePage';
import { CommunityPage } from './components/CommunityPage';
import { InsightsPage } from './components/InsightsPage';
import { ArticleDetailPage } from './components/ArticleDetailPage';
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
    } else if (currentPath === '/') {
      updatePageSeo({
        title: 'The Reset | Personal Growth, Well-Being & Community',
        description:
          'The Reset helps you reflect, build better habits, strengthen your well-being and work towards meaningful goals through guided experiences, practical resources and a supportive community.',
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
    if (currentPath !== '/') {
      navigateTo('/');
      setTimeout(() => {
        const el = document.getElementById('about');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById('about');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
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
        <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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

  // ROUTE 4: INSIGHTS DIRECTORY (/insights)
  if (currentPath === '/insights' || currentPath === '/insights/') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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

  // ROUTE 5: GUIDED PROGRAMME (/programme)
  if (currentPath === '/programme' || currentPath === '/programme/') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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
      <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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

  // ROUTE 7: FREQUENTLY ASKED QUESTIONS (/faq)
  if (currentPath === '/faq' || currentPath === '/faq/') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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

  // ROUTE 8: HOMEPAGE (/)
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#151817] flex flex-col font-sans selection:bg-[#193B2B] selection:text-white">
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
        {/* 1. Hero Section */}
        <Hero
          onReserveClick={handleScrollToRegister}
          onDiscoverClick={handleScrollToAbout}
          onNavigateCompanion={() => navigateTo('/companion')}
          onNavigatePage={(p) => navigateTo(p)}
        />

        {/* 2. Why The Reset? */}
        <AboutSection />

        {/* 3. The Four Pillars */}
        <FourPillarsSection />

        {/* 4. What You'll Walk Away With */}
        <TakeawaysSection />

        {/* 5. How The 30 Days Work */}
        <ExpectationSection />

        {/* 6. Who Is It For? */}
        <AudienceSection />

        {/* 7. The Commons: Books, Podcasts, Videos, and Ideas */}
        <TheCommonsLandingSection onExploreClick={() => navigateTo('/companion')} />

        {/* 8. Explainer Video */}
        <ExplainerVideo />

        {/* 9. Dates, Duration, and Fee */}
        <DetailsSection onReserveClick={handleScrollToRegister} />

        {/* 10. FAQs */}
        <FaqSection />

        {/* 11. Simple Registration & Payment Confirmation */}
        <RegistrationForm />
      </main>

      {/* Public Footer */}
      <Footer onReserveClick={handleScrollToRegister} onNavigatePage={(p) => navigateTo(p)} />

      {/* Floating WhatsApp Contact */}
      <FloatingWhatsApp />
    </div>
  );
}
