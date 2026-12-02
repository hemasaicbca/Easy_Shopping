import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Truck, ShieldCheck, RotateCcw, Plus, Minus, ArrowLeft, Check } from 'lucide-react';
import api from '../../services/api';
import { productPhoto } from '../../services/productPhoto';
import { useCart } from '../../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.product);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0', minHeight: '60vh' }}>
        <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '12px' }}>
          Product Not Found
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          The product you are looking for may have been retired or does not exist.
        </p>
        <Link to="/products" className="btn btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="container-custom">
        {/* Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: 'var(--color-text-muted)',
              fontWeight: 600
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to browsing</span>
          </button>
        </div>

        {/* Product Layout Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          gap: '48px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          padding: '40px'
        }}>
          {/* Left Image View */}
          <div style={{
            backgroundColor: '#FAF8F5',
            borderRadius: '12px',
            padding: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '440px',
            position: 'relative'
          }}>
            <img {...productPhoto(product)} alt={product.imageMetadata?.representative ? `Representative photo of ${product.subcategory}` : product.name} sizes="(max-width: 768px) 85vw, 48vw"
              style={{ maxWidth: '100%', maxHeight: '420px', objectFit: 'contain' }}
            />
            {discountPercent > 0 && (
              <span style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                backgroundColor: 'var(--color-secondary)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '4px'
              }}>
                {discountPercent}% SAVINGS
              </span>
            )}
          </div>

          {/* Right Product Details View */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              {/* Category & Merchant Brand */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  color: 'var(--color-secondary)'
                }}>
                  {product.category}
                </span>
                <span style={{ color: 'var(--color-border)' }}>•</span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  Merchant: <strong style={{ color: 'var(--color-primary)' }}>{product.sellerName || 'Aesthetic Ateliers'}</strong>
                </span>
              </div>

              {/* Title */}
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '34px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                lineHeight: 1.25,
                marginBottom: '14px'
              }}>
                {product.name}
              </h1>

              {/* Ratings */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', color: 'var(--color-secondary)' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>
                  {product.rating}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  ({product.numReviews} verified reviews)
                </span>
              </div>

              {/* Price & Savings */}
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '12px',
                paddingBottom: '24px',
                borderBottom: '1px solid var(--color-border-light)',
                marginBottom: '24px'
              }}>
                <span style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-primary)' }}>
                  ₹{product.price.toLocaleString()}
                </span>
                {product.originalPrice && (
                  <span style={{ fontSize: '18px', textDecoration: 'line-through', color: 'var(--color-tertiary)' }}>
                    ₹{product.originalPrice.toLocaleString()}
                  </span>
                )}
                <span style={{ fontSize: '12px', color: '#2D6A4F', fontWeight: 700, backgroundColor: 'rgba(45, 106, 79, 0.1)', padding: '3px 8px', borderRadius: '4px' }}>
                  Inclusive of all taxes
                </span>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '28px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                  Product Profile & Formulation
                </h4>
                <p style={{ fontSize: '14px', color: 'var(--color-text)', lineHeight: 1.6 }}>
                  {product.description}
                </p>
            {product.imageMetadata?.representative && (
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Representative product photograph</p>
            )}
              </div>

              {/* Stock Status Indicator */}
              <div style={{ marginBottom: '24px' }}>
                {product.stock > product.lowStockThreshold ? (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2D6A4F'
                  }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2D6A4F' }} />
                    In Stock • Available for immediate sortation dispatch
                  </span>
                ) : product.stock > 0 ? (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#C53030'
                  }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C53030' }} />
                    Low Stock Attention • Only {product.stock} units remaining in fulfillment hub
                  </span>
                ) : (
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-danger)' }}>
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons & Quantity */}
            <div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '28px' }}>
                {/* Quantity */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  padding: '4px'
                }}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    style={{
                      padding: '8px 12px',
                      background: 'none',
                      border: 'none',
                      cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                      color: quantity <= 1 ? 'var(--color-tertiary)' : 'var(--color-text)'
                    }}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ fontSize: '14px', fontWeight: 700, padding: '0 12px', minWidth: '32px', textAlign: 'center' }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    style={{
                      padding: '8px 12px',
                      background: 'none',
                      border: 'none',
                      cursor: quantity >= product.stock ? 'not-allowed' : 'pointer',
                      color: quantity >= product.stock ? 'var(--color-tertiary)' : 'var(--color-text)'
                    }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to Bag CTA */}
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="btn btn-gold"
                  style={{ flex: 1, padding: '14px 24px', fontSize: '15px', borderRadius: '8px' }}
                >
                  {added ? (
                    <>
                      <Check size={18} />
                      <span>Added to Shopping Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      <span>Add to Shopping Bag</span>
                    </>
                  )}
                </button>
              </div>

              {/* Reassurance Badges */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                paddingTop: '20px',
                borderTop: '1px solid var(--color-border-light)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  <Truck size={16} color="var(--color-secondary)" />
                  <span>Expedited Sortation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  <ShieldCheck size={16} color="var(--color-secondary)" />
                  <span>Escrow Safe Settlement</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  <RotateCcw size={16} color="var(--color-secondary)" />
                  <span>Synchronized Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

