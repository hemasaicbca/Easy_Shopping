import React, { useState, useEffect } from 'react';
import { ShoppingBag, CheckCircle, Truck } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/seller/orders');
      setOrders(res.data.orders);
    } catch (err) {
      console.error('Error fetching seller orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const timer = setInterval(fetchOrders, 4000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleConfirmOrder = async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/confirm`);
      showToast(data.message);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm order.');
    }
  };

  const handleHandoverOrder = async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/handover`);
      showToast(data.message);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to transfer order to warehouse.');
    }
  };

  const filteredOrders = filterStatus === 'All'
    ? orders
    : orders.filter(o => o.orderStatus.toLowerCase() === filterStatus.toLowerCase());

  const statuses = ['All', 'Placed', 'Confirmed', 'Handed to Warehouse', 'Dispatched', 'Delivered'];

  return (
    <DashboardLayout
      title="Merchant Order Management"
      subtitle="Accept buyer orders, verify products, and transfer parcels to warehouse fulfillment"
    >
      {toast && (
        <div className="dashboard-toast">
          <span />
          {toast}
        </div>
      )}

      {/* Filter Chips */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {statuses.map(st => {
          const isSelected = filterStatus === st;
          return (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              style={{
                padding: '8px 16px',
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
              {st}
            </button>
          );
        })}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
            <ShoppingBag size={48} color="var(--color-tertiary)" style={{ margin: '0 auto 12px' }} />
            <h4>No orders in '{filterStatus}' status</h4>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {filteredOrders.map((ord) => (
              <div
                key={ord._id}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: '12px',
                  padding: '20px',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                {/* Order Top Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border-light)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      #{ord.orderNumber}
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                      Buyer: <strong>{ord.customerName}</strong> ({ord.customerEmail})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <StatusBadge status={ord.orderStatus} />
                    <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-secondary)' }}>
                      ₹{ord.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Items & Address */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', fontSize: '13px' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '8px' }}>Ordered Items:</div>
                    {ord.items.map((i, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <img src={i.image} alt={i.name} style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '4px', backgroundColor: '#F8F6F0' }} />
                        <span style={{ fontWeight: 600 }}>{i.quantity}x</span>
                        <span>{i.name}</span>
                        <span style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>₹{(i.price * i.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '8px' }}>Destination Sortation:</div>
                    <div style={{ lineHeight: 1.4 }}>
                      {ord.shippingAddress?.street}, {ord.shippingAddress?.city}, {ord.shippingAddress?.state} - {ord.shippingAddress?.postalCode}
                    </div>
                  </div>
                </div>

                {/* Workflow Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--color-border-light)', paddingTop: '12px' }}>
                  {ord.canConfirm && (
                    <button
                      onClick={() => handleConfirmOrder(ord._id)}
                      className="btn btn-gold"
                      style={{ fontSize: '13px' }}
                    >
                      <CheckCircle size={15} />
                      <span>Confirm & Prepare Parcel</span>
                    </button>
                  )}

                  {ord.canHandover && (
                    <button
                      onClick={() => handleHandoverOrder(ord._id)}
                      className="btn btn-primary"
                      style={{ fontSize: '13px' }}
                    >
                      <Truck size={15} />
                      <span>Forward to Warehouse Fulfillment</span>
                    </button>
                  )}

                  {!ord.canConfirm && !ord.canHandover && (
                    <span style={{ fontSize: '13px', color: '#2D6A4F', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={16} />
                      Fulfillment in progress at Warehouse Hub
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

