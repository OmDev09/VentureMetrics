'use client';
import { useState, useEffect, useRef, Fragment } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AuthPage from './AuthPage';
import CinematicIntro from './CinematicIntro';
import { API_BASE_URL } from './config';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* ── Minimal icon components ─────────────────────────────────────────── */
const Icon = ({ d, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
    strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d={d} />
  </svg>
);

const icons = {
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  check: 'M20 6 9 17l-5-5',
  checkCircle: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  arrowLeft: 'M19 12H5M12 19l-7-7 7-7',
  chevDown: 'M6 9l6 6 6-6',
  x: 'M18 6 6 18M6 6l12 12',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  chart: 'M3 3v18h18M7 16l4-4 4 4 4-4',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  bulb: 'M9 21h6M12 3a6 6 0 0 1 6 6c0 2.22-1.21 4.16-3 5.2V17H9v-2.8C7.21 13.16 6 11.22 6 9a6 6 0 0 1 6-6z',
  dollar: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  sparkle: 'M12 3v1M12 20v1M3 12h1M20 12h1M5.6 5.6l.7.7M17.7 17.7l.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7',
  flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z',
  loader: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83',
  lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
  refresh: 'M1 4v6h6M23 20v-6h-6M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8h.01M12 12v4',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z',
  alertTri: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
};

const Ico = ({ name, ...props }) => <Icon d={icons[name] || icons.zap} {...props} />;

/* ── Persistent state (localStorage) ─────────────────────────────────── */
function useLocalState(key, init) {
  const [val, setVal] = useState(init);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setVal(JSON.parse(stored));
    } catch { }
    loaded.current = true;
  }, [key]);
  const write = (v) => {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { }
  };
  return [val, write, loaded];
}

/* ── Toast ────────────────────────────────────────────────────────────── */
function Toast({ msg, type, visible }) {
  const icons = { success: 'checkCircle', error: 'alertTri', info: 'info' };
  return (
    <div className={`toast ${type} ${visible ? 'show' : ''}`}>
      <Ico name={icons[type] || 'info'} />
      <span>{msg}</span>
    </div>
  );
}

