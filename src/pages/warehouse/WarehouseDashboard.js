import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Warehouse,
  Package,
  Truck,
  CheckCircle,
  X,
  CheckCheck
} from 'lucide-react';
import WarehouseInventory from './WarehouseInventory';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';

const queueByPath = {
  '/warehouse/incoming': 'Handed to Warehouse',
  '/warehouse/packing': 'Received',
  '/warehouse/dispatch': 'dispatch-queue'
};

export default function WarehouseDashboard() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ incoming: 0, received: 0, packing: 0, dispatched: 0, outForDelivery: 0, delivered: 0 });
  const [filterStatus, setFilterStatus] = useState(queueByPath[pathname] || 'all');
  const [loading, setLoading] = useState(true);
  const [dispatchModalOrder, setDispatchModalOrder] = useState(null);
  const [courier, setCourier] = useState('BlueDart Express');
  const [agentName, setAgentName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showInventory, setShowInventory] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => setFilterStatus(queueByPath[pathname] || 'all'), [pathname]);

  const fetchWarehouseData = useCallback(async () => {
    try {
      const res = await api.get(`/warehouse/orders${filterStatus !== 'all' ? `?status=${encodeURIComponent(filterStatus)}` : ''}`);
      setOrders(res.data.orders);
      if (res.data.stats) setStats(res.data.stats);
    } catch (err) {
      console.error('Error fetching warehouse orders:', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    fetchWarehouseData();
    // 3-second active polling for instant cross-dashboard synchronization
    const timer = setInterval(fetchWarehouseData, 3000);
    return () => clearInterval(timer);
  }, [fetchWarehouseData]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleReceive = async (orderId) => {
    try {
      await api.patch(`/warehouse/orders/${orderId}/receive`);
      showToast('Order received and verified at sortation hub.');
      fetchWarehouseData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to receive order.');
    }
  };

  const handlePack = async (orderId) => {
    try {
      await api.patch(`/warehouse/orders/${orderId}/pack`);
      showToast('Order packed and staged for courier assignment.');
      fetchWarehouseData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark order as packed.');
    }
  };

  const handleDispatch = async (e) => {
    e.preventDefault();
    if (!dispatchModalOrder) return;
    try {
      await api.patch(`/warehouse/orders/${dispatchModalOrder._id}/dispatch`, {
        agentName,
        courierCompany: courier,
        trackingNumber
      });
      showToast('Delivery agent assigned and parcel dispatched.');
      setDispatchModalOrder(null);
      setAgentName('');
      setTrackingNumber('');
      fetchWarehouseData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to dispatch order.');
    }
  };

  const handleAdvanceDelivery = async (orderId, nextStatus) => {
    try {
      await api.patch(`/warehouse/orders/${orderId}/advance-delivery`, { nextStatus });
      showToast(`Parcel advanced to '${nextStatus}'.`);
      fetchWarehouseData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to advance delivery status.');
    }
  };

  return (
    <DashboardLayout
      title={user?.hubName || 'Warehouse Fulfillment Hub'}
      subtitle="Sortation facility operations: receive merchant handovers, quality-pack parcels, assign linehaul courier pilots, and synchronize delivery status"
    >
      {toast && (
        <div className="dashboard-toast">
          <span />
          {toast}
        </div>
      )}

      {/* Operational Queue KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div
          onClick={() => setFilterStatus(filterStatus === 'Handed to Warehouse' ? 'all' : 'Handed to Warehouse')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Handed to Warehouse' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#975A16', textTransform: 'uppercase' }}>
            Incoming Handovers
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
            {stats.incoming}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>From Merchant Ateliers</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'Received' ? 'all' : 'Received')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Received' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#2B6CB0', textTransform: 'uppercase' }}>
            Received & In Sortation
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
            {stats.received}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Awaiting Packing</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'Packed' ? 'all' : 'Packed')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Packed' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-secondary)', textTransform: 'uppercase' }}>
            Ready for Dispatch
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
            {stats.packing}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Awaiting Pilot Assignment</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'Dispatched' ? 'all' : 'Dispatched')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Dispatched' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#234E52', textTransform: 'uppercase' }}>
            Dispatched Linehaul
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
            {stats.dispatched}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>In Interstate Transit</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'Out for Delivery' ? 'all' : 'Out for Delivery')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Out for Delivery' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#9C4221', textTransform: 'uppercase' }}>
            Out for Delivery
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
            {stats.outForDelivery}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>With Last-Mile Pilot</div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === 'Delivered' ? 'all' : 'Delivered')}
          className="card"
          style={{ cursor: 'pointer', border: filterStatus === 'Delivered' ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)' }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#22543D', textTransform: 'uppercase' }}>
            Delivered
          </div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#22543D', marginTop: '4px' }}>
            {stats.delivered}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Completed Handover</div>
        </div>
      </div>

      {/* Active Worklist Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Operational Manifest Queue ({orders.length} orders)
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Filter: <strong style={{ textTransform: 'capitalize' }}>{filterStatus}</strong> • Auto-synchronizing every 3s
            </p>
          </div>
          {filterStatus !== 'all' && (
            <button onClick={() => setFilterStatus('all')} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
              Clear Filter
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading fulfillment manifest...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
            <Warehouse size={48} color="var(--color-tertiary)" style={{ margin: '0 auto 12px' }} />
            <h4>No orders currently pending in this queue</h4>
            <p style={{ fontSize: '13px', marginTop: '4px' }}>Incoming merchant packages will appear here for receipt and packing.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px' }}>Order #</th>
                  <th style={{ padding: '12px' }}>Items & Quantities</th>
                  <th style={{ padding: '12px' }}>Destination Hub / City</th>
                  <th style={{ padding: '12px' }}>Carrier Details</th>
                  <th style={{ padding: '12px' }}>Current State</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Fulfillment Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord._id} style={{ borderBottom: '1px solid var(--color-border-light)' }}>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      #{ord.orderNumber}
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 400 }}>
                        {ord.customerName}
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      {ord.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{i.quantity}x</span>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{i.name}</span>
                        </div>
                      ))}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ fontWeight: 600 }}>{ord.shippingAddress?.city}, {ord.shippingAddress?.state}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>PIN: {ord.shippingAddress?.postalCode}</div>
                    </td>
                    <td style={{ padding: '14px 12px', fontSize: '12px' }}>
                      {ord.deliveryDetails?.trackingNumber ? (
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{ord.deliveryDetails.courierCompany}</div>
                          <div style={{ color: 'var(--color-secondary)', fontFamily: 'monospace' }}>{ord.deliveryDetails.trackingNumber}</div>
                          <div style={{ color: 'var(--color-text-muted)' }}>Pilot: {ord.deliveryDetails.agentName}</div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--color-tertiary)', fontStyle: 'italic' }}>Pending Pilot Assignment</span>
                      )}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <StatusBadge status={ord.orderStatus} />
                    </td>
                    <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                      {/* Step 1: Handed to Warehouse -> Receive */}
                      {ord.orderStatus === 'Handed to Warehouse' && (
                        <button
                          onClick={() => handleReceive(ord._id)}
                          className="btn btn-primary"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <CheckCircle size={14} />
                          <span>Receive & Verify Barcode</span>
                        </button>
                      )}

                      {/* Step 2: Received -> Pack */}
                      {ord.orderStatus === 'Received' && (
                        <button
                          onClick={() => handlePack(ord._id)}
                          className="btn btn-gold"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <Package size={14} />
                          <span>Complete Quality Packing</span>
                        </button>
                      )}

                      {/* Step 3: Packed -> Assign Delivery & Dispatch */}
                      {ord.orderStatus === 'Packed' && (
                        <button
                          onClick={() => setDispatchModalOrder(ord)}
                          className="btn btn-primary"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <Truck size={14} />
                          <span>Assign Pilot & Dispatch</span>
                        </button>
                      )}

                      {/* Step 4: Dispatched -> Out for Delivery */}
                      {ord.orderStatus === 'Dispatched' && (
                        <button
                          onClick={() => handleAdvanceDelivery(ord._id, 'Out for Delivery')}
                          className="btn btn-secondary"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <Truck size={14} />
                          <span>Mark Out for Delivery</span>
                        </button>
                      )}

                      {/* Step 5: Out for Delivery -> Delivered */}
                      {ord.orderStatus === 'Out for Delivery' && (
                        <button
                          onClick={() => handleAdvanceDelivery(ord._id, 'Delivered')}
                          className="btn btn-gold"
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          <CheckCheck size={14} />
                          <span>Confirm Handover (Delivered)</span>
                        </button>
                      )}

                      {/* Completed */}
                      {ord.orderStatus === 'Delivered' && (
                        <span style={{ fontSize: '12px', color: '#22543D', fontWeight: 700 }}>
                          ✓ Final Delivery Completed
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

      {/* Dispatch & Assign Delivery Pilot Modal */}
      <button type="button" className="btn btn-secondary" aria-expanded={showInventory}
        style={{ margin: '20px 0' }} onClick={() => setShowInventory(value => !value)}>
        {showInventory ? 'Hide inventory' : 'Manage inventory'}
      </button>
      {showInventory && <WarehouseInventory />}

      {dispatchModalOrder && (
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
            maxWidth: '480px',
            width: '100%',
            padding: '28px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                Assign Carrier & Dispatch Order #{dispatchModalOrder.orderNumber}
              </h3>
              <button onClick={() => setDispatchModalOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleDispatch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="input-label">Courier Carrier Partner</label>
                <select
                  className="input-field"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                >
                  <option value="BlueDart Express">BlueDart Express (Premier Air Linehaul)</option>
                  <option value="Delhivery Surface">Delhivery Surface Cargo</option>
                  <option value="India Post SpeedPost">India Post SpeedPost Priority</option>
                  <option value="Easy Express Hub Fleet">Easy Express Sovereign Fleet</option>
                </select>
              </div>

              <div>
                <label className="input-label" htmlFor="delivery-agent">Assigned Delivery Pilot Name & ID</label>
                <input id="delivery-agent"
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Rahul Verma (Pilot #882)"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>

              <div style={{
                backgroundColor: 'var(--color-surface-soft)',
                borderRadius: '8px',
                padding: '12px 16px',
                fontSize: '12px',
                color: 'var(--color-text-muted)'
              }}>
                <label htmlFor="carrier-reference" className="input-label">Carrier tracking reference</label>
                <input id="carrier-reference" className="input-field" value={trackingNumber}
                  onChange={event => setTrackingNumber(event.target.value)} maxLength={120} required />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setDispatchModalOrder(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

