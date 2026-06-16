'use client';

import React, { useState, useEffect } from 'react';
import { Header, SiteFooter } from '../page';
import CursorEffect from '../CursorEffect';
import Toast from '../Toast';

export default function PrivacyPage() {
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
      } catch (err) { }
    }
    checkSession();
    document.body.classList.add('landing-mode');
    return () => document.body.classList.remove('landing-mode');
  }, []);

  const navigateTo = (dest) => {
    if (dest === 'dashboard') {
      window.location.href = '/dashboard';
    } else if (['features', 'pricing', 'faq'].includes(dest)) {
      window.location.href = `/${dest}`;
    } else {
      window.location.href = '/';
    }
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
        view="privacy"
      />
      <main className="page-body" style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div className="container" style={{ maxWidth: 800 }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 12, color: 'var(--text)' }}>Privacy Policy</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: 32 }}>Last updated: June 11, 2026</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, color: 'var(--text-2)', fontSize: '1rem', lineHeight: '1.75' }}>
            <section>
              <h3 style={{ color: 'var(--text)', marginBottom: 8, fontSize: '1.25rem' }}>1. Information We Collect</h3>
              <p>We collect information you provide directly when you register for an account, describe business ideas for validation, or communicate with support. This includes name, email, and input validation data.</p>
            </section>

            <section>
              <h3 style={{ color: 'var(--text)', marginBottom: 8, fontSize: '1.25rem' }}>2. How We Use Your Data</h3>
              <p>We use the collected data to process your business ideas, generate detailed viability reports via LLM contexts, maintain user accounts, and provide analytics on your dashboard. We do not sell your personal data.</p>
            </section>

            <section>
              <h3 style={{ color: 'var(--text)', marginBottom: 8, fontSize: '1.25rem' }}>3. Data Privacy and AI Generation</h3>
              <p>Your business idea inputs are securely processed. Inputs are passed to LLM APIs (like Google's latest models via OpenRouter) exclusively for analysis and generation of validation metrics. These inputs are not used to train public models.</p>
            </section>

            <section>
              <h3 style={{ color: 'var(--text)', marginBottom: 8, fontSize: '1.25rem' }}>4. Cookies and Sessions</h3>
              <p>We use cookies strictly to authenticate user sessions and secure the validation dashboard. No tracking or marketing cookies are stored without consent.</p>
            </section>

            <section>
              <h3 style={{ color: 'var(--text)', marginBottom: 8, fontSize: '1.25rem' }}>5. Contact Us</h3>
              <p>If you have any questions regarding this privacy policy, you can reach out via email at <a href="mailto:helloventuremetrics0@gmail.com" style={{ color: 'var(--indigo)' }}>helloventuremetrics0@gmail.com</a>.</p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter onNavigate={navigateTo} />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
