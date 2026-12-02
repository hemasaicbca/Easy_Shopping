import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../services/api';

export default function SellerAnalytics() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/orders/seller/analytics');
        setAnalytics(res.data);
      } catch (_err) {
        console.error('Error fetching analytics:', _err);
      }
    };
    fetchAnalytics();
  }, []);

  const monthlyData = analytics?.monthlyRevenue || [];
  const pieData = analytics?.statusDistribution || [];
  const bestSellers = analytics?.bestSellers || [];

  const COLORS = ['#2C3A4B', '#C9953A', '#2D6A4F', '#3182CE', '#9C4221', '#8A98A7'];

  return (
    <DashboardLayout
      title="Merchant Sales & Operations Analytics"
      subtitle="Performance telemetry, revenue aggregations, and fulfillment velocity metrics"
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Revenue Volume Bar Chart */}
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '4px' }}>
            Monthly Delivered Merchandise Value (₹ INR)
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
            Delivered sales for your products
          </p>

          <div style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="month" stroke="#8A98A7" fontSize={12} tickLine={false} />
                <YAxis stroke="#8A98A7" fontSize={12} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`₹${val.toLocaleString()}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E4E0D8' }}
                />
                <Bar dataKey="revenue" fill="#C9953A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution Pie Chart */}
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '4px' }}>
            Fulfillment Lifecycle Mix
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
            Distribution of active buyer orders by state
          </p>

          {pieData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
              No order data available yet
            </div>
          ) : (
            <div style={{ height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E4E0D8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '12px' }}>
                {pieData.map((d, i) => (
                  <span key={d.name} style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: COLORS[i % COLORS.length] }} />
                    {d.name}: {d.value}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Best sellers by delivered units</h3>
        {bestSellers.length === 0 && <p>No delivered sales available.</p>}
        {bestSellers.map(item => <p key={item._id}>{item.name} ? {item.units} units</p>)}
      </div>
    </DashboardLayout>
  );
}

