import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { formatDeliveryEstimate } from '../../services/deliveryEstimate';
import { useCart } from '../../context/CartContext';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, subtotal, cartCount } = useCart();
  const navigate = useNavigate();

  const tax = Math.round(subtotal * 0.05);
  const shippingFee = subtotal >= 1500 ? 0 : 50;
  const totalAmount = subtotal + tax + shippingFee;

  if (cartItems.length === 0) {
    return (
      <div style={{ backgroundColor: 'var(--color-background)', minHeight: '80vh', padding: '80px 20px' }}>
        <div className="container-custom" style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          padding: '60px 20px',
          textAlign: 'center',
          maxWidth: '560px',
          margin: '0 auto'
        }}>
          <ShoppingBag size={56} color="var(--color-tertiary)" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
            Your Shopping Bag is Empty
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
            Browse our curated collections of botanical skincare, luxury timepieces, and artisan home furnishings.
          </p>
          <Link to="/products" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '15px' }}>
            Browse Curated Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="container-custom">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
          Shopping Bag ({cartCount} {cartCount === 1 ? 'item' : 'items'})
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '32px' }}>
          Review your items before progressing to secure checkout
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px', alignItems: 'flex-start' }}>
          {/* Items Table / Cards */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid var(--color-border)',
            padding: '28px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  style={{
                    display: 'flex',
                    gap: '20px',
                    paddingBottom: '24px',
                    borderBottom: '1px solid var(--color-border-light)',
                    alignItems: 'center'
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '90px',
                      height: '90px',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-surface-soft)',
                      padding: '8px'
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '12px', color: 'var(--color-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
                      {item.sellerName || 'Aesthetic Ateliers'}
                    </div>
                    <Link to={`/products/${item.productId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-primary)', margin: '4px 0' }}>
                        {item.name}
                      </h3>
                    </Link>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-secondary)', marginBottom: '12px' }}>
                      ₹{item.price.toLocaleString()}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--color-border)',
                        borderRadius: '6px'
                      }}>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          style={{ padding: '4px 10px', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: '13px', fontWeight: 700, padding: '0 8px' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          style={{ padding: '4px 10px', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '12px'
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link to="/products" style={{ color: 'var(--color-secondary)', fontWeight: 600, fontSize: '14px', textDecoration: 'none' }}>
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary Card */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid var(--color-border)',
            padding: '28px',
            position: 'sticky',
            top: '90px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '20px' }}>
              Order Summary
            </h3>
              <p style={{ fontSize: '13px', marginBottom: '16px' }}><strong>Estimated delivery</strong> {formatDeliveryEstimate()} if ordered today</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Subtotal ({cartCount} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Estimated GST (5%)</span>
                <span>₹{tax.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Courier Linehaul</span>
                <span>{shippingFee === 0 ? <strong style={{ color: '#2D6A4F' }}>COMPLIMENTARY</strong> : `₹${shippingFee}`}</span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingTop: '16px',
              borderTop: '1px solid var(--color-border)',
              marginBottom: '24px'
            }}>
              <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>Total Due</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-secondary)' }}>
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn btn-gold"
              style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '8px' }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '16px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              <ShieldCheck size={16} color="var(--color-secondary)" />
              <span>Simulated Escrow Protected Transaction</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

