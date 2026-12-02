import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/admin/orders');
      setOrders(res.data.orders);
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const timer = setInterval(fetchOrders, 4000);
    return () => clearInterval(timer);
  }, []);

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.orderStatus.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      title="Platform-Wide Order Monitoring & Audit"
      subtitle="Complete chronological ledger of all customer orders, merchant fulfillments, and hub dispatches"
    >
      <div className="card">
        {/* Search & Filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Order Audit Ledger ({filteredOrders.length})
            </h3>
          
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search order #, customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field"
                style={{ width: '240px', paddingRight: '36px' }}
              />
              <Search size={16} color="var(--color-text-muted)" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
              style={{ width: '180px', cursor: 'pointer' }}
            >
              <option value="all">All Statuses</option>
              <option value="Placed">Placed</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Handed to Warehouse">Handed to Warehouse</option>
              <option value="Received">Received</option>
              <option value="Packed">Packed</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading platform orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
            No orders found matching criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px' }}>Order #</th>
                  <th style={{ padding: '12px' }}>Customer</th>
                  <th style={{ padding: '12px' }}>Items Summary</th>
                  <th style={{ padding: '12px' }}>Total Amount</th>
                  <th style={{ padding: '12px' }}>Carrier Tracking</th>
                  <th style={{ padding: '12px' }}>Order Lifecycle</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((ord) => (
                  <tr key={ord._id} style={{ borderBottom: '1px solid var(--color-border-light)' }}>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      #{ord.orderNumber}
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 400 }}>
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ fontWeight: 600 }}>{ord.customerName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{ord.customerEmail}</div>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      {ord.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '12px' }}>
                          {i.quantity}x {i.name}
                        </div>
                      ))}
                    </td>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--color-secondary)' }}>
                      ₹{ord.totalAmount.toLocaleString()}
                      <div style={{ fontSize: '11px', color: '#2D6A4F', fontWeight: 600 }}>Simulated {ord.paymentMethod}</div>
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: '12px' }}>
                      {ord.deliveryDetails?.trackingNumber ? (
                        <div>
                          <div style={{ fontWeight: 600 }}>{ord.deliveryDetails.courierCompany}</div>
                          <div style={{ color: 'var(--color-secondary)', fontFamily: 'monospace' }}>{ord.deliveryDetails.trackingNumber}</div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--color-tertiary)', fontStyle: 'italic' }}>Awaiting Dispatch</span>
                      )}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <StatusBadge status={ord.orderStatus} />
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

