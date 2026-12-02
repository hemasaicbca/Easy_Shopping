import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Truck
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function SellerDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');

  const loadData = async () => {
    try {
      const [ordersRes, productsRes, analyticsRes] = await Promise.all([
        api.get('/orders/seller/orders'),
        api.get('/products/seller/my-products'),
        api.get('/orders/seller/analytics')
      ]);
      setAnalytics(analyticsRes.data);
      setOrders(ordersRes.data.orders);
      setProducts(productsRes.data.products);
    } catch (err) {
      console.error('Error loading seller dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // 4-second polling to reflect real-time incoming purchases
    const timer = setInterval(loadData, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleConfirmOrder = async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/confirm`);
      setActionSuccess(data.message);
      setTimeout(() => setActionSuccess(''), 2500);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm order.');
    }
  };

  const handleHandoverOrder = async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/handover`);
      setActionSuccess(data.message);
      setTimeout(() => setActionSuccess(''), 2500);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to transfer order to warehouse.');
    }
  };

  const totalRevenue = analytics?.metrics.gmv || 0;
  const totalOrdersCount = analytics?.metrics.ordersCount || 0;
  const lowStockProducts = products.filter(p => p.stock <= p.lowStockThreshold);
  const chartData = (analytics?.dailyRevenue || []).map(({ day, revenue }) => ({ day, sales: revenue }));

  return (
    <DashboardLayout
      title="Merchant Atelier Studio"
      
    >
      {actionSuccess && (
        <div className="dashboard-toast">
          <span />
          {actionSuccess}
        </div>
      )}

      {/* KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Gross Revenue
            </span>
            <div style={{ color: 'var(--color-secondary)' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)' }}>
            ₹{totalRevenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '12px', color: '#2D6A4F', marginTop: '6px', fontWeight: 600 }}>
            Delivered merchandise value
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Customer Orders
            </span>
            <div style={{ color: 'var(--color-secondary)' }}>
              <ShoppingBag size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)' }}>
            {totalOrdersCount}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
            Active buyer demand
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Active Catalogue
            </span>
            <div style={{ color: 'var(--color-secondary)' }}>
              <Package size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)' }}>
            {products.length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
            Live across marketplace
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Inventory Attention
            </span>
            <div style={{ color: lowStockProducts.length > 0 ? '#C53030' : '#2D6A4F' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: lowStockProducts.length > 0 ? '#C53030' : 'var(--color-primary)' }}>
            {lowStockProducts.length}
          </div>
          <div style={{ fontSize: '12px', color: lowStockProducts.length > 0 ? '#C53030' : '#2D6A4F', marginTop: '6px', fontWeight: 600 }}>
            {lowStockProducts.length > 0 ? 'Low stock items requiring restock' : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* Analytics Chart & Low Stock Side-by-Side */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Recharts Sales Curve */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Revenue Velocity Trend
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Last 7 Days</span>
          </div>

          <div style={{ height: '220px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9953A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C9953A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="day" stroke="#8A98A7" fontSize={12} tickLine={false} />
                <YAxis stroke="#8A98A7" fontSize={12} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`₹${val.toLocaleString()}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E4E0D8' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#C9953A" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Inventory Attention
            </h3>
            <Link to="/seller/products" style={{ fontSize: '12px', color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'none' }}>
              Manage
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: '13px' }}>
              <CheckCircle size={32} color="#2D6A4F" style={{ margin: '0 auto 8px' }} />
              <div>All items adequately stocked</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {lowStockProducts.map(p => (
                <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border-light)' }}>
                  <div style={{ minWidth: 0, paddingRight: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#C53030', fontWeight: 700 }}>
                      Only {p.stock} units remaining
                    </div>
                  </div>
                  <Link to="/seller/products" className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 8px' }}>
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Incoming Orders & Warehouse Handover Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Customer Orders & Handover Operations
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Accept placed orders and prepare parcels for warehouse logistics sortation
            </p>
          </div>
          <Link to="/seller/orders" className="btn btn-secondary" style={{ fontSize: '13px' }}>
            <span>View All Orders</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)' }}>
            No orders received yet. Products will appear here upon customer checkout.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px' }}>Order #</th>
                  <th style={{ padding: '12px' }}>Customer</th>
                  <th style={{ padding: '12px' }}>Items</th>
                  <th style={{ padding: '12px' }}>Total Amount</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Workflow Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord._id} style={{ borderBottom: '1px solid var(--color-border-light)' }}>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      #{ord.orderNumber}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ fontWeight: 600 }}>{ord.customerName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{ord.customerEmail}</div>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      {ord.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '13px' }}>
                          {i.quantity}x {i.name}
                        </div>
                      ))}
                    </td>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--color-secondary)' }}>
                      ₹{ord.totalAmount.toLocaleString()}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <StatusBadge status={ord.orderStatus} />
                    </td>
                    <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                      {ord.canConfirm && (
                        <button
                          onClick={() => handleConfirmOrder(ord._id)}
                          className="btn btn-gold"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <CheckCircle size={14} />
                          <span>Confirm Order</span>
                        </button>
                      )}

                      {ord.canHandover && (
                        <button
                          onClick={() => handleHandoverOrder(ord._id)}
                          className="btn btn-primary"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <Truck size={14} />
                          <span>Hand Over to Warehouse</span>
                        </button>
                      )}

                      {!ord.canConfirm && !ord.canHandover && (
                        <span style={{ fontSize: '12px', color: '#2D6A4F', fontWeight: 600 }}>
                          ✓ With Warehouse
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

