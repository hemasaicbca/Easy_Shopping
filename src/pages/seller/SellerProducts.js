import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Package, X, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../services/api';
import departmentPhotos from '../../config/departmentPhotos.json';

export default function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [toast, setToast] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: 'Skincare',
    stock: '',
    lowStockThreshold: '5',
    image: departmentPhotos.facialMist.url
  });

  const availableImages = [
    { label: 'Clarify Mist', path: departmentPhotos.facialMist.url },
    { label: 'Restore Serum', path: '/products/6b1fa734b294b1d0a8652e8eb12112774f88d2fe.png' },
    { label: 'Glow Mist', path: '/products/e782c497ee0e9d80db3b9db93d1f66d90c092963.png' },
    { label: 'Hydrate Mist', path: '/products/6fa8b7ef9c0e4f45dd45c5e8331842470d3f5e6c.png' },
    { label: 'Oak Armchair', path: departmentPhotos.armchair.url },
    { label: 'Chronograph', path: departmentPhotos.chronograph.url }
  ];

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products/seller/my-products');
      setProducts(res.data.products);
    } catch (err) {
      console.error('Error fetching seller products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      category: 'Skincare',
      stock: '25',
      lowStockThreshold: '5',
      image: availableImages[0].path
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      description: p.description || '',
      price: p.price,
      originalPrice: p.originalPrice ?? '',
      category: p.category,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold ?? 5,
      image: (p.images && p.images[0]) || availableImages[0].path
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to retire this product from the marketplace?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product successfully deleted.');
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.patch(`/products/${editingProduct._id}`, {
          ...formData,
          expectedStock: editingProduct.stock,
          images: [formData.image]
        });
        showToast('Product updated successfully.');
      } else {
        await api.post('/products', {
          ...formData,
          images: [formData.image]
        });
        showToast('New product added to catalog.');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save product.');
    }
  };

  return (
    <DashboardLayout
      title="Product Catalogue & Inventory"
      subtitle="Manage specifications, retail pricing in ₹ INR, and maintain stock availability"
    >
      {toast && (
        <div className="dashboard-toast">
          <span />
          {toast}
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Active Product List ({products.length})
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Products active in the marketplace and accessible by shoppers
            </p>
          </div>
          <button onClick={handleOpenAddModal} className="btn btn-gold" style={{ fontSize: '13px' }}>
            <Plus size={16} />
            <span>Add New Product</span>
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading products...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
            <Package size={48} color="var(--color-tertiary)" style={{ margin: '0 auto 12px' }} />
            <h4>No products listed yet</h4>
            <p style={{ fontSize: '14px', marginTop: '4px', marginBottom: '16px' }}>Click above to add your first product to Easy Shopping.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px' }}>Product</th>
                  <th style={{ padding: '12px' }}>Category</th>
                  <th style={{ padding: '12px' }}>Price</th>
                  <th style={{ padding: '12px' }}>Stock Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const isLowStock = p.stock <= (p.lowStockThreshold ?? 5);
                  return (
                    <tr key={p._id} style={{ borderBottom: '1px solid var(--color-border-light)' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={(p.images && p.images[0]) || availableImages[0].path}
                            alt={p.name}
                            style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '6px', backgroundColor: '#FAF8F5' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{p.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>ID: {p._id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--color-text-muted)' }}>
                        {p.category}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>₹{p.price.toLocaleString()}</div>
                        {p.originalPrice && (
                          <div style={{ fontSize: '11px', textDecoration: 'line-through', color: 'var(--color-tertiary)' }}>
                            ₹{p.originalPrice.toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        {isLowStock ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 700,
                            backgroundColor: '#FFF5F5',
                            color: '#C53030',
                            border: '1px solid #FEB2B2'
                          }}>
                            <AlertTriangle size={13} />
                            Only {p.stock} left
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 600,
                            backgroundColor: 'rgba(45, 106, 79, 0.1)',
                            color: '#2D6A4F'
                          }}>
                            {p.stock} units
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            style={{
                              background: 'none',
                              border: '1px solid var(--color-border)',
                              borderRadius: '6px',
                              padding: '6px',
                              cursor: 'pointer',
                              color: 'var(--color-primary)'
                            }}
                            title="Edit Product"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(p._id)}
                            style={{
                              background: 'none',
                              border: '1px solid var(--color-border)',
                              borderRadius: '6px',
                              padding: '6px',
                              cursor: 'pointer',
                              color: 'var(--color-danger)'
                            }}
                            title="Delete Product"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            maxWidth: '560px',
            width: '100%',
            padding: '32px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)' }}>
                {editingProduct ? 'Edit Product Specifications' : 'Add New Artisan Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="input-label">Product Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Valjean Labs REJUVENATE Oil"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="input-label">Category</label>
                <select
                  className="input-field"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Skincare">Skincare & Botanicals</option>
                  <option value="Watches">Precision Timepieces</option>
                  <option value="Home & Living">Home Atelier</option>
                  <option value="Fashion">Fashion & Accents</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label className="input-label">Price (₹ INR)</label>
                  <input
                    type="number"
                    required
                    className="input-field"
                    placeholder="899"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="input-label">Original Price (For Discount tag)</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="1199"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                <div>
                  <label className="input-label">Stock Inventory Quantity</label>
                  <input
                    type="number"
                    required
                    className="input-field"
                    placeholder="25"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                </div>
                <div>
                  <label className="input-label">Low Stock Alert Threshold</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="5"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="input-label">Description & Ingredients</label>
                <textarea
                  rows={3}
                  className="input-field"
                  placeholder="Detailed description of benefits, usage, and materials..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Image Selection from Figma Library */}
              <div>
                <label className="input-label">Product Image</label>
                <input className="input-field" aria-label="Product image URL" value={formData.image}
                  onChange={event => setFormData({ ...formData, image: event.target.value })}
                  placeholder="HTTPS image URL" required style={{ marginBottom: '10px' }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }}>
                  {availableImages.map((img) => {
                    const isSelected = formData.image === img.path;
                    return (
                      <div
                        key={img.path}
                        onClick={() => setFormData({ ...formData, image: img.path })}
                        style={{
                          border: isSelected ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          height: '56px',
                          backgroundColor: '#FAF8F5',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <img src={img.path} alt={img.label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Updates' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

