'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Grid2x2Plus,
  ChevronLeft,
  AtSign,
  Apple,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Loader2,
} from 'lucide-react';

/* ─── Google SVG icon (not in lucide-react) ─── */
const GoogleIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
  </svg>
);

/* ─── GitHub SVG icon (not in lucide-react in this version) ─── */
const GithubIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

/* ─── FloatingPaths (left panel decoration) ─── */
function FloatingPaths({ position }) {
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  }));

  return (
    <div style={{ pointerEvents: 'none', position: 'absolute', inset: 0 }}>
      <svg
        style={{ height: '100%', width: '100%', color: 'rgba(99,102,241,0.6)' }}
        viewBox="0 0 696 316"
        fill="none"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.08 + path.id * 0.015}
            initial={{ pathLength: 0.3, opacity: 0.6 }}
            animate={{
              pathLength: 1,
              opacity: [0.3, 0.6, 0.3],
              pathOffset: [0, 1, 0],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  );
}

/* ─── Auth separator ───────────────────────── */
function AuthSeparator() {
  return (
    <div style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
      <div style={{ height: 1, flex: 1, background: 'var(--border)' }} />
      <span style={{ padding: '0 12px', fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 500 }}>OR</span>
      <div style={{ height: 1, flex: 1, background: 'var(--border)' }} />
    </div>
  );
}

/* ─── OAuth button ─────────────────────────── */
function OAuthButton({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      className="auth-oauth-btn"
      onClick={onClick}
      disabled={disabled}
    >
      <Icon className="auth-oauth-icon" />
      <span>{label}</span>
    </button>
  );
}

/* ─── Main AuthPage component ──────────────── */
export default function AuthPage({ onAuth, onBack, showToast }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [step, setStep] = useState('email'); // 'email' | 'password'
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clear on mode change
  useEffect(() => {
    setForm({ email: '', password: '', name: '' });
    setError('');
    setStep('email');
  }, [mode]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleEmailContinue = (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email || !emailRegex.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setStep('password');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.password || form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !form.name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      showToast?.(`Welcome${mode === 'signup' ? `, ${data.user?.name}` : ' back'}! 🎉`, 'success');
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    showToast?.(`${provider} login coming soon!`, 'info');
  };

  return (
    <div className="auth-page">
      {/* ── Left panel (desktop only) ── */}
      <div className="auth-left-panel">
        {/* Gradient overlay */}
        <div className="auth-left-gradient" />
        {/* Animated paths */}
        <div className="auth-paths-container">
          <FloatingPaths position={1} />
          <FloatingPaths position={-1} />
        </div>
        {/* Logo */}
        <div className="auth-left-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/venturemetricslogo.png" alt="Venture Metrics Ai Logo" style={{ height: '32px', width: 'auto', display: 'block' }} />
          <span>Venture Metrics Ai</span>
        </div>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="auth-right-panel">
        {/* Radial glow backgrounds */}
        <div className="auth-right-glow auth-right-glow-1" />
        <div className="auth-right-glow auth-right-glow-2" />

        {/* Back button */}
        <button className="auth-back-btn" onClick={onBack}>
          <ChevronLeft size={16} />
          Home
        </button>

        <div className="auth-form-wrapper">
          {/* Mobile logo */}
          <div className="auth-mobile-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <img src="/venturemetricslogo.png" alt="Venture Metrics Ai Logo" style={{ height: '32px', width: 'auto', display: 'block' }} />
            <span>Venture Metrics Ai</span>
          </div>

          {/* Header */}
          <div className="auth-form-header">
            <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p>{mode === 'login' ? 'Sign in to your account to continue.' : 'Join 5,000+ founders validating their ideas.'}</p>
          </div>

          {/* OAuth buttons */}
          <div className="auth-oauth-grid">
            <OAuthButton icon={GoogleIcon} label="Google" onClick={() => handleOAuth('Google')} />
            <OAuthButton icon={Apple} label="Apple" onClick={() => handleOAuth('Apple')} />
            <OAuthButton icon={GithubIcon} label="GitHub" onClick={() => handleOAuth('GitHub')} />
          </div>

          <AuthSeparator />

          {/* Email form */}
          <form className="auth-email-form" onSubmit={step === 'email' ? handleEmailContinue : handleSubmit}>
            <p className="auth-form-hint">
              {step === 'email'
                ? 'Enter your email to sign in or create an account'
                : `Continuing as ${form.email}`}
            </p>

            <AnimatePresence mode="wait">
              {step === 'email' ? (
                <motion.div
                  key="email-step"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="auth-fields"
                >
                  <div className="auth-input-wrap">
                    <AtSign className="auth-input-icon" size={16} />
                    <input
                      type="email"
                      className="auth-input"
                      placeholder="your.email@example.com"
                      value={form.email}
                      onChange={e => set('email', e.target.value)}
                      autoComplete="email"
                      autoFocus
                      suppressHydrationWarning
                    />
                  </div>
                  {error && <p className="auth-error">{error}</p>}
                  <button type="submit" className="btn btn-primary auth-submit-btn">
                    Continue with Email
                    <ArrowRight size={16} />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="password-step"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="auth-fields"
                >
                  {mode === 'signup' && (
                    <div className="auth-input-wrap">
                      <User className="auth-input-icon" size={16} />
                      <input
                        type="text"
                        className="auth-input"
                        placeholder="Your full name"
                        value={form.name}
                        onChange={e => set('name', e.target.value)}
                        autoComplete="name"
                        autoFocus
                      />
                    </div>
                  )}
                  <div className="auth-input-wrap">
                    <div
                      className="auth-input-icon"
                      style={{ cursor: 'pointer', pointerEvents: 'all' }}
                      onClick={() => setShowPass(v => !v)}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </div>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="auth-input"
                      placeholder={mode === 'login' ? 'Your password' : 'Create a password (6+ chars)'}
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      autoFocus
                    />
                  </div>
                  {error && <p className="auth-error">{error}</p>}
                   <button
                      type="submit"
                      className="btn btn-primary auth-submit-btn"
                      disabled={loading}
                      style={{ width: '100%' }}
                    >
                      {loading
                        ? <><Loader2 size={16} className="auth-spinner" /> Processing…</>
                        : mode === 'login' ? 'Sign In' : 'Create Account'
                      }
                    </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Mode toggle */}
          <p className="auth-toggle-text">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              className="auth-toggle-link"
              onClick={() => setMode(m => m === 'login' ? 'signup' : 'login')}
            >
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          {/* Terms */}
          <p className="auth-terms">
            By continuing, you agree to our{' '}
            <a href="/terms">Terms of Service</a> and{' '}
            <a href="/privacy">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
