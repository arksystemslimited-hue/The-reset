import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth } from './services/firebaseAuth';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ExplainerVideo } from './components/ExplainerVideo';
import { AboutSection } from './components/AboutSection';
import { AudienceSection } from './components/AudienceSection';
import { ExpectationSection } from './components/ExpectationSection';
import { DetailsSection } from './components/DetailsSection';
import { RegistrationForm } from './components/RegistrationForm';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';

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

  const handleScrollToExplainer = () => {
    const el = document.getElementById('explainer-video');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Public Landing Page (zero admin exposure)
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#151817] flex flex-col font-sans selection:bg-[#1B3629] selection:text-white">
      {/* Navigation / Header */}
      <Header onScrollToRegister={handleScrollToRegister} />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero
          onReserveClick={handleScrollToRegister}
          onWatchExplainerClick={handleScrollToExplainer}
        />

        {/* 2. Explainer Video */}
        <ExplainerVideo />

        {/* 3. What Is The Reset, and Why Does It Matter? */}
        <AboutSection />

        {/* 4. Who Is It For? */}
        <AudienceSection />

        {/* 5. What to Expect */}
        <ExpectationSection />

        {/* 6. Dates, Duration, and Fee */}
        <DetailsSection onReserveClick={handleScrollToRegister} />

        {/* 7 & 8. Simple Registration & Payment Confirmation */}
        <RegistrationForm />
      </main>

      {/* Public Footer (zero admin links) */}
      <Footer onReserveClick={handleScrollToRegister} />
    </div>
  );
}
