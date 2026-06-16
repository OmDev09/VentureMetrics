'use client';

import React, { useState, useEffect } from 'react';
import { Header, SiteFooter, Pricing } from '../page';
import CursorEffect from '../CursorEffect';
import Toast from '../Toast';
import CheckoutModal from '../CheckoutModal';

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: 'info', visible: false });
  const [checkout, setCheckout] = useState({ open: false, plan: 'plus', price: 100 });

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
    } else if (dest === 'features' || dest === 'faq') {
      window.location.href = `/${dest}`;
    } else {
      window.location.href = '/';
    }
  };

  const handleStart = () => {
    window.location.href = user ? '/dashboard' : '/auth';
  };

  const handleSelectPlan = (plan, price) => {
    if (!user) {
      window.location.href = '/auth';
    } else {
      setCheckout({ open: true, plan, price });
    }
  };

  const handleUpgradeSuccess = (planName) => {
    showToast(`Successfully upgraded to ${planName.toUpperCase()}!`, 'success');
    setTimeout(() => window.location.href = '/dashboard', 1500);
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
        view="pricing"
      />
      <main className="page-body" style={{ paddingTop: 80 }}>
        <Pricing onStart={handleStart} onSelectPlan={handleSelectPlan} />
      </main>
      <SiteFooter onNavigate={navigateTo} />
      <CheckoutModal
        open={checkout.open}
        onClose={() => setCheckout({ ...checkout, open: false })}
        plan={checkout.plan}
        price={checkout.price}
        currentPlan={user?.plan || 'free'}
        onUpgradeSuccess={handleUpgradeSuccess}
      />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
