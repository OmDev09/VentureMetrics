'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Header,
  SiteFooter,
  ValidationForm,
  LoadingScreen,
  ReportView,
  Dashboard
} from '../page';
import CursorEffect from '../CursorEffect';
import Toast from '../Toast';
import { Ico } from '../Ico';
import CheckoutModal from '../CheckoutModal';
import { API_BASE_URL } from '../config';

export default function DashboardPageRoute() {
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [currentReport, setCurrentReport] = useState(null);
  const [loadingForm, setLoadingForm] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'form' | 'loading' | 'report'
  const [sessionLoading, setSessionLoading] = useState(true);
  const [toast, setToast] = useState({ msg: '', type: 'info', visible: false });
  const [checkout, setCheckout] = useState({ open: false, plan: 'plus', price: 100 });

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
  };

  // Restore session and verify auth
  useEffect(() => {
    async function checkSession() {
      try {
        const token = localStorage.getItem('auth_token');
        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            setSessionLoading(false);

            // Auto-trigger checkout if plan parameter is passed in URL
            const params = new URLSearchParams(window.location.search);
            const planParam = params.get('plan');
            if (planParam && ['plus', 'pro'].includes(planParam)) {
              const currentPlan = data.user.plan || 'free';
              if (currentPlan !== 'pro' && !(currentPlan === 'plus' && planParam === 'plus')) {
                setCheckout({
                  open: true,
                  plan: planParam,
                  price: planParam === 'plus' ? 100 : 199
                });
              }
              // Remove query param from browser bar
              window.history.replaceState({}, document.title, window.location.pathname);
            }
            
            // Fetch validation reports
            const repRes = await fetch(`${API_BASE_URL}/api/reports`, { headers });
            if (repRes.ok) {
              const repData = await repRes.json();
              if (repData.reports) {
                setReports(repData.reports);
              }
            }
          } else {
            // Not logged in -> redirect to auth
            window.location.href = '/auth';
          }
        } else {
          // Auth failed -> redirect to auth
          window.location.href = '/auth';
        }
      } catch (err) {
        console.error('Session restore error:', err);
        window.location.href = '/auth';
      }
    }
    checkSession();
  }, []);

  const handleSignOut = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      await fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST', headers });
      localStorage.removeItem('auth_token');
      setUser(null);
      showToast('Signed out successfully', 'info');
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } catch (err) {
      showToast('Sign out failed', 'error');
    }
  };

  const navigateTo = (dest) => {
    if (dest === 'home') {
      window.location.href = '/';
    } else if (dest === 'dashboard') {
      setView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNewIdea = () => {
    setView('form');
    window.scrollTo({ top: 0 });
  };

  const handleViewReport = (report) => {
    setCurrentReport(report);
    setView('report');
    window.scrollTo({ top: 0 });
  };

  const handleFormResult = async ({ form }) => {
    setLoadingForm(form);
    setView('loading');
    window.scrollTo({ top: 0 });

    try {
      const token = localStorage.getItem('auth_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/validate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          idea: form.idea,
          problem: form.problem,
          solution: form.solution,
          industry: form.industry,
          targetCustomer: form.targetCustomer,
          geography: form.geography,
          businessModel: form.businessModel,
          stage: form.stage,
          investment: form.investment,
          competitors: form.competitors
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || `HTTP ${res.status}`);
      }
      
      const data = await res.json();

      const report = {
        id: data._id || Date.now().toString(),
        form,
        data,
        createdAt: new Date().toISOString()
      };

      setReports(prev => [report, ...prev]);
      setCurrentReport(report);
      setView('report');
      showToast('Analysis complete!', 'success');
    } catch (err) {
      showToast(err.message || 'Analysis failed. Please try again.', 'error');
      setView('form');
    }
    setLoadingForm(null);
  };

  if (sessionLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#09090b',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fafafa',
        fontFamily: 'sans-serif'
      }}>
        <div className="spinner-ring" />
        <p style={{ marginTop: 20, fontSize: '0.875rem', color: '#a1a1aa', letterSpacing: '0.05em' }}>
          VERIFYING SESSION...
        </p>
      </div>
    );
  }

  return (
    <>
      <CursorEffect />
      <Header
        user={user}
        onSignIn={() => {}}
        onSignOut={handleSignOut}
        onNavigate={navigateTo}
        view="dashboard"
      />

      <main className="page-body">
        {view === 'dashboard' && (
          <Dashboard
            reports={reports}
            user={user}
            onNewIdea={handleNewIdea}
            onViewReport={handleViewReport}
            onUpgradeTrigger={(plan) => setCheckout({ open: true, plan, price: plan === 'plus' ? 100 : 199 })}
          />
        )}

        {view === 'form' && (
          <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
            <ValidationForm
              onResult={handleFormResult}
              onCancel={() => setView('dashboard')}
            />
          </div>
        )}

        {view === 'loading' && (
          <LoadingScreen idea={loadingForm?.idea} />
        )}

        {view === 'report' && currentReport && (
          <ReportView
            data={currentReport.data}
            form={currentReport.form}
            onBack={() => setView('dashboard')}
            user={user}
            onUpgradeTrigger={(plan) => setCheckout({ open: true, plan, price: plan === 'plus' ? 100 : 199 })}
          />
        )}
      </main>

      <SiteFooter onNavigate={navigateTo} />
      <CheckoutModal
        open={checkout.open}
        onClose={() => setCheckout({ ...checkout, open: false })}
        plan={checkout.plan}
        price={checkout.price}
        currentPlan={user?.plan || 'free'}
        onUpgradeSuccess={async (newPlan) => {
          showToast(`Successfully upgraded to ${newPlan.toUpperCase()}!`, 'success');
          
          const token = localStorage.getItem('auth_token');
          const headers = {};
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }

          // Refresh session and user data
          const res = await fetch(`${API_BASE_URL}/api/auth/me`, { headers });
          if (res.ok) {
            const data = await res.json();
            if (data.user) setUser(data.user);
          }
          
          // Refresh reports list to fetch unlocked content
          const repRes = await fetch(`${API_BASE_URL}/api/reports`, { headers });
          if (repRes.ok) {
            const repData = await repRes.json();
            if (repData.reports) setReports(repData.reports);
          }
        }}
      />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
