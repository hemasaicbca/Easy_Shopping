import React, { useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck, QrCode, CreditCard, Banknote, Lock } from 'lucide-react';
import { formatDeliveryEstimate } from '../../services/deliveryEstimate';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function Checkout() {
  const { cartItems, cartReady, subtotal, getCheckoutCart, refreshCart } = useCart();
  const { user } = useAuth();
  const [placedOrderNumber, setPlacedOrderNumber] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [shippingAddress, setShippingAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: 'India',
    phone: user?.phone || ''
  });

  const checkoutKey = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const tax = Math.round(subtotal * 0.05);
  const shippingFee = subtotal >= 1500 ? 0 : 50;
  const totalAmount = subtotal + tax + shippingFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const { items, revision: cartRevision } = await getCheckoutCart();
      checkoutKey.current ||= crypto.randomUUID();
      const res = await api.post('/orders/checkout', {
        items, cartRevision, shippingAddress, paymentMethod
      }, { headers: { 'Idempotency-Key': checkoutKey.current } });

      setPlacedOrderNumber(res.data.order.orderNumber);
      refreshCart().catch(() => {});
    } catch (err) {
      if (err.response?.status >= 400 && err.response?.status < 500) {
        checkoutKey.current = null;
        refreshCart().catch(() => {});
      }
      setError(err.response?.data?.message || 'Failed to place order. Please check inventory availability.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrderNumber) return <Navigate to="/orders" replace state={{ newOrderNumber: placedOrderNumber }} />;
  if (!cartReady) return <p className="container-custom" role="status">Loading shopping bag?</p>;
  if (cartItems.length === 0) return <Navigate to="/cart" replace />;

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="container-custom">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
          Secure Checkout
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '32px' }}>
          Finalize dispatch destination and simulated transaction authorization
        </p>

        {error && (
          <div style={{
            padding: '14px 20px',
            backgroundColor: '#FFF5F5',
            border: '1px solid #FEB2B2',
            borderRadius: '8px',
            color: '#C53030',
            fontSize: '14px',
            marginBottom: '24px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '36px', alignItems: 'flex-start' }}>
            {/* Left Column: Shipping Address & Mock Payment */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Delivery Address Card */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid var(--color-border)',
                padding: '28px'
              }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '20px' }}>
                  1. Shipping & Sortation Address
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="input-label" htmlFor="shipping-street">Street / Apartment / Landmark</label>
                    <input id="shipping-street"
                      type="text"
                      required
                      className="input-field"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="input-label" htmlFor="shipping-city">City</label>
                    <input id="shipping-city"
                      type="text"
                      required
                      className="input-field"
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="input-label" htmlFor="shipping-state">State</label>
                    <input id="shipping-state"
                      type="text"
                      required
                      className="input-field"
                      value={shippingAddress.state}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="input-label" htmlFor="shipping-postalCode">Postal / PIN Code</label>
                    <input id="shipping-postalCode"
                      type="text"
                      required
                      className="input-field"
                      value={shippingAddress.postalCode}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="input-label" htmlFor="shipping-phone">Contact Phone</label>
                    <input id="shipping-phone"
                      type="tel"
                      required
                      className="input-field"
                      value={shippingAddress.phone}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Simulated Payment Card */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid var(--color-border)',
                padding: '28px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    2. Simulated Mock Payment Gateway
                  </h2>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.8px',
                    backgroundColor: 'rgba(201, 149, 58, 0.15)',
                    color: 'var(--color-secondary)',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    textTransform: 'uppercase'
                  }}>
                    Mock Simulation
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
                  Zero live transaction will take place. This is a simulated payment for testing purposes.
                </p>

                {/* Payment Method Selector */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                  {[
                    { id: 'UPI', label: 'UPI / QR', icon: <QrCode size={18} /> },
                    { id: 'Card', label: 'Credit / Debit', icon: <CreditCard size={18} /> },
                    { id: 'COD', label: 'Cash on Delivery', icon: <Banknote size={18} /> }
                  ].map((m) => {
                    const isSelected = paymentMethod === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id)}
                        style={{
                          padding: '14px 10px',
                          borderRadius: '10px',
                          border: isSelected ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                          backgroundColor: isSelected ? 'var(--color-surface-soft)' : '#FFFFFF',
                          color: isSelected ? 'var(--color-primary)' : 'var(--color-text-muted)',
                          fontWeight: 600,
                          fontSize: '13px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ color: isSelected ? 'var(--color-secondary)' : 'inherit' }}>
                          {m.icon}
                        </span>
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Payment Mock Content */}
                <div style={{
                  backgroundColor: 'var(--color-surface-soft)',
                  borderRadius: '10px',
                  padding: '20px',
                  border: '1px solid var(--color-border)'
                }}>
                  {paymentMethod === 'UPI' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <div style={{
                        width: '90px',
                        height: '90px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 700,
                        color: 'var(--color-primary)'
                      }}>
                        <div style={{ textAlign: 'center' }}>
                          <QrCode size={36} color="var(--color-primary)" style={{ margin: '0 auto 4px' }} />
                          <span>MOCK QR</span>
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)' }}>
                          Mock UPI Verification Active
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                          Simulated VPA: <strong>shopper@okaxis (Automated Test Pass)</strong>
                        </div>
                        <div style={{ fontSize: '11px', color: '#2D6A4F', marginTop: '6px', fontWeight: 600 }}>
                          ✓ Ready for instant settlement confirmation
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'Card' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>
                        Mock Card Authorization
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                        Card: 4111 •••• •••• 1111 (Visa Sandbox) • Exp: 12/28 • CVV: 789
                      </div>
                      <div style={{ fontSize: '11px', color: '#2D6A4F', fontWeight: 600 }}>
                        ✓ Instant test bank authorization configured
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'COD' && (
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)' }}>
                        Cash on Delivery Status Verification
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                        Simulated parcel handoff. Cash payment of ₹{totalAmount.toLocaleString()} to be collected by assigned delivery pilot.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Order Review & Placement */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid var(--color-border)',
              padding: '28px',
              position: 'sticky',
              top: '90px'
            }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '20px' }}>
                Order Summary
              </h2>
              <p style={{ fontSize: '13px', marginBottom: '16px' }}><strong>Estimated delivery</strong> {formatDeliveryEstimate()} if ordered today</p>

              {/* Items mini list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '220px', overflowY: 'auto', marginBottom: '20px', paddingRight: '4px' }}>
                {cartItems.map((item) => (
                  <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img src={item.image} alt={item.name} style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '4px', backgroundColor: '#F8F6F0' }} />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Qty: {item.quantity} × ₹{item.price.toLocaleString()}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', borderTop: '1px solid var(--color-border-light)', paddingTop: '16px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                  <span>Estimated GST (5%)</span>
                  <span>₹{tax.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                  <span>Expedited Hub Linehaul</span>
                  <span>{shippingFee === 0 ? <strong style={{ color: '#2D6A4F' }}>COMPLIMENTARY</strong> : `₹${shippingFee}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 700, color: 'var(--color-primary)', borderTop: '1px solid var(--color-border)', paddingTop: '12px' }}>
                  <span>Total Amount</span>
                  <span style={{ color: 'var(--color-secondary)' }}>₹{totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-gold"
                style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '8px' }}
              >
                {submitting ? (
                  <span>Transacting & Notifying Hub...</span>
                ) : (
                  <>
                    <Lock size={16} />
                    <span>Authorize & Place Order</span>
                  </>
                )}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '16px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                <ShieldCheck size={14} color="var(--color-secondary)" />
               
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

