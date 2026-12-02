import React, { useState, useEffect } from 'react';
import { Lock, Download } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../services/api';

const colors = ['#C9953A', '#8A98A7', '#4E8870', '#76A8D7', '#D39871'];
const currency = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export default function AdminDashboard() {
  const [telemetry, setTelemetry] = useState(null);
  const [notice, setNotice] = useState('');
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await api.get('/admin/telemetry');
        if (active) setTelemetry(data);
      } catch {
        if (active) setNotice('Could not refresh platform data.');
      }
    }
    load();
    const timer = setInterval(load, 5000);
    return () => { active = false; clearInterval(timer); };
  }, []);

  async function exportAudit() {
    try {
      const { data } = await api.get('/admin/payment-audit', { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'easy-shopping-simulated-payment-audit.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice('Payment audit exported.');
    } catch {
      setNotice('Could not export the payment audit.');
    }
  }

  async function toggleCheckout() {
    setChanging(true);
    try {
      const { data } = await api.patch('/admin/checkout-control', { paused: !telemetry.checkoutPaused });
      setTelemetry(current => ({ ...current, checkoutPaused: data.checkoutPaused }));
      setNotice(data.checkoutPaused ? 'Checkout paused.' : 'Checkout resumed.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not change checkout availability.');
    } finally {
      setChanging(false);
    }
  }

  const metrics = telemetry?.metrics;
  const cards = [
    ['Delivered order value', metrics && currency(metrics.gmv), 'Gross value of delivered orders'],
    ['Platform orders', metrics?.ordersCount, metrics && `${metrics.pendingOrders} pending · ${metrics.deliveredOrders} delivered · ${metrics.cancelledOrders} cancelled`],
    ['Merchants', metrics?.merchantsCount, metrics && `${metrics.customersCount} customer accounts`],
    ['Active catalogue', metrics?.productsCount, metrics && `${metrics.availableProducts} in stock · ${metrics.lowStockProducts} at or below threshold`]
  ];

  return (
    <DashboardLayout title="Executive Telemetry & Hub Integrity" subtitle="Platform orders, sales, inventory and warehouse staffing">
      {notice && <p role="status" style={{ marginBottom: '16px' }}>{notice}</p>}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <button type="button" onClick={toggleCheckout} disabled={!telemetry || changing} className="btn btn-secondary">
          <Lock size={15} /> {telemetry?.checkoutPaused ? 'Resume checkout' : 'Pause checkout'}
        </button>
        <button type="button" onClick={exportAudit} className="btn btn-gold">
          <Download size={15} /> Export payment audit
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {cards.map(([label, value, detail]) => (
          <div className="card" key={label}>
            <p style={{ fontSize: '12px', textTransform: 'uppercase' }}>{label}</p>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: 700, margin: '8px 0' }}>{value ?? '—'}</p>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{detail}</p>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '24px' }}>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>Regional fulfillment</h3>
          {telemetry?.regionalHubs.length === 0 && <p>No warehouse hubs have staff assignments.</p>}
          {telemetry?.regionalHubs.map(hub => (
            <div key={hub.name} style={{ border: '1px solid var(--color-border)', borderRadius: '10px', padding: '16px', marginBottom: '10px' }}>
              <strong>{hub.name}</strong>
              <p>{hub.activeStaff} active of {hub.staff} assigned staff</p>
            </div>
          ))}
          <h3 style={{ fontFamily: 'var(--font-display)', margin: '20px 0 12px' }}>Order status</h3>
          {telemetry?.statusDistribution.map(({ name, value }) => <p key={name}>{name} · {value}</p>)}
        </div>
        <div style={{ backgroundColor: '#162435', borderRadius: '16px', color: '#fff', padding: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: '#fff' }}>Delivered merchandise by category</h3>
          {telemetry?.categoryDistribution.length > 0 ? (
            <div style={{ height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={telemetry.categoryDistribution} dataKey="value" innerRadius={50} outerRadius={80}>
                    {telemetry.categoryDistribution.map(({ name }, index) => <Cell key={name} fill={colors[index % colors.length]} />)}
                  </Pie>
                  <Tooltip formatter={value => currency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <p>No delivered sales available.</p>}
        </div>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>Monthly delivered order value</h3>
          {telemetry?.monthlyRevenue.length > 0 && (
            <div style={{ height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={telemetry.monthlyRevenue}>
                  <XAxis dataKey="month" /><YAxis /><Tooltip formatter={value => currency(value)} />
                  <Bar dataKey="revenue" fill="#C9953A" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>Best sellers by delivered units</h3>
          {telemetry?.bestSellers.map(item => <p key={item._id}>{item.name} · {item.units} units</p>)}
        </div>
      </div>
    </DashboardLayout>
  );
}
