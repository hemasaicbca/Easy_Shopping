import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';
import SocialLoginButtons from '../../components/common/SocialLoginButtons';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, getRoleDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const newUser = await register({
        name,
        email,
        password,
        role,
        storeName: role === 'seller' ? storeName : undefined,
        phone
      });
      navigate(getRoleDashboardPath(newUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout" style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FBF8F2' }}>
      {/* Left Informational Brand Panel */}
      <div className="auth-panel" style={{
        flex: 1,
        backgroundColor: '#162435',
        color: '#FFFFFF',
        padding: '60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '32px',
              fontWeight: 700,
              color: 'var(--color-wordmark)'
            }}>
              Easy Shopping
            </span>
          </Link>
          <div style={{
            fontSize: '11px',
            letterSpacing: '1.2px',
            color: 'var(--color-secondary)',
            fontWeight: 700,
            textTransform: 'uppercase',
            marginTop: '8px'
          }}>
            Join The Curated Commerce Network
          </div>
        </div>

        <div style={{ maxWidth: '480px', margin: '40px 0' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(201, 149, 58, 0.2)',
            color: 'var(--color-secondary)',
            fontSize: '12px',
            fontWeight: 700,
            padding: '4px 12px',
            borderRadius: '999px',
            marginBottom: '16px'
          }}>
            <Sparkles size={13} />
            Instant Portal Access
          </span>

          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '36px',
            fontWeight: 700,
            lineHeight: 1.25,
            color: '#FFFFFF',
            marginBottom: '16px'
          }}>
            Experience seamless retail and fulfillment.
          </h2>

          <p style={{ fontSize: '15px', color: 'var(--color-tertiary)', lineHeight: 1.6 }}>
            Whether you are shopping for bespoke skincare or managing an artisan brand catalog, your account is integrated with automated warehouse logistics.
          </p>
        </div>

        <div style={{ fontSize: '12px', color: 'var(--color-tertiary)' }}>
          Easy Shopping • Designed with Playfair Display & Syne Typography
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="auth-panel" style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        overflowY: 'auto'
      }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '30px',
              fontWeight: 700,
              color: 'var(--color-primary)',
              marginBottom: '6px'
            }}>
              Create Account
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
              Join as a customer or register an artisan merchant store
            </p>
          </div>

          {error && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: '#FFF5F5',
              border: '1px solid #FEB2B2',
              borderRadius: '8px',
              color: '#C53030',
              fontSize: '13px',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Role Switcher */}
            <div>
              <label className="input-label">Account Role</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: role === 'customer' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                    backgroundColor: role === 'customer' ? 'var(--color-surface-soft)' : '#FFFFFF',
                    color: role === 'customer' ? 'var(--color-primary)' : 'var(--color-text-muted)'
                  }}
                >
                  Customer (Shopper)
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: role === 'seller' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                    backgroundColor: role === 'seller' ? 'var(--color-surface-soft)' : '#FFFFFF',
                    color: role === 'seller' ? 'var(--color-primary)' : 'var(--color-text-muted)'
                  }}
                >
                  Seller (Merchant)
                </button>
              </div>
            </div>

            <div>
              <label className="input-label">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Ananya Roy"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {role === 'seller' && (
              <div>
                <label className="input-label">Brand / Store Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="Valjean Botanical Studio"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="input-label">Email Address</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="input-label">Phone Number</label>
              <input
                type="tel"
                className="input-field"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input-field"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text-muted)',
                    display: 'flex'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '15px', marginTop: '8px' }}
            >
              {submitting ? 'Registering...' : 'Complete Registration'}
              <ArrowRight size={16} />
            </button>
          </form>
          {role === 'customer' && <SocialLoginButtons />}

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

