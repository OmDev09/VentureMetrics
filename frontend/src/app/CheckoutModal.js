'use client';

import React, { useState, useEffect } from 'react';
import { Ico } from './Ico';
import { API_BASE_URL } from './config';

export default function CheckoutModal({ open, onClose, plan, price, currentPlan = 'free', onUpgradeSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(plan);

  // Sync selectedPlan state when the modal receives a new plan prop
  useEffect(() => {
    if (open) {
      if (currentPlan === 'plus') {
        setSelectedPlan('pro');
      } else {
        setSelectedPlan(plan);
      }
    }
  }, [open, plan, currentPlan]);

  const selectedPrice = selectedPlan === 'plus' ? 100 : 199;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('auth_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/subscription/checkout`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to initialize subscription checkout');
      }

      if (data.mock) {
        // Simulated sandbox upgrade directly on one click
        const verifyRes = await fetch(`${API_BASE_URL}/api/subscription/verify`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            razorpay_payment_id: 'pay_mock_' + Math.random().toString(36).substring(7),
            razorpay_subscription_id: data.subscription_id,
            razorpay_signature: 'signature_mock_val',
            plan: selectedPlan
          })
        });

        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) {
          throw new Error(verifyData.error || 'Sandbox verification failed');
        }

        onUpgradeSuccess(selectedPlan);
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
          description: `Subscribe to ${selectedPlan.toUpperCase()} Plan`,
          image: '/favicon.ico',
          handler: async function (response) {
            try {
              setLoading(true);
              const verifyRes = await fetch(`${API_BASE_URL}/api/subscription/verify`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_subscription_id: response.razorpay_subscription_id,
                  razorpay_signature: response.razorpay_signature,
                  plan: selectedPlan
                })
              });

              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) {
                alert(verifyData.error || 'Payment verification failed');
              } else {
                onUpgradeSuccess(selectedPlan);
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
            <p>Select your premium tier subscription</p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <Ico name="x" />
          </button>
        </div>

        {/* Dynamic Plan Selector */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: '10px',
          padding: '4px',
          marginBottom: '16px',
          gap: '4px'
        }}>
          <button
            type="button"
            onClick={() => setSelectedPlan('plus')}
            disabled={currentPlan === 'plus'}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: currentPlan === 'plus' ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
              background: selectedPlan === 'plus' ? 'var(--indigo)' : 'transparent',
              color: selectedPlan === 'plus' ? '#ffffff' : 'var(--text-3)',
              opacity: currentPlan === 'plus' ? 0.5 : 1
            }}
          >
            {currentPlan === 'plus' ? 'Plus (Current)' : 'Plus (₹100/mo)'}
          </button>
          <button
            type="button"
            onClick={() => setSelectedPlan('pro')}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: selectedPlan === 'pro' ? 'var(--indigo)' : 'transparent',
              color: selectedPlan === 'pro' ? '#ffffff' : 'var(--text-3)'
            }}
          >
            Pro (₹199/mo)
          </button>
        </div>

        <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{selectedPlan === 'plus' ? 'Plus Plan' : 'Pro Plan'} Subscription</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-3)' }}>Billed monthly (cancel anytime)</div>
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)' }}>
            ₹{selectedPrice} <span style={{ fontSize: '0.8125rem', fontWeight: 400, color: 'var(--text-3)' }}>/mo</span>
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
            `Pay ₹${selectedPrice} & Subscribe`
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
