'use client';

import React, { useState, useEffect } from 'react';
import { Ico } from './Ico';

export default function CheckoutModal({ open, onClose, plan, price, onUpgradeSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Dynamically load Razorpay SDK
  useEffect(() => {
    if (!open) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      try {
        document.body.removeChild(script);
      } catch (err) {}
    };
  }, [open]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to initialize subscription checkout');
      }

      if (data.mock) {
        // Simulated sandbox upgrade directly on one click
        const verifyRes = await fetch('/api/subscription/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_payment_id: 'pay_mock_' + Math.random().toString(36).substring(7),
            razorpay_subscription_id: data.subscription_id,
            razorpay_signature: 'signature_mock_val',
            plan
          })
        });

        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          throw new Error(verifyData.error || 'Sandbox verification failed');
        }

        onUpgradeSuccess(plan);
        onClose();
      } else {
        // Trigger production Razorpay Checkout
        if (typeof window === 'undefined' || !window.Razorpay) {
          throw new Error('Payment gateway SDK not loaded. Check connection.');
        }

        const options = {
          key: data.key_id,
          subscription_id: data.subscription_id,
          name: 'Venture Metrics Ai',
          description: `Subscribe to ${plan.toUpperCase()} Plan`,
          image: '/favicon.ico',
          handler: async function (response) {
            try {
              setLoading(true);
              const verifyRes = await fetch('/api/subscription/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_subscription_id: response.razorpay_subscription_id,
                  razorpay_signature: response.razorpay_signature,
                  plan
                })
              });

              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) {
                alert(verifyData.error || 'Payment verification failed');
              } else {
                onUpgradeSuccess(plan);
                onClose();
              }
            } catch (err) {
              alert('Verification connection failed.');
            } finally {
              setLoading(false);
            }
          },
          prefill: {
            name: '',
            email: '',
          },
          theme: {
            color: '#6366f1'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth: 450 }}>
        <div className="modal-header">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico name="shield" style={{ color: 'var(--indigo)' }} />
              Secure Checkout
            </h2>
            <p>Upgrade to {plan === 'plus' ? 'Plus' : 'Pro'} Plan</p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <Ico name="x" />
          </button>
        </div>

        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{plan === 'plus' ? 'Plus Plan' : 'Pro Plan'} Subscription</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Billed monthly (cancel anytime)</div>
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)' }}>
            ₹{price} <span style={{ fontSize: '0.8125rem', fontWeight: 400, color: 'var(--text-3)' }}>/mo</span>
          </div>
        </div>

        {error && (
          <div style={{ color: 'var(--red)', background: 'rgba(239,68,68,0.1)', padding: '10px 12px', borderRadius: 'var(--radius)', fontSize: '0.875rem', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: '1.6', marginBottom: 20 }}>
          You will be redirected to Razorpay's secure checkout page to complete payment using UPI, Netbanking, or domestic credit/debit cards.
        </p>

        <button onClick={handleCheckout} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', height: 44 }} disabled={loading}>
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico name="loader" className="spin" style={{ width: 16, height: 16 }} />
              Loading Checkout Overlay...
            </span>
          ) : (
            `Pay ₹${price} & Subscribe`
          )}
        </button>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, color: 'var(--text-3)', fontSize: '0.75rem', marginTop: 20 }}>
          <Ico name="lock" style={{ width: 12, height: 12 }} />
          <span>SSL Secured payment processing via Razorpay.</span>
        </div>
      </div>
    </div>
  );
}
