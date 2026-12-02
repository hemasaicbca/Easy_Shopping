import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, LogOut, LayoutDashboard, Menu, X, Shield, Store, Warehouse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { user, logout, getRoleDashboardPath } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Shield size={14} />;
      case 'seller':
        return <Store size={14} />;
      case 'warehouse':
        return <Warehouse size={14} />;
      default:
        return <User size={14} />;
    }
  };

  return (
    <header style={{ backgroundColor: 'var(--color-primary)', color: '#FFFFFF', position: 'sticky', top: 0, zIndex: 50 }}>
      {/* Top Banner Notice */}
      <div style={{
        backgroundColor: '#1E2834',
        padding: '6px 16px',
        fontSize: '12px',
        textAlign: 'center',
        color: 'var(--color-tertiary)',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
        <span>Complimentary expedited courier delivery on all orders above ₹1,499 </span>
      </div>

      {/* Main Nav Container */}
      <div className="container-custom" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px', gap: '20px' }}>
        {/* Brand Wordmark */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '26px',
            fontWeight: 700,
            letterSpacing: '-0.5px',
            color: 'var(--color-wordmark)'
          }}>
            Easy Shopping
          </span>
          {/* <span style={{
            fontSize: '10px',
            letterSpacing: '1px',
            backgroundColor: 'rgba(201, 149, 58, 0.2)',
            color: 'var(--color-secondary)',
            padding: '2px 8px',
            borderRadius: '999px',
            fontWeight: 700,
            textTransform: 'uppercase'
          }}>
            Official
          </span> */}
        </Link>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '520px', position: 'relative' }}>
          <input
            type="text"
            placeholder="Search luxury skincare, timepieces, home atelier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 42px 10px 16px',
              backgroundColor: '#FFFFFF',
              color: 'var(--color-text)',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              fontSize: '14px',
              fontFamily: 'var(--font-ui)',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            style={{
              position: 'absolute',
              right: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-primary)',
              padding: '6px'
            }}
          >
            <Search size={18} />
          </button>
        </form>

        {/* Actions / User menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          {/* Category Quick Link */}
          <Link
            to="/products"
            style={{
              color: '#FFFFFF',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: 500,
              opacity: 0.85,
              transition: 'opacity 150ms'
            }}
            onMouseEnter={(e) => (e.target.style.opacity = '1')}
            onMouseLeave={(e) => (e.target.style.opacity = '0.85')}
          >
            Explore Catalog
          </Link>

          {/* User Session Section */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Dashboard Shortcut for non-customer roles */}
              {user.role !== 'customer' && (
                <Link
                  to={getRoleDashboardPath(user.role)}
                  className="btn btn-gold"
                  style={{
                    padding: '6px 14px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    textDecoration: 'none'
                  }}
                >
                  <LayoutDashboard size={14} />
                  <span>{user.role.toUpperCase()} HUB</span>
                </Link>
              )}

              {/* Customer Orders link */}
              {user.role === 'customer' && (
                <Link
                  to="/orders"
                  style={{
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500
                  }}
                >
                  My Orders
                </Link>
              )}

              {/* Profile Link */}
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--color-wordmark)',
                  textDecoration: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  padding: '6px 12px',
                  borderRadius: '6px'
                }}
              >
                {getRoleIcon(user.role)}
                <span>{user.name.split(' ')[0]}</span>
              </Link>

              {/* Logout Button */}
              <button
                onClick={() => logout().catch(() => window.alert('Could not sign out. Please try again.'))}
                title="Sign Out"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-tertiary)',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                style={{
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: 600,
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'background 150ms'
                }}
              >
                Sign In
              </Link>
            </div>
          )}

          {/* Cart Bag Trigger */}
          <button
            onClick={() => setIsCartOpen(true)}
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              color: '#FFFFFF',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center'
            }}
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag size={22} />
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-4px',
                backgroundColor: 'var(--color-secondary)',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: '#FFFFFF',
              cursor: 'pointer'
            }}
            className="mobile-toggle"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div style={{
        backgroundColor: '#24303E',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '8px 0',
        overflowX: 'auto'
      }}>
        <div className="container-custom" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {[
            { label: 'All Categories', path: '/products' },
            { label: 'Skincare & Botanicals', path: '/products?category=Skincare' },
            { label: 'Home Atelier', path: '/products?category=Home%20%26%20Living' },
            { label: 'Precision Timepieces', path: '/products?category=Watches' },
            { label: 'Fashion & Accents', path: '/products?category=Fashion' }
          ].map((cat) => (
            <Link
              key={cat.label}
              to={cat.path}
              style={{
                color: '#CBD5E0',
                textDecoration: 'none',
                fontSize: '13px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                transition: 'color 150ms'
              }}
              onMouseEnter={(e) => (e.target.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.target.style.color = '#CBD5E0')}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}

