import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: 'var(--color-primary-dark)', color: '#FFFFFF', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Value Proposition Strip */}
      <div style={{ backgroundColor: '#162435', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '28px 0' }}>
        <div className="container-custom" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ color: 'var(--color-secondary)' }}>
              <Truck size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>Expedited Hub Linehaul</h4>
              <p style={{ fontSize: '12px', color: 'var(--color-tertiary)' }}>Direct sortation across sovereign hubs</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ color: 'var(--color-secondary)' }}>
              <ShieldCheck size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>Simulated Escrow</h4>
              <p style={{ fontSize: '12px', color: 'var(--color-tertiary)' }}>Zero financial risk test environment</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ color: 'var(--color-secondary)' }}>
              <RotateCcw size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>Synchronized Returns</h4>
              <p style={{ fontSize: '12px', color: 'var(--color-tertiary)' }}>Direct merchant review & resolution</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ color: 'var(--color-secondary)' }}>
              <Clock size={28} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF' }}>Real-Time Milestone Sync</h4>
              <p style={{ fontSize: '12px', color: 'var(--color-tertiary)' }}>Instant order tracking at every stage</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container-custom" style={{ padding: '48px 24px 32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '40px' }}>
          <div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '28px',
              fontWeight: 700,
              color: 'var(--color-wordmark)'
            }}>
              Easy Shopping
            </span>
            <p style={{
              fontSize: '14px',
              color: 'var(--color-tertiary)',
              marginTop: '12px',
              lineHeight: 1.6,
              maxWidth: '340px'
            }}>
              A unified full-stack commerce ecosystem connecting shoppers, artisan merchants, and automated fulfillment hubs through a synchronized order state machine.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '16px', color: 'var(--color-secondary)' }}>
              Operational Portals
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <li><Link to="/login" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Merchant Studio</Link></li>
              <li><Link to="/login" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Warehouse Hub</Link></li>
              <li><Link to="/login" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Admin Governance</Link></li>
              <li><Link to="/products" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Customer Storefront</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '16px', color: 'var(--color-secondary)' }}>
              Product Curations
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <li><Link to="/products?category=Skincare" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Botanical Skincare</Link></li>
              <li><Link to="/products?category=Watches" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Chronograph Watches</Link></li>
              <li><Link to="/products?category=Home%20%26%20Living" style={{ color: '#CBD5E0', textDecoration: 'none' }}>Nordic Armchairs</Link></li>
              <li><Link to="/products" style={{ color: '#CBD5E0', textDecoration: 'none' }}>All Categories</Link></li>
            </ul>
          </div>

          {/* <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '16px', color: 'var(--color-secondary)' }}>
              Design Integrity
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-tertiary)', lineHeight: 1.6 }}>
              Crafted in strict fidelity to the Easy Shopping design tokens: Playfair Display, Syne, Warm Gold `#C9953A`, and Deep Blue-Grey `#2C3A4B`.
            </p>
          </div> */}
        </div>

        {/* Bottom Bar */}
        <div style={{
          marginTop: '40px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: 'var(--color-tertiary)'
        }}>
          <div>© 2026 Easy Shopping Inc. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Ledger</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

