import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function WarehouseInventory() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState(null);
  const [stock, setStock] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/warehouse/inventory', { params: { search: filter, page }, signal: controller.signal })
      .then(({ data }) => setResult(data))
      .catch(() => {
        if (!controller.signal.aborted) setNotice('Warehouse inventory could not load.');
      });
    return () => controller.abort();
  }, [filter, page, reload]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/warehouse/inventory/${editing._id}`, { stock: Number(stock), expectedStock: editing.stock });
      setEditing(null);
      setNotice('Stock updated.');
      setReload(value => value + 1);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Stock could not be updated.');
      if (error.response?.status === 409) {
        setEditing(null);
        setReload(value => value + 1);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" style={{ marginBottom: '24px' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px' }}>Warehouse inventory</h3>
      <form onSubmit={event => { event.preventDefault(); setEditing(null); setPage(1); setFilter(search.trim()); }}
        style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <input type="search" aria-label="Find warehouse inventory" className="input-field" placeholder="Search by product or SKU"
          value={search} onChange={event => setSearch(event.target.value)} style={{ maxWidth: '320px' }} />
        <button className="btn btn-secondary">Search</button>
      </form>
      {notice && <p role="status">{notice}</p>}
      {editing && (
        <form onSubmit={save} style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <label htmlFor="warehouse-stock">{editing.name}</label>
          <input id="warehouse-stock" className="input-field" type="number" min="0" step="1" required
            value={stock} onChange={event => setStock(event.target.value)} style={{ width: '110px' }} />
          <button className="btn btn-primary" disabled={saving}>Save stock</button>
          <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setEditing(null)}>Cancel</button>
        </form>
      )}
      {result?.products.length === 0 && <p>No matching products.</p>}
      {result?.products.map(product => (
        <div key={product._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '8px 0', borderBottom: '1px solid var(--color-border-light)' }}>
          <div><strong>{product.name}</strong><div style={{ fontSize: '12px' }}>{product.sku} · {product.stock} in stock</div></div>
          <button type="button" className="btn btn-secondary" disabled={saving}
            onClick={() => { setEditing(product); setStock(String(product.stock)); setNotice(''); }}>Adjust</button>
        </div>
      ))}
      {result?.total > result?.limit && (
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '12px' }}>
          <button type="button" className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button type="button" className="btn btn-secondary" disabled={page * result.limit >= result.total} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </section>
  );
}
