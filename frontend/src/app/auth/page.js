'use client';

import React, { useState } from 'react';
import AuthPage from '../AuthPage';
import Toast from '../Toast';
import CursorEffect from '../CursorEffect';

export default function AuthPageRoute() {
  const [toast, setToast] = useState({ msg: '', type: 'info', visible: false });

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
  };

  const handleAuthSuccess = (user) => {
    // Redirect to dashboard on successful login/signup
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    window.location.href = plan ? `/dashboard?plan=${plan}` : '/dashboard';
  };

  const handleBackToHome = () => {
    // Redirect back to landing page
    window.location.href = '/';
  };

  return (
    <>
      <CursorEffect />
      <AuthPage
        onAuth={handleAuthSuccess}
        onBack={handleBackToHome}
        showToast={showToast}
      />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
