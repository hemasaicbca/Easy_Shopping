import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShoppingBag, Star, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { productPhoto } from '../../services/productPhoto';
import { useCart } from '../../context/CartContext';

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pageCount, setPageCount] = useState(1);
  const page = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('featured');
  const { addToCart } = useCart();

  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || 'All';
    const searchFromUrl = searchParams.get('search') || '';
    setSelectedCategory(categoryFromUrl);
    setSearchQuery(searchFromUrl);

    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 24 });
        if (categoryFromUrl && categoryFromUrl !== 'All') params.append('category', categoryFromUrl);
        if (searchFromUrl) params.append('search', searchFromUrl);
        if (sortBy) params.append('sort', sortBy);

        const res = await api.get(`/products?${params.toString()}`, { signal: controller.signal });
        setProducts(res.data.products);
        setPageCount(Math.max(1, Math.ceil(res.data.total / res.data.limit)));
      } catch {
        if (!controller.signal.aborted) setProducts([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [page, searchParams, sortBy]);

  const handleCategoryChange = (cat) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('page');
    if (cat === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('page');
    if (searchQuery.trim()) {
      newParams.set('search', searchQuery.trim());
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const changePage = next => {
    const params = new URLSearchParams(searchParams);
    params.set('page', next);
    setSearchParams(params);
  };

  const categories = ['All', 'Skincare', 'Watches', 'Home & Living', 'Fashion'];

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="container-custom">
        {/* Header Breadcrumb & Title */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Catalog</span>
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '36px',
            fontWeight: 700,
            color: 'var(--color-primary)'
          }}>
            {selectedCategory === 'All' ? 'Complete Collection' : selectedCategory}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            Showing {products.length} verified artisan products
          </p>
        </div>

        {/* Filter & Sort Bar */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid var(--color-border)',
          padding: '16px 20px',
          marginBottom: '32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}>
          {/* Category Chips */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)', marginRight: '4px' }}>
              Category:
            </span>
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: isSelected ? '1px solid var(--color-secondary)' : '1px solid var(--color-border)',
                    backgroundColor: isSelected ? 'var(--color-secondary)' : '#FFFFFF',
                    color: isSelected ? '#FFFFFF' : 'var(--color-text)',
                    transition: 'all 150ms ease'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown & Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Filter by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '8px 32px 8px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--color-border)',
                  fontSize: '13px',
                  fontFamily: 'var(--font-ui)',
                  outline: 'none',
                  width: '180px'
                }}
              />
              <button
                type="submit"
                style={{
                  position: 'absolute',
                  right: '6px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-muted)'
                }}
              >
                <Search size={14} />
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: '#FFFFFF',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="featured">Featured / Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
            padding: '60px 20px',
            textAlign: 'center',
            color: 'var(--color-text-muted)'
          }}>
            <AlertCircle size={40} color="var(--color-tertiary)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
              No items found matching your criteria
            </h3>
            <p style={{ fontSize: '14px', marginBottom: '20px' }}>
              Try adjusting your search query or reset the category filters.
            </p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSearchParams({}); }}
              className="btn btn-secondary"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
            {products.map((p) => (
              <div
                key={p._id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid var(--color-border)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 180ms ease, box-shadow 180ms ease'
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
                        Low Stock • {p.stock} left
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
                      <span>{p.stock > 0 ? 'Add' : 'Out of stock'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && pageCount > 1 && (
          <nav aria-label="Catalogue pages" style={{ display: 'flex', gap: '14px', alignItems: 'center', justifyContent: 'center', marginTop: '32px' }}>
            <button className="btn btn-secondary" type="button" onClick={() => changePage(page - 1)} disabled={page <= 1}>Previous</button>
            <span>Page {page} of {pageCount}</span>
            <button className="btn btn-secondary" type="button" onClick={() => changePage(page + 1)} disabled={page >= pageCount}>Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}

