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
import { DetailsSection } from './components/DetailsSection';
import { FaqSection } from './components/FaqSection';
import { RegistrationForm } from './components/RegistrationForm';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Route state supporting both /admin and #admin
  const checkIsAdminPath = () => {
    return (
      window.location.pathname.startsWith('/admin') ||
      window.location.hash.startsWith('#admin')
    );
  };

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminPath());

  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminRoute(checkIsAdminPath());
      if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'page_view', {
          page_path: window.location.pathname + window.location.search + window.location.hash,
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

  useEffect(() => {
    // Record page view for public visitors once per session
    if (!isAdminRoute) {
      const sessionKey = 'thereset_view_recorded';
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, 'true');
        const currentViews = parseInt(localStorage.getItem('the_reset_views') || '0', 10);
        localStorage.setItem('the_reset_views', String(currentViews + 1));
        fetch('/api/analytics/view', { method: 'POST' }).catch(() => {});
      }
    }
  }, [isAdminRoute]);

  useEffect(() => {
    // Listen for auth state
    const unsubscribe = initAuth(
      (user) => {
        setCurrentUser(user);
      },
      () => {
        setCurrentUser(null);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const handleScrollToRegister = () => {
    const el = document.getElementById('register');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const input = document.getElementById('full-name');
        if (input) input.focus();
      }, 500);
    }
  };

  const handleScrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        page_path: '/',
        page_title: document.title,
      });
    }
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleAuthLogout = () => {
    setCurrentUser(null);
  };

  // Render private /admin route if active
  if (isAdminRoute) {
    const isAuthorized =
      Boolean(currentUser?.email?.toLowerCase() === 'thereset.startwiser@gmail.com') ||
      (typeof window !== 'undefined' && (
        sessionStorage.getItem('thereset_admin_authenticated') === 'true' ||
        localStorage.getItem('thereset_admin_authenticated') === 'true'
      ));

    if (!isAuthorized) {
      return (
        <AdminLoginGate
          onSuccess={(user) => {
            handleAuthSuccess(user);
          }}
          onCancel={navigateToHome}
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
        onNavigateHome={navigateToHome}
        onAuthSuccess={handleAuthSuccess}
        onAuthLogout={handleAuthLogout}
      />
    );
  }

  // Public Landing Page: THE RESET — Q4 EDITION
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#151817] flex flex-col font-sans selection:bg-[#1B3629] selection:text-white">
      {/* Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/* Navigation / Header */}
      <Header onScrollToRegister={handleScrollToRegister} />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero
          onReserveClick={handleScrollToRegister}
          onDiscoverClick={handleScrollToAbout}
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

        {/* 7. Explainer Video */}
        <ExplainerVideo />

        {/* 8. Dates, Duration, and Fee */}
        <DetailsSection onReserveClick={handleScrollToRegister} />

        {/* 9. FAQs */}
        <FaqSection />

        {/* 10. Simple Registration & Payment Confirmation */}
        <RegistrationForm />
      </main>

      {/* Public Footer */}
      <Footer onReserveClick={handleScrollToRegister} />

      {/* Floating WhatsApp Contact */}
      <FloatingWhatsApp />
    </div>
  );
}
