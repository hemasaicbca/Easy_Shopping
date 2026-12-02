import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Package, LogOut } from 'lucide-react';
import SocialLoginButtons from '../../components/common/SocialLoginButtons';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const [edit, setEdit] = useState(null);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const fields = { street: 'Street', city: 'City', state: 'State', postalCode: 'Postal code', country: 'Country' };

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile(edit);
      setNotice('Contact and delivery details saved.');
      setEdit(null);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '80vh', padding: '40px 0 80px' }}>
      <div className="container-custom" style={{ maxWidth: '780px' }}>
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
            Customer Profile
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
            Manage contact details and delivery preferences
          </p>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          padding: '36px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          {/* User Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '28px', borderBottom: '1px solid var(--color-border-light)', marginBottom: '28px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-surface-soft)',
              color: 'var(--color-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: 700,
              border: '2px solid var(--color-border)'
            }}>
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)' }}>
                {user?.name}
              </h2>
              <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Account Role: <strong style={{ textTransform: 'capitalize', color: 'var(--color-secondary)' }}>{user?.role}</strong>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                <Mail size={14} color="var(--color-secondary)" />
                <span>Email Address</span>
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>
                {user?.email}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                <Phone size={14} color="var(--color-secondary)" />
                <span>Contact Phone</span>
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>
                {user?.phone || '?'}
              </div>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                <MapPin size={14} color="var(--color-secondary)" />
                <span>Delivery Address</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text)', lineHeight: 1.5 }}>
                {user?.address?.street ? [user.address.street, user.address.city, user.address.state, user.address.postalCode, user.address.country].filter(Boolean).join(', ') : '?'}
              </div>
            </div>
          </div>

          {notice && <p role="status" style={{ marginBottom: '12px' }}>{notice}</p>}
          {edit ? (
            <form onSubmit={save} style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
              <label htmlFor="profile-phone">Phone</label>
              <input id="profile-phone" className="input-field" type="tel" maxLength={40}
                value={edit.phone} onChange={event => setEdit({ ...edit, phone: event.target.value })} />
              {Object.entries(fields).map(([key, label]) => (
                <div key={key}>
                  <label className="input-label" htmlFor={`profile-${key}`}>{label}</label>
                  <input id={`profile-${key}`} className="input-field" maxLength={180} value={edit.address[key] || ''}
                    onChange={event => setEdit({ ...edit, address: { ...edit.address, [key]: event.target.value } })} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-primary" disabled={saving}>Save contact details</button>
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setEdit(null)}>Cancel</button>
              </div>
            </form>
          ) : <button type="button" className="btn btn-secondary" onClick={() => {
            setNotice('');
            setEdit({ phone: user?.phone || '', address: user?.address || {} });
          }}>Edit contact details</button>}
          {user?.role === 'customer' && <SocialLoginButtons link />}

          {/* Shortcuts */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '24px',
            borderTop: '1px solid var(--color-border-light)'
          }}>
            <Link to="/orders" className="btn btn-primary">
              <Package size={16} />
              <span>View Order History</span>
            </Link>

            <button onClick={() => logout().catch(() => setNotice('Could not sign out. Try again.'))} className="btn btn-secondary">
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