/* ── Reusable Modal ───────────────────────────────────────────────────── */
function Modal({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <div className={`modal-backdrop ${open ? 'open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <Ico name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Auth Modal content ───────────────────────────────────────────────── */
function AuthModal({ open, onClose, onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset form and error states when opening/closing or switching modes
  useEffect(() => {
    setForm({ email: '', password: '', name: '' });
    setError('');
  }, [open, mode]);

  const handle = async (e) => {
    e.preventDefault();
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
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      onAuth(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}
      title={mode === 'login' ? 'Sign in to Venture Metrics Ai' : 'Create your account'}
      subtitle={mode === 'login' ? 'Continue your validation work' : 'Start validating your ideas today'}>
      <form onSubmit={handle}>
        {error && (
          <div style={{ color: 'var(--red)', background: 'rgba(239,68,68,0.1)', padding: '10px 12px', borderRadius: 'var(--radius)', fontSize: '0.875rem', marginBottom: 12 }}>
            {error}
          </div>
        )}
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="auth-name">Full name</label>
            <input id="auth-name" type="text" placeholder="Alex Johnson"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
        )}
        <div className="field">
          <label htmlFor="auth-email">Email</label>
          <input id="auth-email" type="email" placeholder="you@example.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required suppressHydrationWarning />
        </div>
        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <input id="auth-password" type="password" placeholder={mode === 'login' ? 'Your password' : 'Create a password'}
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <div className="modal-switch">
        {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
        <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
          {mode === 'login' ? 'Sign up' : 'Sign in'}
        </button>
      </div>
    </Modal>
  );
}

/* ── Header ───────────────────────────────────────────────────────────── */
export function Header({ user, onSignIn, onSignOut, onNavigate, view }) {
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="logo" onClick={() => onNavigate('home')} style={{ background: 'none', border: 'none', padding: 0 }}>
          <img src="/venturemetricslogo.png" alt="Venture Metrics Ai Logo" style={{ height: '32px', width: 'auto', display: 'block' }} />
          Venture Metrics Ai
        </button>
        <nav>
          {!user && (
            <ul className="header-nav">
              {['Features', 'Pricing', 'FAQ'].map(item => (
                <li key={item}>
                  <button onClick={() => onNavigate(item.toLowerCase())}>{item}</button>
                </li>
              ))}
            </ul>
          )}
        </nav>
        <div className="header-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('dashboard')}>
                Dashboard
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    display: 'block'
                  }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366f1, #818cf8)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    textTransform: 'uppercase',
                    flexShrink: 0
                  }}>
                    {user.name ? user.name[0] : (user.email ? user.email[0] : 'U')}
                  </div>
                </button>

                {profileOpen && (
                  <>
                    <div
                      onClick={() => setProfileOpen(false)}
                      style={{ position: 'fixed', inset: 0, zIndex: 998, cursor: 'default' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '40px',
                      right: 0,
                      width: '220px',
                      background: '#09090b',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      padding: '16px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.5)',
                      zIndex: 999,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      backdropFilter: 'blur(16px)',
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name || 'Founder'}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
                      </div>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setProfileOpen(false);
                          onSignOut();
                        }}
                        style={{ width: '100%', justifyContent: 'center' }}>
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={onSignIn}>Sign in</button>
              <button className="btn btn-primary btn-sm" onClick={onSignIn}>Get started</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/* ── Scroll animation hook ─────────────────────────────────────────────── */
function useScrollReveal(selector, options = {}) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const elements = document.querySelectorAll(selector);
    if (!elements.length) return;
    const {
      from = { opacity: 0, y: 50 },
      to = { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
      stagger = 0,
      start = 'top 88%',
    } = options;
    elements.forEach((el, i) => {
      gsap.fromTo(el, from, {
        ...to,
        delay: stagger ? i * stagger : 0,
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      });
    });
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, [selector]);
}


/* ── Landing page sections ────────────────────────────────────────────── */
function Hero({ onStart }) {
  const heroRef = useRef(null);
  const spotlightRef = useRef(null);

  // Entrance animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.anim-eyebrow',
        { opacity: 0, y: -24, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.7)', delay: 0.15 }
      );
      gsap.fromTo('.anim-title',
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out', delay: 0.3 }
      );
      gsap.fromTo('.anim-lead',
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.55 }
      );
      gsap.fromTo('.anim-cta',
        { opacity: 0, y: 20, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.5)', delay: 0.75 }
      );
      gsap.fromTo('.anim-trust',
        { opacity: 0 },
        { opacity: 1, duration: 0.6, delay: 1.1 }
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Spotlight mouse tracking
  useEffect(() => {
    const hero = heroRef.current;
    const spotlight = spotlightRef.current;
    if (!hero || !spotlight) return;
    const onMove = (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      spotlight.style.setProperty('--mx', x + '%');
      spotlight.style.setProperty('--my', y + '%');
      spotlight.classList.add('active');
    };
    const onLeave = () => spotlight.classList.remove('active');
    hero.addEventListener('mousemove', onMove);
    hero.addEventListener('mouseleave', onLeave);
    return () => {
      hero.removeEventListener('mousemove', onMove);
      hero.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef}>
      {/* Animated background orbs */}
      <div className="hero-orb hero-orb-1" />
      <div className="hero-orb hero-orb-2" />
      <div className="hero-orb hero-orb-3" />
      {/* Subtle dot-grid */}
      <div className="hero-grid" />
      {/* Mouse spotlight */}
      <div className="hero-spotlight" ref={spotlightRef} />

      <div className="container hero-content">
        <div className="hero-eyebrow anim-eyebrow">
          <span className="hero-eyebrow-dot" />
          Powered by Venture Metrics AI &nbsp;·&nbsp; 5,000+ ideas validated
        </div>
        <h1 className="anim-title">
          Know if your idea will work<br />
          <span className="gradient-text">before you invest a dollar</span>
        </h1>
        <p className="hero-lead anim-lead">
          Get a complete business analysis in under 60 seconds — market fit, competitors, risks,
          revenue model, and a roadmap to launch. Built for founders who move fast.
        </p>
        <div className="hero-cta anim-cta">
          <button
            id="hero-start-btn"
            className="btn btn-primary btn-lg"
            onClick={onStart}
          >
            Validate my idea — it's free
            <Ico name="arrow" />
          </button>
          <button
            className="btn btn-outline btn-lg"
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
          >
            See how it works
          </button>
        </div>
        <span className="hero-cta-note anim-trust">
          No credit card required · Results in &lt;60 seconds
        </span>
      </div>
    </section>
  );
}

function ProofStrip() {
  const logos = ['YC Alumni', 'Product Hunt', 'Indie Hackers', 'Hacker News', 'Buildspace'];
  return (
    <div className="proof-strip">
      <div className="proof-strip-inner">
        <span className="proof-strip-label">Trusted by founders from</span>
        <div className="proof-logos">
          {logos.map(l => <span key={l} className="proof-logo">{l}</span>)}
        </div>
      </div>
    </div>
  );
}

function PreviewPanel() {
  const [tab, setTab] = useState('overview');
  const tabs = ['overview', 'market', 'risks'];
  return (
    <div className="container">
      <div className="preview-panel">
        <div className="preview-topbar">
          <div className="preview-dots">
            <div className="preview-dot" />
            <div className="preview-dot" />
            <div className="preview-dot" />
          </div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Venture Metrics Ai — Business Validation Report</span>
        </div>
        <div className="preview-tab-row">
          {tabs.map(t => (
            <button key={t} className={`preview-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>
              {t}
            </button>
          ))}
        </div>
        <div className="preview-body">
          {tab === 'overview' && (
            <>
              <div className="report-summary-row">
                <div className="report-summary-meta">
                  <h3>AI-Powered Meal Planning App</h3>
                  <p>SaaS · Consumer · Food & Health</p>
                </div>
                <div className="score-badge">
                  <span className="score-num">82</span>
                  <span className="score-label">Viability</span>
                </div>
              </div>
              <div className="preview-metrics">
                {[
                  { label: 'Market Size', value: '$14.2B by 2027' },
                  { label: 'Competition Level', value: 'Medium–High' },
                  { label: 'Revenue Model', value: 'Freemium SaaS' },
                ].map(m => (
                  <div key={m.label} className="metric-cell">
                    <div className="metric-label">{m.label}</div>
                    <div className="metric-value">{m.value}</div>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === 'market' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Total Addressable Market', value: '$14.2B' },
                { label: 'Serviceable Market (3yr)', value: '$2.1B' },
                { label: 'Target Segment', value: 'Health-conscious millennials, 25–40' },
                { label: 'Growth Rate', value: '18.3% CAGR' },
              ].map(m => (
                <div key={m.label} className="metric-cell">
                  <div className="metric-label">{m.label}</div>
                  <div className="metric-value">{m.value}</div>
                </div>
              ))}
            </div>
          )}
          {tab === 'risks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { level: 'HIGH', text: 'Established players (Noom, MyFitnessPal) dominate app stores' },
                { level: 'MED', text: 'User retention in health apps averages only 30 days' },
                { level: 'LOW', text: 'Dietary API costs may increase at scale' },
              ].map(r => (
                <div key={r.text} style={{
                  display: 'flex', gap: 12, padding: '12px 14px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', alignItems: 'flex-start'
                }}>
                  <span style={{
                    fontSize: '0.6875rem', fontWeight: 700, padding: '2px 8px',
                    borderRadius: 4, background: r.level === 'HIGH' ? 'rgba(239,68,68,0.1)' : r.level === 'MED' ? 'rgba(245,158,11,0.1)' : 'rgba(34,197,94,0.1)',
                    color: r.level === 'HIGH' ? 'var(--red)' : r.level === 'MED' ? 'var(--amber)' : 'var(--green)',
                    flexShrink: 0
                  }}>{r.level}</span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>{r.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const steps = [
    { n: '01', title: 'Describe your idea', body: 'Tell us what you want to build — your product, target customer, and the problem it solves. Takes 2 minutes.' },
    { n: '02', title: 'AI runs deep analysis', body: 'Venture Metrics AI analyzes market data, competitive landscape, financials, and feasibility — all in under 60 seconds.' },
    { n: '03', title: 'Act on your report', body: 'Get a scored, structured report with clear next steps. Export it, share it with co-founders, or use it for pitching.' },
  ];
  useScrollReveal('.section-reveal-header', { from: { opacity: 0, y: 30 }, to: { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' } });
  useScrollReveal('.step-card', { from: { opacity: 0, y: 60, scale: 0.95 }, to: { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)' }, stagger: 0.15 });
  return (
    <section className="section" id="features">
      <div className="container">
        <div className="section-reveal-header" style={{ marginBottom: 40 }}>
          <p className="section-eyebrow">How it works</p>
          <h2 className="section-title">From idea to insight in 60 seconds</h2>
          <p className="section-lead muted">No spreadsheets. No expensive consultants. Just structured, actionable intelligence.</p>
        </div>
        <div className="steps-grid">
          {steps.map(s => (
            <div key={s.n} className="step-card">
              <div className="step-number">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Features() {
  const cards = [
    { icon: 'target', title: 'Market Fit Analysis', body: 'Evaluate product-market fit, TAM/SAM/SOM sizing, and real demand signals from search trends and consumer data.' },
    { icon: 'users', title: 'Competitive Intelligence', body: 'Map your competitive landscape, identify gaps, and find positioning angles your rivals have missed.' },
    { icon: 'shield', title: 'Risk Assessment', body: 'Identify regulatory, market, and operational risks with severity ratings so you can plan around them.' },
    { icon: 'dollar', title: 'Revenue Modeling', body: 'Get suggested pricing strategies, revenue models, and unit economics estimates tailored to your idea.' },
    { icon: 'chart', title: 'SWOT Analysis', body: 'A balanced view of strengths, weaknesses, opportunities, and threats — structured for clarity.' },
    { icon: 'map', title: '90-Day Launch Roadmap', body: 'A phased action plan with prioritized milestones so you know exactly what to do next.' },
  ];
  useScrollReveal('.analysis-card', { from: { opacity: 0, y: 40, scale: 0.95 }, to: { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' }, stagger: 0.1 });
  return (
    <section className="section-sm">
      <div className="container">
        <div className="section-reveal-header" style={{ marginBottom: 32 }}>
          <p className="section-eyebrow">What's in every report</p>
          <h2 className="section-title">Everything you need to decide with confidence</h2>
        </div>
        <div className="analysis-grid">
          {cards.map(c => (
            <div key={c.title} className="analysis-card">
              <div className="analysis-icon"><Ico name={c.icon} /></div>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing({ onStart, onSelectPlan }) {
  const plans = [
    {
      name: 'Free',
      price: 0,
      period: 'No card required',
      features: ['3 validations / 30 days', 'Overview & Market Size tabs', 'Locked SWOT & insights', 'PDF export'],
    },
    {
      name: 'Plus',
      price: 100,
      period: 'per month',
      features: ['10 validations / 30 days', 'Overview, Market, Segments, Pricing, Projections', 'Upgrade prompt for premium insights', 'Email support'],
    },
    {
      name: 'Pro',
      price: 199,
      period: 'per month',
      featured: true,
      features: ['20 validations / 30 days', 'Unlock all 9 sections', 'SWOT + Actionable Insights', 'Priority Venture Metrics AI model', '24/7 priority support'],
    },
  ];
  useScrollReveal('.pricing-card', {
    from: { opacity: 0, y: 60 },
    to: { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
    stagger: 0.12,
  });
  return (
    <section className="section" id="pricing">
      <div className="container">
        <div className="section-reveal-header" style={{ marginBottom: 40 }}>
          <p className="section-eyebrow">Pricing</p>
          <h2 className="section-title">Simple, transparent pricing</h2>
          <p className="section-lead muted">Start free. Upgrade when you need more.</p>
        </div>
        <div className="pricing-grid">
          {plans.map(p => (
            <div key={p.name} className={`pricing-card${p.featured ? ' featured' : ''}`}>
              <div className="pricing-name">{p.name}</div>
              <div className="pricing-price">
                {p.price === 0 ? 'Free' : <><sup>₹</sup>{p.price}</>}
              </div>
              <div className="pricing-period">{p.period}</div>
              <hr className="pricing-divider" />
              <ul className="pricing-features">
                {p.features.map(f => (
                  <li key={f}>
                    <Ico name="check" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                id={`pricing-${p.name.toLowerCase()}-btn`}
                className={`btn ${p.featured ? 'btn-primary' : 'btn-outline'}`}
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => {
                  if (p.price === 0) {
                    onStart();
                  } else {
                    if (onSelectPlan) {
                      onSelectPlan(p.name.toLowerCase(), p.price);
                    } else {
                      onStart();
                    }
                  }
                }}>
                {p.price === 0 ? 'Start for free' : `Get ${p.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    { quote: 'I used to spend two weeks on market research. Venture Metrics Ai gave me better insight in 40 seconds. I\'ve validated 6 ideas this month.', name: 'Marcus T.', role: 'Serial founder, 3x exits', initials: 'MT' },
    { quote: 'The SWOT and competitive analysis alone saved me from pursuing an idea with a fatal flaw I hadn\'t considered. Worth every penny.', name: 'Priya S.', role: 'Product Manager turned founder', initials: 'PS' },
    { quote: 'Showed the report to my co-founder and an angel investor. They were both impressed by how structured and honest the analysis was.', name: 'Jordan K.', role: 'YC S24 applicant', initials: 'JK' },
    { quote: 'The revenue model section completely changed how I was thinking about monetization. I switched from ads to SaaS and closed my first paying customer a week later.', name: 'Aisha M.', role: 'Indie hacker, $4k MRR', initials: 'AM' },
  ];
  useScrollReveal('.testimonial-card', {
    from: { opacity: 0, x: -40 },
    to: { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' },
    stagger: 0.13,
  });
  return (
    <section className="section-sm">
      <div className="container">
        <div className="section-reveal-header" style={{ marginBottom: 32 }}>
          <p className="section-eyebrow">From our users</p>
          <h2 className="section-title">Founders trust the analysis</h2>
        </div>
        <div className="testimonials-grid">
          {items.map(t => (
            <div key={t.name} className="testimonial-card">
              <p className="testimonial-quote">"{t.quote}"</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">{t.initials}</div>
                <div>
                  <div className="testimonial-name">{t.name}</div>
                  <div className="testimonial-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FAQ() {
  const [open, setOpen] = useState(null);
  const items = [
    { q: 'How accurate is the analysis?', a: 'Venture Metrics Ai uses advanced large language models, trained on extensive business and market data. The analysis is directional and strategic — it\'s designed to surface considerations you may have missed, not replace a professional market research firm. Think of it as a well-informed second opinion.' },
    { q: 'What data sources does it use?', a: 'The analysis is generated by Venture Metrics AI based on its training data, which includes business literature, market reports, competitive landscapes, and startup best practices. We don\'t connect to live market databases, but we prompt the model to reason from well-established business frameworks.' },
    { q: 'Can I validate ideas across any industry?', a: 'Yes. Venture Metrics Ai works across B2B SaaS, consumer apps, physical products, service businesses, marketplaces, and more. You can specify your industry, and the AI tailors its analysis accordingly.' },
    { q: 'Is my idea kept confidential?', a: 'Your inputs are sent to the Venture Metrics AI API for processing and are not stored on third-party servers by default. We do not sell or share your idea data. See our Privacy Policy for full details.' },
    { q: 'What\'s the difference between the free and Pro plans?', a: 'The free plan gives you 1 validation per month with the overview and market sections visible. Pro unlocks unlimited validations, the complete 8-section report (SWOT, risks, revenue model, roadmap), and team sharing.' },
  ];
  useScrollReveal('.faq-item', {
    from: { opacity: 0, y: 25 },
    to: { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
    stagger: 0.08,
  });
  return (
    <section className="section" id="faq">
      <div className="container" style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="section-reveal-header" style={{ marginBottom: 40 }}>
          <p className="section-eyebrow">FAQ</p>
          <h2 className="section-title">Common questions</h2>
        </div>
        <div className="faq-list">
          {items.map((item, i) => (
            <div key={i} className="faq-item">
              <button id={`faq-item-${i}`} className={`faq-q ${open === i ? 'open' : ''}`} onClick={() => setOpen(open === i ? null : i)}>
                {item.q}
                <Ico name="chevDown" />
              </button>
              {open === i && <div className="faq-a">{item.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTABanner({ onStart }) {
  return (
    <section className="section-sm">
      <div className="container">
        <div className="cta-banner">
          <h2>Your next idea is waiting to be validated</h2>
          <p>Join 5,000+ founders who use Venture Metrics Ai to move from idea to informed decision.</p>
          <div className="cta-row">
            <button id="cta-start-btn" className="btn btn-primary btn-lg" onClick={onStart}>
              Start validating — it's free
              <Ico name="arrow" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src="/venturemetricslogo.png" alt="Venture Metrics Ai Logo" style={{ height: '32px', width: 'auto', display: 'block' }} />
              Venture Metrics Ai
            </div>
            <p>AI-powered business validation for founders who move fast.</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <h5>Product</h5>
              <ul>
                <li><button onClick={() => onNavigate('features')}>Features</button></li>
                <li><button onClick={() => onNavigate('pricing')}>Pricing</button></li>
                <li><button onClick={() => onNavigate('faq')}>FAQ</button></li>
              </ul>
            </div>
            <div className="footer-col">
              <h5>Legal</h5>
              <ul>
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms of Service</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h5>Contact</h5>
              <ul>
                <li><a href="mailto:helloventuremetrics0@gmail.com">helloventuremetrics0@gmail.com</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', opacity: 0.7, textAlign: 'left', marginTop: '32px', borderTop: '1px solid var(--border)', paddingTop: '16px', lineHeight: '1.5', maxWidth: '800px' }}>
          Disclaimer: Venture Metrics Ai reports are generated using artificial intelligence. AI can make mistakes or generate inaccurate data. Please conduct your own independent primary market research and consult professionals before making financial or business decisions.
        </div>
        <div className="footer-bottom">
          <p>© 2025 Venture Metrics Ai. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

/* ── Multi-step input form ─────────────────────────────────────────────── */
const STEPS = [
  { id: 'basics', label: 'Idea basics' },
  { id: 'market', label: 'Market' },
  { id: 'model', label: 'Model' },
  { id: 'review', label: 'Review' },
];

export function ValidationForm({ onResult, onCancel }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    idea: '', problem: '', solution: '',
    industry: '', targetCustomer: '', geography: '',
    businessModel: '', stage: 'idea', investment: '',
    competitors: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const progress = ((step) / (STEPS.length - 1)) * 100;

  const handleSubmit = async () => {
    onResult({ form, status: 'loading' });
  };

  const canNext = () => {
    if (step === 0) return form.idea.trim().length > 10 && form.problem.trim().length > 5;
    if (step === 1) return form.industry.trim() && form.targetCustomer.trim();
    if (step === 2) return form.businessModel.trim();
    return true;
  };

  return (
    <div className="form-shell">
      {/* Progress */}
      <div className="form-progress">
        <div className="form-progress-steps">
          {STEPS.map((s, i) => (
            <Fragment key={s.id}>
              <div className={`form-progress-step${i < step ? ' done' : ''}${i === step ? ' active' : ''}`}>
                <div className="step-dot">
                  {i < step ? <Ico name="check" style={{ width: 10, height: 10 }} /> : i + 1}
                </div>
                <span style={{ whiteSpace: 'nowrap' }}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className="step-connector" />}
            </Fragment>
          ))}
        </div>
        <div className="form-bar-track">
          <div className="form-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Step 0 — Basics */}
      {step === 0 && (
        <>
          <div className="form-step-header">
            <h2>Tell us about your idea</h2>
            <p>Be specific — the more detail you give, the sharper the analysis.</p>
          </div>
          <div className="field">
            <label htmlFor="f-idea">What is your idea? *</label>
            <textarea id="f-idea" rows={3} placeholder="e.g. A SaaS platform that helps small restaurants manage their inventory and reduce food waste using AI forecasting."
              value={form.idea} onChange={e => set('idea', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-problem">What problem does it solve? *</label>
            <textarea id="f-problem" rows={2} placeholder="e.g. Restaurant owners lose 30% of their profit to food spoilage due to inaccurate ordering."
              value={form.problem} onChange={e => set('problem', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-solution">How does your solution work?</label>
            <textarea id="f-solution" rows={2} placeholder="Describe the product or service mechanism."
              value={form.solution} onChange={e => set('solution', e.target.value)} />
          </div>
        </>
      )}

      {/* Step 1 — Market */}
      {step === 1 && (
        <>
          <div className="form-step-header">
            <h2>Define your market</h2>
            <p>Help us understand who you're selling to and where.</p>
          </div>
          <div className="field">
            <label htmlFor="f-industry">Industry / Category *</label>
            <select id="f-industry" value={form.industry} onChange={e => set('industry', e.target.value)}>
              <option value="">Select industry…</option>
              {['SaaS / Software', 'Consumer App', 'Marketplace', 'E-commerce', 'Health & Wellness', 'Food & Beverage', 'FinTech', 'EdTech', 'Real Estate', 'Media & Entertainment', 'B2B Services', 'Physical Product', 'Other'].map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-customer">Target customer *</label>
            <input id="f-customer" type="text" placeholder="e.g. Independent restaurant owners in the US with under 50 seats"
              value={form.targetCustomer} onChange={e => set('targetCustomer', e.target.value)} />
          </div>
          <div className="fields-row">
            <div className="field">
              <label htmlFor="f-geo">Geography</label>
              <select id="f-geo" value={form.geography} onChange={e => set('geography', e.target.value)}>
                <option value="">Select region…</option>
                {['Global', 'United States', 'Europe', 'Southeast Asia', 'India', 'Latin America', 'Africa', 'Other'].map(o => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-stage">Current stage</label>
              <select id="f-stage" value={form.stage} onChange={e => set('stage', e.target.value)}>
                <option value="idea">Just an idea</option>
                <option value="research">Early research</option>
                <option value="prototype">Prototype / MVP</option>
                <option value="launched">Launched</option>
              </select>
            </div>
          </div>
        </>
      )}

      {/* Step 2 — Business model */}
      {step === 2 && (
        <>
          <div className="form-step-header">
            <h2>Business model</h2>
            <p>How you plan to make money and what you know about competitors.</p>
          </div>
          <div className="field">
            <label>Preferred business model *</label>
            <div className="model-grid">
              {[
                { key: 'SaaS subscription', desc: 'Monthly/annual recurring revenue' },
                { key: 'One-time purchase', desc: 'Single transaction per customer' },
                { key: 'Marketplace / Commission', desc: 'Take a cut of each transaction' },
                { key: 'Freemium', desc: 'Free tier + paid upgrades' },
                { key: 'Advertising', desc: 'Revenue from ad placements' },
                { key: 'Not sure yet', desc: 'Let the AI recommend one' },
              ].map(m => (
                <button key={m.key} id={`model-${m.key.replace(/\s/g, '-')}`}
                  className={`model-option${form.businessModel === m.key ? ' selected' : ''}`}
                  onClick={() => set('businessModel', m.key)} type="button">
                  <span className="model-option-label">{m.key}</span>
                  <span className="model-option-desc">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="field" style={{ marginTop: 16 }}>
            <label htmlFor="f-competitors">Known competitors (optional)</label>
            <input id="f-competitors" type="text" placeholder="e.g. Toast, Square for Restaurants, MarketMan"
              value={form.competitors} onChange={e => set('competitors', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-investment">Initial investment you can commit</label>
            <select id="f-investment" value={form.investment} onChange={e => set('investment', e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="0–$1k">$0 – $1,000 (bootstrapped)</option>
              <option value="$1k–$10k">$1,000 – $10,000</option>
              <option value="$10k–$100k">$10,000 – $100,000</option>
              <option value="$100k+">$100,000+</option>
            </select>
          </div>
        </>
      )}

      {/* Step 3 — Review */}
      {step === 3 && (
        <>
          <div className="form-step-header">
            <h2>Ready to validate</h2>
            <p>Review your inputs before we run the analysis.</p>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Your idea', val: form.idea },
              { label: 'Problem', val: form.problem },
              { label: 'Industry', val: form.industry },
              { label: 'Target customer', val: form.targetCustomer },
              { label: 'Business model', val: form.businessModel },
              { label: 'Geography', val: form.geography || '—' },
              { label: 'Stage', val: form.stage },
            ].map(r => r.val && (
              <div key={r.label} style={{ display: 'flex', gap: 12, fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-3)', minWidth: 140, flexShrink: 0 }}>{r.label}</span>
                <span style={{ color: 'var(--text-2)' }}>{r.val}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, padding: '14px 16px', background: 'var(--indigo-dim)', border: '1px solid var(--indigo-border)', borderRadius: 'var(--radius)', display: 'flex', gap: 10, fontSize: '0.875rem', color: 'var(--text-2)' }}>
            <Ico name="info" style={{ width: 16, height: 16, color: 'var(--indigo)', flexShrink: 0, marginTop: 1 }} />
            The full analysis takes 15–45 seconds depending on complexity.
          </div>
        </>
      )}

      {/* Navigation */}
      <div className="form-actions">
        <button id="form-back-btn" className="btn btn-ghost" onClick={step === 0 ? onCancel : () => setStep(s => s - 1)}>
          <Ico name="arrowLeft" />
          {step === 0 ? 'Cancel' : 'Back'}
        </button>
        {step < STEPS.length - 1 ? (
          <button id="form-next-btn" className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canNext()}>
            Continue <Ico name="arrow" />
          </button>
        ) : (
          <button id="form-submit-btn" className="btn btn-primary" onClick={handleSubmit}>
            Run analysis <Ico name="zap" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Loading screen ───────────────────────────────────────────────────── */
export function LoadingScreen({ idea }) {
  const [doneIdx, setDoneIdx] = useState(0);
  const tasks = [
    'Reading your idea inputs',
    'Analyzing market landscape',
    'Mapping the competition',
    'Evaluating revenue potential',
    'Identifying risks and blockers',
    'Building your roadmap',
    'Compiling final report',
  ];
  useEffect(() => {
    const id = setInterval(() => setDoneIdx(i => Math.min(i + 1, tasks.length - 1)), 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="loading-screen">
      <div className="spinner-ring" />
      <h2>Analyzing your idea</h2>
      <p>Venture Metrics AI is reviewing every angle — this takes 15–45 seconds.</p>
      <div className="loading-checklist">
        {tasks.map((t, i) => (
          <div key={t} className={`loading-item ${i < doneIdx ? 'done' : i === doneIdx ? 'running' : 'pending'}`}>
            {i < doneIdx
              ? <Ico name="checkCircle" />
              : i === doneIdx
                ? <Ico name="loader" />
                : <Ico name="compass" style={{ opacity: 0.3 }} />
            }
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}


/* ── Glass Table Renderers ───────────────────────────────────────────── */
const BADGE_MAP = {
  high: 'badge-red', medium: 'badge-amber', low: 'badge-green',
  good: 'badge-green', average: 'badge-amber', poor: 'badge-red',
  growing: 'badge-green', stable: 'badge-amber', declining: 'badge-red',
  critical: 'badge-red', opportunity: 'badge-green', threat: 'badge-red',
  yes: 'badge-green', no: 'badge-amber',
  primary: 'badge-blue', secondary: 'badge-violet', tertiary: 'badge-amber',
  subscription: 'badge-blue', freemium: 'badge-violet', 'one-time': 'badge-amber',
  pricier: 'badge-green', cheaper: 'badge-red', similar: 'badge-amber',
};
function badgeClass(val) {
  if (!val) return 'badge-blue';
  return BADGE_MAP[(val + '').toLowerCase()] || 'badge-blue';
}

function GlassTable({ columns, rows, sortable = false, striped = false }) {
  const [sort, setSort] = useState({ key: null, asc: true });
  const sorted = sort.key
    ? [...rows].sort((a, b) => {
      const av = a[sort.key] ?? ''; const bv = b[sort.key] ?? '';
      return sort.asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    })
    : rows;

  return (
    <div className="glass-table-wrapper">
      <table className="glass-table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key}
                className={sortable ? 'sortable' : ''}
                style={{ textAlign: col.align || 'left' }}
                onClick={() => sortable && setSort(s => ({ key: col.key, asc: s.key === col.key ? !s.asc : true }))}>
                {col.label}
                {sortable && <span className="sort-icon">↕</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={i} style={striped && i % 2 === 0 ? { background: 'rgba(255,255,255,0.015)' } : {}}>
              {columns.map(col => {
                const val = row[col.key] ?? '—';
                const isBadge = col.badge;
                const isArr = Array.isArray(val);
                return (
                  <td key={col.key} style={{ textAlign: col.align || 'left' }}>
                    {isBadge
                      ? <span className={`badge ${badgeClass(val)}`}>{val}</span>
                      : isArr
                        ? <ul style={{ margin: 0, paddingLeft: 16, listStyle: 'disc' }}>{val.map((v, j) => <li key={j} style={{ fontSize: '0.8rem' }}>{v}</li>)}</ul>
                        : col.bold
                          ? <strong>{val}</strong>
                          : val}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BarChart({ items, colorFn }) {
  return (
    <div className="bar-chart-row">
      {items.map((item, i) => (
        <div key={i} className="bar-item">
          <div className="bar-item-label" title={item.label}>{item.label}</div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${item.percentage || 0}%`, background: colorFn ? colorFn(i) : undefined }} />
          </div>
          <div className="bar-pct">{item.percentage}%</div>
        </div>
      ))}
    </div>
  );
}

/* ── Deep Report View ─────────────────────────────────────────────────── */
const DEEP_TABS = [
  { id: 'overview', label: 'Overview', icon: 'info' },
  { id: 'market', label: 'Market Size', icon: 'chart' },
  { id: 'segments', label: 'Segments', icon: 'users' },
  { id: 'pricing', label: 'Pricing', icon: 'compass' },
  { id: 'projections', label: 'Projections', icon: 'star' },
  { id: 'profitability', label: 'Profitability', icon: 'dollar' },
  { id: 'competition', label: 'Competition', icon: 'target' },
  { id: 'risks', label: 'Risks', icon: 'shield' },
  { id: 'action', label: 'Action Plan', icon: 'flag' },
];

export function ReportView({ data, form, onBack, user, onUpgradeTrigger }) {
  const [activeTab, setActiveTab] = useState('overview');

  const score = data?.viabilityScore ?? 0;
  const scoreColor = score >= 70 ? 'var(--green)' : score >= 45 ? 'var(--amber)' : 'var(--red)';
  const verdict = score >= 70 ? 'Promising' : score >= 45 ? 'Needs work' : 'High risk';
  const verdictClass = score >= 70 ? 'verdict-good' : 'verdict-warn';

  // Shortcuts
  const fm = data?.freeMetrics || {};
  const t1 = data?.tier1 || {};
  const t2 = data?.tier2 || {};
  const t3 = data?.tier3 || {};
  const ms = fm.marketSize || {};
  const pm = fm.profitMargins || {};
  const py = fm.profitYield || {};
  const eb = fm.economicsBreakdown || {};
  const cg = t1.competitiveGiants || {};
  const ma = t1.marketAnalysis || {};
  const ex = t1.execution || {};
  const ra = t2.riskAnalysis || {};
  const cs = t2.consumerSegments || {};
  const ps = t2.pricingStrategy || {};
  const rp = t3.revenueProjections || {};
  const go = t3.growthOpportunities || {};
  const ap = t3.actionPlan || {};
  const sw = t3.swot || data?.swot || {};

  const userPlan = user?.plan || 'free';
  const isTabLocked = (tabId) => {
    if (userPlan === 'pro') return false;
    if (userPlan === 'plus') {
      return ['profitability', 'competition', 'risks', 'action'].includes(tabId);
    }
    return ['segments', 'pricing', 'projections', 'profitability', 'competition', 'risks', 'action'].includes(tabId);
  };

  const renderLockedTabPrompt = (tabLabel, targetPlan, price) => {
    return (
      <div className="report-section" style={{ position: 'relative', overflow: 'hidden', minHeight: 350, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ filter: 'blur(8px)', opacity: 0.15, pointerEvents: 'none', width: '100%', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
          <div style={{ height: 32, background: 'var(--text)', borderRadius: 4 }} />
          <div style={{ height: 100, background: 'var(--text)', borderRadius: 4 }} />
          <div style={{ height: 60, background: 'var(--text)', borderRadius: 4 }} />
        </div>

        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'rgba(9,9,11,0.88)',
          padding: 24,
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)'
        }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--indigo)',
            marginBottom: 16
          }}>
            <Ico name="lock" style={{ width: 20, height: 20 }} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>Unlock {tabLabel} Analysis</h3>
          <p style={{ color: 'var(--text-3)', maxWidth: 450, fontSize: '0.875rem', marginBottom: 20, lineHeight: '1.6' }}>
            Unlock Competition Analysis, SWOT Insights, and Strategic Recommendations by upgrading your plan.
          </p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onUpgradeTrigger(targetPlan)}>
            Upgrade to {targetPlan.toUpperCase()} Plan (₹{price})
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="report-page">
      <div className="container">
        <div className="report-back">
          <button id="report-back-btn" className="btn btn-ghost btn-sm" onClick={onBack}>
            <Ico name="arrowLeft" /> Back to dashboard
          </button>
        </div>

        {/* Header */}
        <div className="report-header">
          <div className="report-header-left">
            <div className="report-tags">
              <span className="tag">{data?.industry || form?.industry || 'General'}</span>
              <span className={`tag ${verdictClass}`}>{verdict}</span>
              {data?.dataConfidence && <span className="tag">Confidence: {data.dataConfidence}</span>}
            </div>
            <h1>{data?.ideaTitle || form?.idea?.slice(0, 60) || 'Your Business Idea'}</h1>
            <p className="lead">{data?.summary || 'AI-generated deep market analysis'}</p>
          </div>
          <div className="report-score-box">
            <div className="big-score" style={{ color: scoreColor }}>{score}</div>
            <div className="score-sub">Viability<br />Score</div>
          </div>
        </div>

        {/* Quick stat row */}
        <div className="deep-metric-row" style={{ marginBottom: 28 }}>
          {[
            { label: 'Global Market', value: ms.globalValue || '—', sub: ms.growthRate || '' },
            { label: 'Break-Even', value: `${py.breakEvenMonths || '—'} months`, sub: `Year 1: ${py.year1 || '—'} margin` },
            { label: 'Startup Cost', value: ex.totalStartupCost || '—', sub: `${ex.timeToMarket || '—'} to market` },
            { label: 'Overall Risk', value: ra.overallRiskScore || '—', sub: ra.riskSummary?.slice(0, 40) || '' },
            { label: 'LTV:CAC', value: eb.unitEconomics?.ltvCacRatio || '—', sub: `CAC ${eb.unitEconomics?.cac || '—'}` },
            { label: 'Problem Severity', value: data?.problemSeverity || '—', sub: data?.executionDifficulty || '' },
          ].map(m => (
            <div key={m.label} className="deep-metric-card">
              <div className="dmc-label">{m.label}</div>
              <div className="dmc-value">{m.value}</div>
              {m.sub && <div className="dmc-sub">{m.sub}</div>}
            </div>
          ))}
        </div>

        {/* Tab nav */}
        <div className="deep-report-tabs">
          {DEEP_TABS.map(t => (
            <button key={t.id}
              className={`deep-report-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {t.label}
                {isTabLocked(t.id) && <Ico name="lock" style={{ width: 11, height: 11, opacity: 0.7, color: 'var(--indigo)' }} />}
              </span>
            </button>
          ))}
        </div>

        {/* ── OVERVIEW tab ────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="report-section">
            <div className="section-heading"><Ico name="info" /><h2>Overview</h2></div>
            <p className="section-body" style={{ marginBottom: 20 }}>{data?.overview}</p>

            <div className="meter-grid">
              {[
                { label: 'Problem Severity', value: data?.problemSeverity || '—' },
                { label: 'Innovation Level', value: data?.innovationLevel || '—' },
                { label: 'Execution Difficulty', value: data?.executionDifficulty || '—' },
                { label: 'Time to Revenue', value: data?.timeToRevenue || '—' },
              ].map(m => (
                <div key={m.label} className="meter-card">
                  <div className="meter-card-label">{m.label}</div>
                  <div className="meter-card-value">{m.value}</div>
                </div>
              ))}
            </div>

            {/* SWOT */}
            {userPlan === 'pro' ? (
              sw && Object.keys(sw).length > 0 && (
                <>
                  <p className="table-section-title" style={{ marginTop: 24 }}>SWOT Analysis</p>
                  <div className="swot-grid">
                    {Object.entries(sw).map(([k, items]) => (
                      <div key={k} className={`swot-box ${k[0].toLowerCase()}`}>
                        <div className="swot-label">{k}</div>
                        <ul className="swot-list">
                          {(Array.isArray(items) ? items : [items]).map((it, i) => <li key={i}>{it}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )
            ) : (
              <div style={{
                marginTop: 24,
                padding: '24px 20px',
                border: '1px dashed var(--border)',
                borderRadius: 'var(--radius)',
                background: 'rgba(9,9,11,0.4)',
                textAlign: 'center',
                position: 'relative'
              }}>
                <p className="table-section-title" style={{ marginTop: 0, opacity: 0.3 }}>SWOT Analysis</p>
                <div style={{ filter: 'blur(3px)', opacity: 0.15, pointerEvents: 'none', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ height: 60, background: 'var(--text)' }} />
                  <div style={{ height: 60, background: 'var(--text)' }} />
                </div>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
                    <Ico name="lock" style={{ width: 14, height: 14, color: 'var(--indigo)' }} />
                    Unlock SWOT Analysis
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => onUpgradeTrigger('pro')} style={{ color: 'var(--indigo)', fontSize: '0.75rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Upgrade to Pro to view SWOT
                  </button>
                </div>
              </div>
            )}

            {/* Verdict + recommendations */}
            {userPlan === 'pro' ? (
              <>
                {t3.verdict && (
                  <>
                    <p className="table-section-title" style={{ marginTop: 24 }}>Verdict</p>
                    <p className="section-body">{t3.verdict}</p>
                  </>
                )}
                {t3.recommendations?.length > 0 && (
                  <>
                    <p className="table-section-title" style={{ marginTop: 16 }}>Key Recommendations</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {t3.recommendations.map((rec, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, fontSize: '0.875rem', color: 'var(--text-2)' }}>
                          <Ico name="check" style={{ width: 14, height: 14, color: 'var(--green)', flexShrink: 0, marginTop: 2 }} />
                          {rec}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div style={{
                marginTop: 20,
                padding: '24px 20px',
                border: '1px dashed var(--border)',
                borderRadius: 'var(--radius)',
                background: 'rgba(9,9,11,0.4)',
                textAlign: 'center',
                position: 'relative'
              }}>
                <p className="table-section-title" style={{ marginTop: 0, opacity: 0.3 }}>Verdict & Actionable Insights</p>
                <div style={{ filter: 'blur(3px)', opacity: 0.15, pointerEvents: 'none', height: 40, background: 'var(--text)' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
                    <Ico name="lock" style={{ width: 14, height: 14, color: 'var(--indigo)' }} />
                    Unlock Actionable Insights
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => onUpgradeTrigger('pro')} style={{ color: 'var(--indigo)', fontSize: '0.75rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Upgrade to Pro to view recommendations
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── MARKET SIZE tab ───────────────────────────── */}
        {activeTab === 'market' && (
          <div className="report-section">
            <div className="section-heading"><Ico name="chart" /><h2>Market Size Analysis</h2></div>

            <div className="deep-metric-row">
              {[
                { label: 'Global Market', value: ms.globalValue || '—', sub: ms.year || '' },
                { label: 'India Market', value: ms.indiaValue || '—', sub: '' },
                { label: 'CAGR', value: ms.growthRate || '—', sub: '' },
                { label: '2030 Projected', value: ms.projectedValue2030 || '—', sub: '' },
                { label: 'Trend', value: ms.trend || '—', sub: '' },
                { label: 'TAM', value: (ma.tam || '').split('—')[0].trim() || '—', sub: '' },
              ].map(m => (
                <div key={m.label} className="deep-metric-card">
                  <div className="dmc-label">{m.label}</div>
                  <div className="dmc-value">{m.value}</div>
                  {m.sub && <div className="dmc-sub">{m.sub}</div>}
                </div>
              ))}
            </div>

            {ms.context && <div className="context-box">{ms.context}</div>}

            {ms.geographyBreakdown?.length > 0 && (
              <>
                <p className="table-section-title">Market by Geography</p>
                <GlassTable
                  columns={[
                    { key: 'region', label: 'Region', bold: true },
                    { key: 'share', label: '% Share', align: 'right' },
                    { key: 'value', label: 'Market Value', align: 'right' },
                  ]}
                  rows={ms.geographyBreakdown}
                  striped
                />
              </>
            )}

            {ms.segmentBreakdown?.length > 0 && (
              <>
                <p className="table-section-title">Market by Segment</p>
                <GlassTable
                  columns={[
                    { key: 'segment', label: 'Segment', bold: true },
                    { key: 'value', label: 'Value', align: 'right' },
                    { key: 'share', label: '% Share', align: 'right' },
                  ]}
                  rows={ms.segmentBreakdown}
                  striped
                />
              </>
            )}

            {ma.trendTable?.length > 0 && (
              <>
                <p className="table-section-title">Market Trends</p>
                <GlassTable
                  columns={[
                    { key: 'trend', label: 'Trend', bold: true },
                    { key: 'impact', label: 'Impact', badge: true, align: 'center' },
                    { key: 'direction', label: 'Type', badge: true, align: 'center' },
                    { key: 'timeframe', label: 'Timeframe', align: 'center' },
                    { key: 'description', label: 'Details' },
                  ]}
                  rows={ma.trendTable}
                  striped
                />
              </>
            )}

            {ma.customerPainPoints?.length > 0 && (
              <>
                <p className="table-section-title">Customer Pain Points</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ma.customerPainPoints.map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, fontSize: '0.875rem', color: 'var(--text-2)', padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--indigo)', flexShrink: 0, fontWeight: 700 }}>{i + 1}.</span>
                      {p}
                    </div>
                  ))}
                </div>
              </>
            )}

            {ma.indianMarketSpecifics && (
              <>
                <p className="table-section-title">India Market Specifics</p>
                <div className="deep-metric-row" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
                  <div className="deep-metric-card">
                    <div className="dmc-label">India Market Size</div>
                    <div className="dmc-value">{ma.indianMarketSpecifics.marketSize || '—'}</div>
                    <div className="dmc-sub">Growth: {ma.indianMarketSpecifics.growthRate || '—'}</div>
                  </div>
                  <div className="deep-metric-card">
                    <div className="dmc-label">Key India Players</div>
                    <div className="dmc-value" style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                      {(ma.indianMarketSpecifics.keyPlayers || []).join(', ') || '—'}
                    </div>
                    <div className="dmc-sub">{ma.indianMarketSpecifics.regulatoryNotes || ''}</div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── PROFITABILITY tab ─────────────────────────── */}
        {activeTab === 'profitability' && (
          isTabLocked('profitability') ? renderLockedTabPrompt('Profitability & Economics', 'pro', 199) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="dollar" /><h2>Profitability & Economics</h2></div>

              <div className="deep-metric-row">
                {[
                  { label: 'Avg Industry Margin', value: pm.average || '—', sub: `Low: ${pm.low || '—'}  High: ${pm.high || '—'}` },
                  { label: 'Year 1 Margin', value: py.year1 || '—', sub: '' },
                  { label: 'Year 2 Margin', value: py.year2 || '—', sub: '' },
                  { label: 'Year 3 Margin', value: py.year3 || '—', sub: '' },
                  { label: 'Break-Even', value: `${py.breakEvenMonths || '—'} months`, sub: '' },
                  { label: 'LTV:CAC', value: eb.unitEconomics?.ltvCacRatio || '—', sub: `Payback: ${eb.unitEconomics?.paybackPeriod || '—'}` },
                ].map(m => (
                  <div key={m.label} className="deep-metric-card">
                    <div className="dmc-label">{m.label}</div>
                    <div className="dmc-value">{m.value}</div>
                    {m.sub && <div className="dmc-sub">{m.sub}</div>}
                  </div>
                ))}
              </div>

              {pm.context && <div className="context-box">{pm.context}</div>}

              {pm.industryComparison?.length > 0 && (
                <>
                  <p className="table-section-title">Industry Comparison — Real Company Data</p>
                  <GlassTable
                    columns={[
                      { key: 'company', label: 'Company', bold: true },
                      { key: 'revenue', label: 'Revenue', align: 'right' },
                      { key: 'margin', label: 'Net Margin', align: 'right' },
                      { key: 'year', label: 'Year', align: 'center' },
                    ]}
                    rows={pm.industryComparison}
                    sortable striped
                  />
                </>
              )}

              {py.yearlyProjectionTable?.length > 0 && (
                <>
                  <p className="table-section-title">3-Year Financial Projection</p>
                  <GlassTable
                    columns={[
                      { key: 'year', label: 'Year', bold: true },
                      { key: 'revenue', label: 'Revenue', align: 'right' },
                      { key: 'expenses', label: 'Expenses', align: 'right' },
                      { key: 'profit', label: 'Profit', align: 'right' },
                      { key: 'margin', label: 'Margin', align: 'center' },
                    ]}
                    rows={py.yearlyProjectionTable}
                  />
                </>
              )}

              {py.context && <div className="context-box" style={{ marginTop: 12 }}>{py.context}</div>}

              {eb.revenueDrivers?.length > 0 && (
                <>
                  <p className="table-section-title">Revenue Drivers</p>
                  <BarChart items={eb.revenueDrivers} colorFn={i => ['#6366f1', '#8b5cf6', '#a78bfa'][i] || '#6366f1'} />
                </>
              )}

              {eb.costStructure?.length > 0 && (
                <>
                  <p className="table-section-title">Cost Structure</p>
                  <BarChart items={eb.costStructure} colorFn={i => ['#f87171', '#fb923c', '#fbbf24', '#34d399'][i] || '#f87171'} />
                </>
              )}

              {eb.unitEconomicsTable?.length > 0 && (
                <>
                  <p className="table-section-title">Unit Economics vs Industry Benchmark</p>
                  <GlassTable
                    columns={[
                      { key: 'metric', label: 'Metric', bold: true },
                      { key: 'yourBusiness', label: 'Your Business', align: 'center' },
                      { key: 'industryAvg', label: 'Industry Average', align: 'center' },
                      { key: 'status', label: 'Status', badge: true, align: 'center' },
                    ]}
                    rows={eb.unitEconomicsTable}
                  />
                </>
              )}

              {eb.context && <div className="context-box" style={{ marginTop: 12 }}>{eb.context}</div>}
            </div>
          )
        )}

        {/* ── COMPETITION tab ───────────────────────────── */}
        {activeTab === 'competition' && (
          isTabLocked('competition') ? renderLockedTabPrompt('Competitive Intelligence', 'pro', 199) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="target" /><h2>Competitive Intelligence</h2></div>

              {cg.yourEdge && (
                <div className="first-action-box" style={{ marginBottom: 20 }}>
                  <div className="first-action-icon"><Ico name="zap" /></div>
                  <div>
                    <div className="first-action-label">Your Competitive Edge</div>
                    <div className="first-action-text">{cg.yourEdge}</div>
                  </div>
                </div>
              )}

              {cg.entryBarriers?.length > 0 && (
                <>
                  <p className="table-section-title">Entry Barriers to Watch</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                    {cg.entryBarriers.map((b, i) => (
                      <div key={i} style={{ display: 'flex', gap: 10, fontSize: '0.875rem', color: 'var(--text-2)', padding: '10px 14px', background: 'rgba(248,113,113,0.06)', borderRadius: 'var(--radius)', border: '1px solid rgba(248,113,113,0.15)' }}>
                        <span style={{ color: '#F87171', flexShrink: 0, fontWeight: 700 }}>⚠</span>
                        {b}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {cg.competitorTable?.length > 0 && (
                <>
                  <p className="table-section-title">Competitor Intelligence — Real Data</p>
                  <GlassTable
                    columns={[
                      { key: 'company', label: 'Company', bold: true },
                      { key: 'founded', label: 'Founded', align: 'center' },
                      { key: 'country', label: 'Country' },
                      { key: 'revenue', label: 'Revenue', align: 'right' },
                      { key: 'valuation', label: 'Valuation', align: 'right' },
                      { key: 'marketShare', label: 'Mkt Share', align: 'right' },
                      { key: 'employees', label: 'Employees', align: 'right' },
                      { key: 'mainStrength', label: 'Key Strength' },
                      { key: 'mainWeakness', label: 'Key Weakness' },
                      { key: 'yourAdvantageOver', label: 'Your Advantage' },
                    ]}
                    rows={cg.competitorTable}
                    sortable striped
                  />
                </>
              )}

              {t3.competitorStrengthsWeaknesses?.deepDiveTable?.length > 0 && (
                <>
                  <p className="table-section-title">Deep Competitor Dive</p>
                  <GlassTable
                    columns={[
                      { key: 'company', label: 'Company', bold: true },
                      { key: 'revenue', label: 'Revenue', align: 'right' },
                      { key: 'founded', label: 'Founded', align: 'center' },
                      { key: 'strengths', label: 'Strengths' },
                      { key: 'weaknesses', label: 'Weaknesses' },
                      { key: 'opportunity', label: 'Your Opportunity' },
                      { key: 'threatLevel', label: 'Threat', badge: true, align: 'center' },
                    ]}
                    rows={t3.competitorStrengthsWeaknesses.deepDiveTable}
                    striped
                  />
                </>
              )}

              {t3.competitorStrengthsWeaknesses?.whitespaceOpportunities?.length > 0 && (
                <>
                  <p className="table-section-title">Whitespace Opportunities</p>
                  <div className="whitespace-grid">
                    {t3.competitorStrengthsWeaknesses.whitespaceOpportunities.map((op, i) => (
                      <div key={i} className="whitespace-card">💡 {op}</div>
                    ))}
                  </div>
                </>
              )}

              {ex.startupCostBreakdown?.length > 0 && (
                <>
                  <p className="table-section-title">Startup Cost Breakdown</p>
                  <GlassTable
                    columns={[
                      { key: 'item', label: 'Cost Item', bold: true },
                      { key: 'minCost', label: 'Min Cost', align: 'right' },
                      { key: 'maxCost', label: 'Max Cost', align: 'right' },
                      { key: 'essential', label: 'Essential?', badge: true, align: 'center' },
                    ]}
                    rows={ex.startupCostBreakdown}
                    striped
                  />
                </>
              )}
            </div>
          )
        )}

        {/* ── RISKS tab ─────────────────────────────────── */}
        {activeTab === 'risks' && (
          isTabLocked('risks') ? renderLockedTabPrompt('Risk Assessment', 'pro', 199) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="shield" /><h2>Risk Assessment</h2></div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span className="risk-score-badge">Overall Risk: {ra.overallRiskScore || '—'}</span>
                {ra.riskSummary && <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>{ra.riskSummary}</span>}
              </div>

              {ra.riskTable?.length > 0 && (
                <>
                  <p className="table-section-title">Risk Register</p>
                  <GlassTable
                    columns={[
                      { key: 'riskCategory', label: 'Category' },
                      { key: 'risk', label: 'Risk', bold: true },
                      { key: 'probability', label: 'Probability', badge: true, align: 'center' },
                      { key: 'impact', label: 'Impact', badge: true, align: 'center' },
                      { key: 'riskScore', label: 'Score', align: 'center' },
                      { key: 'mitigation', label: 'Mitigation' },
                      { key: 'timeline', label: 'Timeline' },
                    ]}
                    rows={ra.riskTable}
                    striped
                  />
                </>
              )}
            </div>
          )
        )}

        {/* ── SEGMENTS tab ──────────────────────────────── */}
        {activeTab === 'segments' && (
          isTabLocked('segments') ? renderLockedTabPrompt('Consumer Segments', 'plus', 100) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="users" /><h2>Consumer Segments</h2></div>

              {cs.segmentTable?.length > 0 && (
                <>
                  <p className="table-section-title">Customer Segment Breakdown</p>
                  <GlassTable
                    columns={[
                      { key: 'segment', label: 'Segment', bold: true },
                      { key: 'size', label: 'Market Size' },
                      { key: 'ageRange', label: 'Age', align: 'center' },
                      { key: 'income', label: 'Income' },
                      { key: 'willingness', label: 'Pay Willingness', badge: true },
                      { key: 'avgSpend', label: 'Avg Spend', align: 'right' },
                      { key: 'bestChannel', label: 'Best Channel' },
                      { key: 'priority', label: 'Priority', badge: true, align: 'center' },
                    ]}
                    rows={cs.segmentTable}
                    striped
                  />
                </>
              )}

              {cs.psychographics?.length > 0 && (
                <>
                  <p className="table-section-title">Psychographics</p>
                  <div className="whitespace-grid">
                    {cs.psychographics.map((p, i) => <div key={i} className="whitespace-card">🧠 {p}</div>)}
                  </div>
                </>
              )}

              {cs.buyingBehavior && (
                <>
                  <p className="table-section-title">Buying Behavior</p>
                  <div className="context-box">{cs.buyingBehavior}</div>
                </>
              )}
            </div>
          )
        )}

        {/* ── PRICING tab ───────────────────────────────── */}
        {activeTab === 'pricing' && (
          isTabLocked('pricing') ? renderLockedTabPrompt('Pricing Strategy', 'plus', 100) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="compass" /><h2>Pricing Strategy</h2></div>

              {ps.recommendedModel && (
                <div className="first-action-box" style={{ marginBottom: 20 }}>
                  <div className="first-action-icon"><Ico name="dollar" /></div>
                  <div>
                    <div className="first-action-label">Recommended Model</div>
                    <div className="first-action-text">{ps.recommendedModel}</div>
                    {ps.rationale && <div style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginTop: 6 }}>{ps.rationale}</div>}
                  </div>
                </div>
              )}

              {ps.pricingTable?.length > 0 && (
                <>
                  <p className="table-section-title">Pricing Tiers</p>
                  <GlassTable
                    columns={[
                      { key: 'tier', label: 'Tier', bold: true },
                      { key: 'price', label: 'Price', align: 'right' },
                      { key: 'targetSegment', label: 'Target' },
                      { key: 'features', label: 'Key Features' },
                      { key: 'expectedConversion', label: 'Conversion', align: 'center' },
                      { key: 'revenueContribution', label: 'Revenue %', align: 'center' },
                    ]}
                    rows={ps.pricingTable}
                    striped
                  />
                </>
              )}

              {ps.competitorPricingTable?.length > 0 && (
                <>
                  <p className="table-section-title">Competitor Pricing Comparison</p>
                  <GlassTable
                    columns={[
                      { key: 'competitor', label: 'Competitor', bold: true },
                      { key: 'lowestPrice', label: 'From', align: 'right' },
                      { key: 'highestPrice', label: 'To', align: 'right' },
                      { key: 'model', label: 'Model', badge: true, align: 'center' },
                      { key: 'positionVsYou', label: 'vs. You', badge: true, align: 'center' },
                    ]}
                    rows={ps.competitorPricingTable}
                    striped
                  />
                </>
              )}

              {ps.psychologicalPricingTips?.length > 0 && (
                <>
                  <p className="table-section-title">Psychological Pricing Tips</p>
                  <div className="whitespace-grid">
                    {ps.psychologicalPricingTips.map((tip, i) => <div key={i} className="whitespace-card">💡 {tip}</div>)}
                  </div>
                </>
              )}
            </div>
          )
        )}

        {/* ── PROJECTIONS tab ───────────────────────────── */}
        {activeTab === 'projections' && (
          isTabLocked('projections') ? renderLockedTabPrompt('Revenue Projections', 'plus', 100) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="star" /><h2>Revenue Projections</h2></div>

              {rp.assumptions?.length > 0 && (
                <>
                  <p className="table-section-title">Key Assumptions</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
                    {rp.assumptions.map((a, i) => (
                      <div key={i} style={{ fontSize: '0.875rem', color: 'var(--text-2)', display: 'flex', gap: 8 }}>
                        <span style={{ color: 'var(--text-3)' }}>→</span>{a}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {rp.projectionTable?.length > 0 && (
                <>
                  <p className="table-section-title">Revenue Scenarios</p>
                  <GlassTable
                    columns={[
                      { key: 'scenario', label: 'Scenario', bold: true },
                      { key: 'year1Revenue', label: 'Year 1', align: 'right' },
                      { key: 'year2Revenue', label: 'Year 2', align: 'right' },
                      { key: 'year3Revenue', label: 'Year 3', align: 'right' },
                      { key: 'year1Customers', label: 'Y1 Customers', align: 'right' },
                      { key: 'year3Customers', label: 'Y3 Customers', align: 'right' },
                      { key: 'probability', label: 'Probability', align: 'center' },
                    ]}
                    rows={rp.projectionTable}
                  />
                </>
              )}

              {rp.monthlyBreakdown?.length > 0 && (
                <>
                  <p className="table-section-title">Monthly Milestones</p>
                  <GlassTable
                    columns={[
                      { key: 'month', label: 'Month', bold: true },
                      { key: 'revenue', label: 'Revenue', align: 'right' },
                      { key: 'customers', label: 'Customers', align: 'right' },
                      { key: 'keyActivity', label: 'Key Activity' },
                    ]}
                    rows={rp.monthlyBreakdown}
                    striped
                  />
                </>
              )}

              {go.opportunityTable?.length > 0 && (
                <>
                  <p className="table-section-title">Growth Opportunity Matrix</p>
                  <GlassTable
                    columns={[
                      { key: 'opportunity', label: 'Opportunity', bold: true },
                      { key: 'marketPotential', label: 'Potential', align: 'right' },
                      { key: 'timeframe', label: 'Timeframe' },
                      { key: 'effort', label: 'Effort', badge: true, align: 'center' },
                      { key: 'impact', label: 'Impact', badge: true, align: 'center' },
                      { key: 'firstStep', label: 'First Step' },
                    ]}
                    rows={go.opportunityTable}
                    striped
                  />
                </>
              )}

              {go.adjacentMarkets?.length > 0 && (
                <>
                  <p className="table-section-title">Adjacent Markets</p>
                  <div className="whitespace-grid">
                    {go.adjacentMarkets.map((m, i) => <div key={i} className="whitespace-card">📈 {m}</div>)}
                  </div>
                </>
              )}

              {go.expansionStrategy && (
                <>
                  <p className="table-section-title">Expansion Strategy</p>
                  <div className="context-box">{go.expansionStrategy}</div>
                </>
              )}
            </div>
          )
        )}

        {/* ── ACTION PLAN tab ───────────────────────────── */}
        {activeTab === 'action' && (
          isTabLocked('action') ? renderLockedTabPrompt('90-Day Action Plan', 'pro', 199) : (
            <div className="report-section">
              <div className="section-heading"><Ico name="flag" /><h2>90-Day Action Plan</h2></div>

              {ap.firstThingsFirst && (
                <div className="first-action-box">
                  <div className="first-action-icon"><Ico name="zap" /></div>
                  <div>
                    <div className="first-action-label">Do This First — Today</div>
                    <div className="first-action-text">{ap.firstThingsFirst}</div>
                  </div>
                </div>
              )}

              {ap.actionTable?.length > 0 && (
                <>
                  <p className="table-section-title">Action Timeline</p>
                  <GlassTable
                    columns={[
                      { key: 'timeframe', label: 'When', bold: true },
                      { key: 'action', label: 'Action' },
                      { key: 'owner', label: 'Owner', align: 'center' },
                      { key: 'cost', label: 'Cost', align: 'right' },
                      { key: 'expectedOutcome', label: 'Expected Outcome' },
                      { key: 'priority', label: 'Priority', badge: true, align: 'center' },
                    ]}
                    rows={ap.actionTable}
                    striped
                  />
                </>
              )}

              {ex.phases?.length > 0 && (
                <>
                  <p className="table-section-title">Execution Phases</p>
                  <div className="roadmap-steps">
                    {ex.phases.map((ph, i) => (
                      <div key={i} className="roadmap-step">
                        <div className="roadmap-num">{i + 1}</div>
                        <div className="roadmap-content">
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600, marginBottom: 4 }}>{ph.duration} · {ph.cost}</div>
                          <h4>{ph.phase}</h4>
                          <p>{ph.milestone}</p>
                          {ph.actions?.length > 0 && (
                            <ul style={{ margin: '8px 0 0 16px', fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                              {ph.actions.map((a, j) => <li key={j}>{a}</li>)}
                            </ul>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {ap.kpiTable?.length > 0 && (
                <>
                  <p className="table-section-title">KPI Targets</p>
                  <GlassTable
                    columns={[
                      { key: 'kpi', label: 'KPI', bold: true },
                      { key: 'currentBaseline', label: 'Baseline', align: 'center' },
                      { key: 'month3Target', label: 'Month 3', align: 'center' },
                      { key: 'month6Target', label: 'Month 6', align: 'center' },
                      { key: 'month12Target', label: 'Month 12', align: 'center' },
                      { key: 'howToTrack', label: 'Track With' },
                    ]}
                    rows={ap.kpiTable}
                    striped
                  />
                </>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}




/* ── Dashboard ────────────────────────────────────────────────────────── */
export function Dashboard({ reports, user, onNewIdea, onViewReport, onUpgradeTrigger }) {
  const score = r => r?.data?.viabilityScore ?? 0;
  const remainingSearches = Math.max(0, (user?.maxSearches || 3) - (user?.searchesUsed || 0));
  const planLabel = user?.plan ? user.plan.toUpperCase() : 'FREE';

  return (
    <div className="dash-page">
      <div className="container">
        {/* Subscription Info Banner */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          background: 'rgba(99,102,241,0.06)',
          border: '1px solid rgba(99,102,241,0.15)',
          borderRadius: 'var(--radius)',
          padding: '16px 20px',
          marginBottom: 32,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              background: 'var(--indigo)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 800,
              padding: '4px 8px',
              borderRadius: 4,
              letterSpacing: '0.05em'
            }}>{planLabel} PLAN</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
              <strong>{remainingSearches}</strong> searches remaining this period
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {user?.nextResetDate && (
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                Resets on: {new Date(user.nextResetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            )}
            {user?.plan !== 'pro' && (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => onUpgradeTrigger(user?.plan === 'free' ? 'plus' : 'pro')}
                style={{ borderColor: 'rgba(99,102,241,0.4)', color: 'var(--indigo)', height: 32, padding: '0 12px', fontSize: '0.75rem' }}>
                Upgrade Plan
              </button>
            )}
          </div>
        </div>

        <div className="dash-header">
          <div>
            <h1>Good to see you, {user?.name?.split(' ')[0] || 'Founder'}</h1>
            <p>Here are all your validation reports.</p>
          </div>
          <button id="dash-new-btn" className="btn btn-primary" onClick={onNewIdea}>
            <Ico name="zap" /> New validation
          </button>
        </div>

        <div className="stat-row">
          {[
            { label: 'Ideas validated', value: reports.length, icon: 'bulb' },
            { label: 'Avg viability score', value: reports.length ? Math.round(reports.reduce((a, r) => a + score(r), 0) / reports.length) : '—', icon: 'chart' },
            { label: 'Best score', value: reports.length ? Math.max(...reports.map(r => score(r))) : '—', icon: 'star' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon"><Ico name={s.icon} /></div>
              <div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value">{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Reports */}
        <div className="reports-heading">
          <h2>Your reports ({reports.length})</h2>
        </div>

        {reports.length === 0 ? (
          <div className="empty-state">
            <p>No validations yet. Run your first one — it takes 60 seconds.</p>
            <button id="empty-new-btn" className="btn btn-primary" onClick={onNewIdea}>
              <Ico name="zap" /> Validate an idea
            </button>
          </div>
        ) : (
          <div className="reports-grid">
            {reports.map(r => {
              const s = score(r);
              const cardId = r._id || r.id;
              const title = r.data?.ideaTitle || r.ideaText?.slice(0, 50) || r.form?.idea?.slice(0, 50) || 'Untitled idea';
              const industryText = r.form?.industry || r.data?.industry || 'Unknown Industry';
              const targetCust = r.form?.targetCustomer || 'Validated Idea';
              return (
                <div key={cardId} className="report-card" id={`report-card-${cardId}`} onClick={() => onViewReport(r)}>
                  <div>
                    <div className="report-card-title">{title}</div>
                    <div className="report-card-desc">{industryText} · {targetCust}</div>
                  </div>
                  <div className="report-card-footer">
                    <span className={`report-score ${s >= 70 ? 'high' : s >= 45 ? 'mid' : 'low'}`}>
                      Score: {s}/100
                    </span>
                    <span className="report-meta">{new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Future ideas section */}
        {reports.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <div className="reports-heading" style={{ marginBottom: 8 }}>
              <h2>AI-suggested pivots</h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginBottom: 16 }}>Based on your validated ideas, these adjacent opportunities might be worth exploring.</p>
            <div className="future-grid">
              {[
                { tag: 'Adjacent', title: 'B2B version of your idea', desc: 'Selling the same solution to businesses instead of consumers often has a 3–5× higher LTV.' },
                { tag: 'Niche down', title: 'Hyper-focused vertical', desc: 'Pick one specific sub-industry and dominate it before expanding horizontally.' },
                { tag: 'Platform', title: 'Marketplace opportunity', desc: 'If your solution connects two groups, a marketplace model could 10× the revenue ceiling.' },
              ].map(f => (
                <div key={f.title} className="future-item">
                  <div className="future-item-tag">{f.tag}</div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Root app ─────────────────────────────────────────────────────────── */
export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: 'info', visible: false });

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
  };

  // Check if intro has been seen already (post-hydration)
  useEffect(() => {
    if (sessionStorage.getItem('venturemetrics_intro_seen') === 'true') {
      setShowIntro(false);
    }
  }, []);

  // Check user session on mount (know if we show Dashboard in Header)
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
          } else {
            setUser(null);
          }
        }
      } catch (err) {
        console.error('Session restore error:', err);
      }
    }
    checkSession();
  }, []);

  const navigateTo = (dest) => {
    if (['features', 'pricing', 'faq'].includes(dest)) {
      setTimeout(() => document.getElementById(dest)?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else if (dest === 'dashboard') {
      window.location.href = '/dashboard';
    } else if (dest === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStart = () => {
    if (!user) {
      window.location.href = '/auth';
    } else {
      window.location.href = '/dashboard';
    }
  };

  const handleSelectPlan = (plan) => {
    if (!user) {
      window.location.href = `/auth?plan=${plan}`;
    } else {
      window.location.href = `/dashboard?plan=${plan}`;
    }
  };

  const handleSignIn = () => {
    window.location.href = '/auth';
  };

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
    } catch (err) {
      showToast('Sign out failed', 'error');
    }
  };

  // Toggle landing-mode class on body
  useEffect(() => {
    document.body.classList.add('landing-mode');
    return () => document.body.classList.remove('landing-mode');
  }, []);

  return (
    <>
      {showIntro && (
        <CinematicIntro
          onEnter={() => {
            sessionStorage.setItem('venturemetrics_intro_seen', 'true');
            setShowIntro(false);
          }}
        />
      )}
      <Header user={user} onSignIn={handleSignIn} onSignOut={handleSignOut} onNavigate={navigateTo} view="home" />

      <main className="page-body">
        <Hero onStart={handleStart} />
        <ProofStrip />
        <PreviewPanel />
        <HowItWorks />
        <Features />
        <Pricing onStart={handleStart} onSelectPlan={handleSelectPlan} />
        <Testimonials />
        <FAQ />
        <CTABanner onStart={handleStart} />
      </main>

      <SiteFooter onNavigate={navigateTo} />
      <Toast msg={toast.msg} type={toast.type} visible={toast.visible} />
    </>
  );
}
