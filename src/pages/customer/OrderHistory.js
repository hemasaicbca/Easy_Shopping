import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle,
  RotateCcw,
  X
} from 'lucide-react';
import api from '../../services/api';
import { formatDeliveryEstimate } from '../../services/deliveryEstimate';
import StatusBadge from '../../components/common/StatusBadge';
import { ORDER_WORKFLOW } from '../../config/constants';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnProduct, setReturnProduct] = useState('');
  const [returns, setReturns] = useState([]);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState('');
  const [returnReason, setReturnReason] = useState('Product damaged in transit');
  const [returnComments, setReturnComments] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [returnSuccess, setReturnSuccess] = useState('');

  const location = useLocation();
  const highlightedOrderNum = location.state?.newOrderNumber;

  const fetchOrders = useCallback(async () => {
    try {
      const [{ data }, returnResponse] = await Promise.all([
        api.get('/orders/my-orders'), api.get('/orders/returns')
      ]);
      setOrders(data.orders);
      setReturns(returnResponse.data.returns);
      setSelectedOrder(current => data.orders.find(order => order._id === current?._id)
        || data.orders.find(order => order.orderNumber === highlightedOrderNum) || data.orders[0] || null);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, [highlightedOrderNum]);

  useEffect(() => {
    fetchOrders();
    // 4-second active polling for live status synchronization
    const timer = setInterval(fetchOrders, 4000);
    return () => clearInterval(timer);
  }, [fetchOrders]);

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmittingReturn(true);
    try {
      await api.post('/orders/returns', {
        orderId: selectedOrder._id,
        productId: returnProduct,
        reason: returnReason,
        comments: returnComments
      });
      fetchOrders();
      setReturnSuccess('Return request successfully submitted. The merchant will review and respond shortly.');
      setTimeout(() => {
        setReturnModalOpen(false);
        setReturnSuccess('');
      }, 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit return request.');
    } finally {
      setSubmittingReturn(false);
    }
  };

  const cancelOrder = async () => {
    if (!selectedOrder || cancelling || !window.confirm('Cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${selectedOrder._id}/cancel`);
      setSelectedOrder(data.order);
      setNotice('Order cancelled.');
      await fetchOrders();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not cancel the order.');
    } finally {
      setCancelling(false);
    }
  };

  const selectedReturns = returns.filter(entry => entry.orderId === selectedOrder?._id);
  const returnableItems = selectedOrder?.items.filter(item =>
    !selectedReturns.some(entry => entry.productId === item.productId)
  ) || [];

  const getStepIndex = (status) => {
    return ORDER_WORKFLOW.indexOf(status);
  };

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', padding: '40px 0 80px' }}>
      <div className="container-custom">
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
            Orders & Milestone Tracking
          </h1>
          
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p>Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid var(--color-border)',
            padding: '60px 20px',
            textAlign: 'center',
            maxWidth: '560px',
            margin: '0 auto'
          }}>
            <Package size={52} color="var(--color-tertiary)" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
              No previous orders found
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
              You have not placed any orders yet. Discover our curated collections to start shopping.
            </p>
            <Link to="/products" className="btn btn-primary">
              Explore Products
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px', alignItems: 'flex-start' }}>
            {/* Left Orders List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map((ord) => {
                const isSelected = selectedOrder?._id === ord._id;
                return (
                  <div
                    key={ord._id}
                    onClick={() => setSelectedOrder(ord)}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: isSelected ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                      padding: '20px',
                      cursor: 'pointer',
                      transition: 'all 150ms ease',
                      boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>
                        #{ord.orderNumber}
                      </span>
                      <StatusBadge status={ord.orderStatus} />
                    </div>

                    <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', borderTop: '1px solid var(--color-border-light)', paddingTop: '12px' }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>{ord.items.length} {ord.items.length === 1 ? 'item' : 'items'}</span>
                      <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>₹{ord.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Selected Order Milestone Tracker */}
            {selectedOrder && (
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid var(--color-border)',
                padding: '32px'
              }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--color-border)', paddingBottom: '24px', marginBottom: '28px' }}>
                  <div>
                   
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '4px' }}>
                      Order #{selectedOrder.orderNumber}
                    </h2>
                    <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                      Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { dateStyle: 'full' })}
                    </div>
                  </div>
                  <div>
                    <StatusBadge status={selectedOrder.orderStatus} />
                  </div>
                </div>

                {selectedOrder.orderStatus !== 'Cancelled' && (
                  <p style={{ fontSize: '14px', marginBottom: '20px' }}>
                    <strong>Estimated delivery</strong>{' '}
                    {formatDeliveryEstimate(selectedOrder.createdAt, selectedOrder.deliveryDetails?.estimatedDelivery)}
                  </p>
                )}

                {/* Milestone Progress Bar / Stepper */}
                <div style={{ marginBottom: '36px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '20px' }}>
                    Fulfillment & Delivery Milestone Progression
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative', paddingLeft: '8px' }}>
                    {ORDER_WORKFLOW.map((statusStep, idx) => {
                      const currentIdx = getStepIndex(selectedOrder.orderStatus);
                      const isCompleted = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;

                      // Find note from history if available
                      const historyItem = selectedOrder.statusHistory?.find(h => h.status === statusStep);

                      return (
                        <div key={statusStep} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', position: 'relative' }}>
                          {/* Circle Indicator */}
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            backgroundColor: isCompleted ? 'var(--color-secondary)' : '#E2E8F0',
                            color: isCompleted ? '#FFFFFF' : '#718096',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 700,
                            flexShrink: 0,
                            zIndex: 2,
                            boxShadow: isCurrent ? '0 0 0 4px rgba(201, 149, 58, 0.25)' : 'none'
                          }}>
                            {isCompleted ? <CheckCircle size={15} /> : idx + 1}
                          </div>

                          <div style={{ flex: 1, paddingBottom: '8px' }}>
                            <div style={{
                              fontSize: '14px',
                              fontWeight: isCurrent ? 700 : isCompleted ? 600 : 500,
                              color: isCompleted ? 'var(--color-primary)' : 'var(--color-text-muted)'
                            }}>
                              {statusStep}
                            </div>
                            {historyItem && (
                              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                <span>{new Date(historyItem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • </span>
                                <span>{historyItem.note}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Dispatch Courier Details if Dispatched or beyond */}
                {selectedOrder.deliveryDetails?.trackingNumber && (
                  <div style={{
                    backgroundColor: 'var(--color-surface-soft)',
                    borderRadius: '10px',
                    padding: '20px',
                    marginBottom: '28px',
                    border: '1px solid var(--color-border)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--color-primary)', fontWeight: 700, fontSize: '14px' }}>
                      <Truck size={18} color="var(--color-secondary)" />
                      <span>Carrier & Delivery Pilot Assigned</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px' }}>
                      <div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Courier Carrier</div>
                        <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{selectedOrder.deliveryDetails.courierCompany}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Waybill Tracking #</div>
                        <div style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>{selectedOrder.deliveryDetails.trackingNumber}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--color-text-muted)' }}>Assigned Delivery Pilot</div>
                        <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{selectedOrder.deliveryDetails.agentName}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items in this order */}
                <div style={{ marginBottom: '28px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '16px' }}>
                    Purchased Manifest ({selectedOrder.items.length} items)
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--color-border-light)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img src={item.image} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '6px', backgroundColor: '#FAF8F5' }} />
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-primary)' }}>{item.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Qty: {item.quantity} × ₹{item.price.toLocaleString()}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total and Actions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Total Amount Paid (Simulated {selectedOrder.paymentMethod})</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-primary)' }}>₹{selectedOrder.totalAmount.toLocaleString()}</div>
                  </div>

                  <div>
                    {notice && <p role="status">{notice}</p>}
                    {['Placed', 'Confirmed'].includes(selectedOrder.orderStatus) && (
                      <button type="button" onClick={cancelOrder} disabled={cancelling} className="btn btn-secondary">
                        {cancelling ? 'Cancelling?' : 'Cancel order'}
                      </button>
                    )}
                    {selectedOrder.orderStatus === 'Delivered' && returnableItems.length > 0 && (
                      <button type="button" onClick={() => {
                        setReturnProduct(returnableItems[0].productId);
                        setReturnModalOpen(true);
                      }} className="btn btn-secondary">
                        <RotateCcw size={15} /> Request a return
                      </button>
                    )}
                    {selectedReturns.map(entry => (
                      <p key={entry._id} style={{ fontSize: '13px', marginTop: '8px' }}>
                        {selectedOrder.items.find(item => item.productId === entry.productId)?.name || 'Item'} return ? {entry.status}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Return Request Modal */}
      {returnModalOpen && (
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
                Request Return / Refund
              </h3>
              <button
                onClick={() => setReturnModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {returnSuccess ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#2D6A4F', backgroundColor: 'rgba(45, 106, 79, 0.1)', borderRadius: '8px' }}>
                <CheckCircle size={36} color="#2D6A4F" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontWeight: 600 }}>{returnSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleReturnSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="input-label" htmlFor="return-product">Item to return</label>
                  <select id="return-product" className="input-field" value={returnProduct} onChange={event => setReturnProduct(event.target.value)} required>
                    {returnableItems.map(item => <option key={item.productId} value={item.productId}>{item.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Reason for Return</label>
                  <select
                    className="input-field"
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                  >
                    <option value="Product damaged in transit">Product damaged in transit</option>
                    <option value="Item does not match specifications">Item does not match specifications</option>
                    <option value="Packaging compromised / unsealed">Packaging compromised / unsealed</option>
                    <option value="Changed mind / Not required">Changed mind / Not required</option>
                  </select>
                </div>

                <div>
                  <label className="input-label">Additional Comments</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    placeholder="Provide details for the merchant to expedite review..."
                    value={returnComments}
                    onChange={(e) => setReturnComments(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setReturnModalOpen(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReturn}
                    className="btn btn-primary"
                  >
                    {submittingReturn ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

