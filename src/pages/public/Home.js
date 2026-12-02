import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Star, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import departmentPhotos from '../../config/departmentPhotos.json';
import { productPhoto } from '../../services/productPhoto';
import { useCart } from '../../context/CartContext';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/products?featured=true');
        setFeaturedProducts(res.data.products);
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    {
      title: 'Botanical Skincare',
      description: 'Vitamin mists, zinc serums, and barrier restoratives.',
      image: departmentPhotos.facialMist,
      path: '/products?category=Skincare'
    },
    {
      title: 'Precision Timepieces',
      description: 'Brushed steel chronographs and sapphire glass designs.',
      image: departmentPhotos.chronograph,
      path: '/products?category=Watches'
    },
    {
      title: 'Home Atelier',
      description: 'Solid oak armchairs, brass fixtures, and sculpted ceramics.',
      image: departmentPhotos.armchair,
      path: '/products?category=Home%20%26%20Living'
    }
  ];

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh' }}>
      {/* Editorial Hero Section */}
      <section style={{
        backgroundColor: '#1E2834',
        color: '#FFFFFF',
        padding: '80px 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle warm glow background */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '5%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(201, 149, 58, 0.2) 0%, rgba(30, 40, 52, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        <div className="container-custom" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          alignItems: 'center',
          gap: '48px',
          position: 'relative',
          zIndex: 1
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(201, 149, 58, 0.15)',
              color: 'var(--color-secondary)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '20px'
            }}>
              <Sparkles size={14} />
              Editorial Collection • 2026 Release
            </div>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '48px',
              lineHeight: 1.15,
              fontWeight: 700,
              color: '#FFFFFF',
              marginBottom: '20px',
              letterSpacing: '-1px'
            }}>
              Thoughtful living, curated for the modern aesthetic.
            </h1>

            <p style={{
              fontSize: '16px',
              color: 'var(--color-tertiary)',
              lineHeight: 1.6,
              marginBottom: '32px',
              maxWidth: '520px'
            }}>
              Explore our synchronized collection of botanical skincare formulations, precision-engineered chronographs, and artisanal home furnishings.
            </p>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-gold" style={{ padding: '14px 28px', fontSize: '15px' }}>
                <span>Explore Catalog</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/products?category=Skincare"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '14px 24px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  fontSize: '15px',
                  fontWeight: 600
                }}
              >
                Valjean Skincare Line
              </Link>
            </div>
          </div>

          {/* Hero Featured Product Card */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              maxWidth: '380px',
              width: '100%',
              color: 'var(--color-text)'
            }}>
              <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#F8F6F0', marginBottom: '20px' }}>
                <img
                  src="/products/6b1fa734b294b1d0a8652e8eb12112774f88d2fe.png"
                  alt="Valjean Labs RESTORE Serum"
                  style={{ width: '100%', height: '320px', objectFit: 'contain' }}
                />
                <span style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  backgroundColor: 'var(--color-secondary)',
                  color: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '4px 8px',
                  borderRadius: '4px',
                  textTransform: 'uppercase'
                }}>
                  Best Seller
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', color: 'var(--color-secondary)' }}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>4.9 (210 reviews)</span>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '6px' }}>
                Valjean Labs RESTORE Serum
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '16px', lineHeight: 1.4 }}>
                Niacinamide + Zinc barrier repair restorative serum.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)' }}>₹1,299</span>
                  <span style={{ fontSize: '14px', textDecoration: 'line-through', color: 'var(--color-tertiary)', marginLeft: '8px' }}>₹1,599</span>
                </div>
                <Link to="/products/prod_002" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                  View Item
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Categories */}
      <section style={{ padding: '64px 0' }}>
        <div className="container-custom">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1px',
              color: 'var(--color-secondary)',
              textTransform: 'uppercase'
            }}>
              Curated Collections
            </span>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '34px',
              fontWeight: 700,
              color: 'var(--color-primary)',
              marginTop: '6px'
            }}>
              Shop by Department
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {categories.map((c) => (
              <Link
                key={c.title}
                to={c.path}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 200ms ease, box-shadow 200ms ease',
                  display: 'flex',
                  flexDirection: 'column'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ height: '240px', backgroundColor: 'var(--color-surface-soft)', overflow: 'hidden' }}>
                  <img loading="lazy" decoding="async"
                    src={c.image.url}
                    alt={c.image.alt}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }}
                  />
                </div>
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '6px' }}>
                      {c.title}
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                      {c.description}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-secondary)', fontSize: '13px', fontWeight: 600, marginTop: '16px' }}>
                    <span>Browse Collection</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Showcase */}
      <section style={{ padding: '40px 0 80px', backgroundColor: '#F4F0E8' }}>
        <div className="container-custom">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '36px' }}>
            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '1px', color: 'var(--color-secondary)', textTransform: 'uppercase' }}>
                Handcrafted & Verified
              </span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
                Featured Curations
              </h2>
            </div>
            <Link to="/products" style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '14px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>View All Items</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <p>Loading curated catalogue...</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
              {featuredProducts.map((p) => (
                <div
                  key={p._id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid var(--color-border)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 180ms ease'
                  }}
                >
                  <Link to={`/products/${p._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ height: '240px', backgroundColor: '#FAF8F5', position: 'relative', overflow: 'hidden' }}>
                      <img {...productPhoto(p)} alt={p.imageMetadata?.representative ? `Representative photo of ${p.subcategory}` : p.name} loading="lazy" sizes="(max-width: 600px) 90vw, (max-width: 1000px) 40vw, 300px"
                        style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }}
                      />
                      {p.stock <= p.lowStockThreshold && (
                        <span style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          backgroundColor: '#FFF5F5',
                          color: '#C53030',
                          border: '1px solid #FEB2B2',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '4px'
                        }}>
                          Only {p.stock} left
                        </span>
                      )}
                    </div>
                  </Link>

                  <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-tertiary)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
                        {p.category}
                      </div>
                      <Link to={`/products/${p._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{
                          fontSize: '15px',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                          marginBottom: '6px',
                          lineHeight: 1.3
                        }}>
                          {p.name}
                        </h3>
                      </Link>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', color: 'var(--color-secondary)' }}>
                          <Star size={13} fill="currentColor" />
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                          {p.rating} ({p.numReviews})
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--color-border-light)' }}>
                      <div>
                        <div style={{ fontSize: '17px', fontWeight: 700, color: 'var(--color-primary)' }}>
                          ₹{p.price.toLocaleString()}
                        </div>
                        {p.originalPrice && (
                          <div style={{ fontSize: '12px', textDecoration: 'line-through', color: 'var(--color-tertiary)' }}>
                            ₹{p.originalPrice.toLocaleString()}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => addToCart(p, 1)}
                          disabled={p.stock <= 0}
                        className="btn btn-primary"
                        style={{ padding: '8px 14px', fontSize: '13px', borderRadius: '6px' }}
                      >
                        <ShoppingBag size={14} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

