'use client';

import React, { useState, useEffect } from 'react';
import { Header, SiteFooter, Features, HowItWorks } from '../page';
import CursorEffect from '../CursorEffect';
import Toast from '../Toast';

export default function FeaturesPage() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: 'info', visible: false });

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
  };

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user) setUser(data.user);
        }
      } catch (err) {}
    }
    checkSession();
    document.body.classList.add('landing-mode');
    return () => document.body.classList.remove('landing-mode');
  }, []);

  const navigateTo = (dest) => {
    if (dest === 'dashboard') {
      window.location.href = '/dashboard';
    } else if (dest === 'pricing' || dest === 'faq') {
      window.location.href = `/${dest}`;
    } else {
      window.location.href = '/';
    }
  };

  const handleStart = () => {
    window.location.href = user ? '/dashboard' : '/auth';
  };

  return (
    <>
      <CursorEffect />
      <Header
        user={user}
        onSignIn={() => window.location.href = '/auth'}
        onSignOut={async () => {
          await fetch('/api/auth/logout', { method: 'POST' });
          setUser(null);
          showToast('Signed out successfully', 'info');
        }}
        onNavigate={navigateTo}
        view="features"
      />
      <main className="page-body" style={{ paddingTop: 80 }}>
        <HowItWorks />
        <Features />
      </main>
      <SiteFooter onNavigate={navigateTo} />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
