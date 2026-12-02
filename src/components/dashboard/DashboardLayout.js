import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingBag,
  TrendingUp,
  Warehouse,
  Truck,
  Users,
  Shield,
  Store,
  LogOut,
  ExternalLink,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Navigation items based on role
  const getNavLinks = () => {
    switch (user?.role) {
      case 'seller':
        return [
          { label: 'Overview', path: '/seller/dashboard', icon: <LayoutDashboard size={18} /> },
          { label: 'Products', path: '/seller/products', icon: <Package size={18} /> },
          { label: 'Customer Orders', path: '/seller/orders', icon: <ShoppingBag size={18} /> },
          { label: 'Sales Analytics', path: '/seller/analytics', icon: <TrendingUp size={18} /> },
          { label: 'Return Requests', path: '/seller/returns', icon: <RotateCcw size={18} /> }
        ];
      case 'warehouse':
        return [
          { label: 'Fulfillment Hub', path: '/warehouse/dashboard', icon: <Warehouse size={18} /> },
          { label: 'Incoming Orders', path: '/warehouse/incoming', icon: <ShoppingBag size={18} /> },
          { label: 'Packing Queue', path: '/warehouse/packing', icon: <Package size={18} /> },
          { label: 'Dispatch & Delivery', path: '/warehouse/dispatch', icon: <Truck size={18} /> }
        ];
      case 'admin':
        return [
          { label: 'Platform Telemetry', path: '/admin/dashboard', icon: <Shield size={18} /> },
          { label: 'User Governance', path: '/admin/users', icon: <Users size={18} /> },
          { label: 'Platform Orders', path: '/admin/orders', icon: <ShoppingBag size={18} /> },
          { label: 'Merchant Catalog', path: '/products', icon: <Boxes size={18} /> }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const getRoleHeaderBadge = () => {
    switch (user?.role) {
      case 'admin':
        return { label: 'LOGISTICS & GOVERNANCE', color: '#FFDEAD', text: '#281900' };
      case 'seller':
        return { label: 'MERCHANT ATELIER', color: '#DCEEFF', text: '#162435' };
      case 'warehouse':
        return { label: 'FULFILLMENT LOGISTICS', color: '#C6F6D5', text: '#1C4532' };
      default:
        return { label: 'WORKSPACE', color: '#EDF2F7', text: '#2D3748' };
    }
  };

  const badge = getRoleHeaderBadge();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FCF9F3' }}>
      {/* Persistent Left Sidebar */}
      <aside style={{
        width: '270px',
        backgroundColor: '#162435',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,0.06)',
        zIndex: 40
      }}>
        {/* Brand Wordmark & Role Label */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--color-wordmark)'
            }}>
              Easy Shopping
            </span>
          </Link>
          <div style={{ marginTop: '10px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '1px',
              padding: '3px 8px',
              borderRadius: '4px',
              backgroundColor: badge.color,
              color: badge.text,
              textTransform: 'uppercase'
            }}>
              {badge.label}
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div style={{ padding: '16px 12px', flex: 1, overflowY: 'auto' }}>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1px',
            color: 'var(--color-tertiary)',
            textTransform: 'uppercase',
            padding: '8px 12px 12px'
          }}>
            Navigation & Portals
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    color: isActive ? '#FFFFFF' : '#A0AEC0',
                    backgroundColor: isActive ? 'rgba(201, 149, 58, 0.2)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--color-secondary)' : '3px solid transparent',
                    transition: 'all 150ms ease'
                  }}
                >
                  <span style={{ color: isActive ? 'var(--color-secondary)' : 'inherit' }}>
                    {link.icon}
                  </span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Quick Switch to Storefront */}
          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#CBD5E0',
                textDecoration: 'none',
                backgroundColor: 'rgba(255,255,255,0.04)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Store size={16} />
                <span>Public Storefront</span>
              </div>
              <ExternalLink size={14} />
            </Link>
          </div>
        </div>

        {/* User Profile & Sign Out Footer */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: '#121E2C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-tertiary)' }}>
              {user?.storeName || user?.hubName || user?.role?.toUpperCase()}
            </div>
          </div>
          <button
            onClick={async () => {
              try {
                await logout();
                navigate('/login');
              } catch {
                window.alert('Could not sign out. Please try again.');
              }
            }}
            title="Sign Out"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-tertiary)',
              cursor: 'pointer',
              padding: '6px'
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowY: 'auto' }}>
        {/* Top Header Telemetry Bar */}
        <header style={{
          height: '64px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px'
        }}>
          {/* <div>
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.8px', color: '#2D6A4F', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2D6A4F' }} />
              Active System Synchronized • Auto-Refresh 5s
            </span>
          </div> */}

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Signed in as: <strong style={{ color: 'var(--color-primary)' }}>{user?.email}</strong>
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <div style={{ padding: '32px', flex: 1 }}>
          {(title || subtitle) && (
            <div style={{ marginBottom: '28px' }}>
              {title && (
                <h1 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '32px',
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  marginBottom: '6px'
                }}>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', maxWidth: '750px' }}>
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  );
}

