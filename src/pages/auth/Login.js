import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import SocialLoginButtons from '../../components/common/SocialLoginButtons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [demoAvailable, setDemoAvailable] = useState(false);
  const [resetToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('reset'));
  const [passwordMode, setPasswordMode] = useState(resetToken ? 'reset' : 'login');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, quickLogin, getRoleDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    api.get('/auth/demo-accounts', { signal: controller.signal })
      .then(() => setDemoAvailable(true)).catch(() => {});
    return () => controller.abort();
  }, []);

  const socialMessage = ({
    verify: 'Open the verification email in this browser to finish signing in.',
    email: 'Share an email with the provider to continue.',
    'verification-unavailable': 'Email verification is temporarily unavailable.',
    link: 'Sign in with your existing password, then link the provider from your customer profile.',
    failed: 'Social sign-in could not be completed. Please try again.'
  })[new URLSearchParams(location.search).get('social')];

  useEffect(() => {
    if (resetToken) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, [resetToken]);

  const redirectUser = (loggedInUser) => {
    const from = location.state?.from?.pathname;
    if (from && from !== '/login') {
      navigate(from, { replace: true });
    } else {
      navigate(getRoleDashboardPath(loggedInUser.role), { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (passwordMode === 'forgot') {
        const { data } = await api.post('/auth/password/forgot', { email });
        setMessage(data.message);
        return;
      }
      if (passwordMode === 'reset') {
        const { data } = await api.post('/auth/password/reset', { token: resetToken, password });
        setMessage(data.message);
        setPassword('');
        setPasswordMode('login');
        return;
      }
      const loggedInUser = await login(email, password);
      redirectUser(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (role) => {
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await quickLogin(role);
      redirectUser(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || 'Quick login failed.');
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
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative background glow */}
        <div style={{
          position: 'absolute',
          top: '-15%',
          right: '-15%',
          width: '450px',
          height: '450px',
          background: 'radial-gradient(circle, rgba(201, 149, 58, 0.15) 0%, rgba(22, 36, 53, 0) 70%)',
          borderRadius: '50%'
        }} />

        <div style={{ position: 'relative', textAlign: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 5vw, 4rem)',
              fontWeight: 700,
              lineHeight: 1.1,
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
            An E-Commerce Web Application
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="auth-panel" style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ marginBottom: '28px' }}>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '32px',
              fontWeight: 700,
              color: 'var(--color-primary)',
              marginBottom: '8px'
            }}>
              Welcome Back
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
              Sign in to access your designated role portal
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

          {/* Form */}
          {message && <p role="status" style={{ marginBottom: '16px' }}>{message}</p>}
          {socialMessage && <p role="status" style={{ marginBottom: '16px' }}>{socialMessage}</p>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {passwordMode !== 'reset' && <div>
              <label className="input-label" htmlFor="login-email">Email Address</label>
              <input id="login-email" autoComplete="email"
                type="email"
                required
                className="input-field"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>}

            {passwordMode !== 'forgot' && <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="input-label" htmlFor="login-password">{passwordMode === 'reset' ? 'New password' : 'Password'}</label>
                {passwordMode === 'login' && <button type="button" className="btn btn-secondary"
                  onClick={() => { setError(''); setMessage(''); setPasswordMode('forgot'); }}>Forgot password?</button>}
              </div>
              <div style={{ position: 'relative' }}>
                <input id="login-password" autoComplete={passwordMode === 'reset' ? 'new-password' : 'current-password'}
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input-field"
                  placeholder="••••••••"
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
            </div>}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '15px', marginTop: '6px' }}
            >
              {submitting ? 'Please wait?' : ({ login: 'Sign In to Portal', forgot: 'Send reset link', reset: 'Reset password' })[passwordMode]}
              <ArrowRight size={16} />
            </button>
          </form>
          {passwordMode === 'login' ? <SocialLoginButtons /> : <button type="button" className="btn btn-secondary" style={{ marginTop: '12px' }}
            onClick={() => { setError(''); setPasswordMode('login'); }}>Back to sign in</button>}

          {/* Link to Register */}
          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
            Do not have an account?{' '}
            <Link to="/register" style={{ color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'none' }}>
              Create an account
            </Link>
          </div>

          {demoAvailable && <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid var(--color-border)'
          }}>
            {/* <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
              marginBottom: '12px'
            }}>
              <UserCheck size={14} color="var(--color-secondary)" />
              1-Click Demo Evaluation Sign-In
            </div> */}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="btn btn-secondary"
                style={{ fontSize: '12px', padding: '8px', justifyContent: 'center' }}
              >
                Admin 
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('seller')}
                className="btn btn-secondary"
                style={{ fontSize: '12px', padding: '8px', justifyContent: 'center' }}
              >
                Seller
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('warehouse')}
                className="btn btn-secondary"
                style={{ fontSize: '12px', padding: '8px', justifyContent: 'center' }}
              >
                Warehouse 
              </button>
              
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}

