import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, X } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../services/api';

export default function SellerReturns() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchReturns = async () => {
    try {
      const res = await api.get('/orders/returns');
      setReturns(res.data.returns);
    } catch (err) {
      console.error('Error fetching return requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/returns/${id}`, { status });
      setToast(`Return request marked as ${status}.`);
      setTimeout(() => setToast(''), 2500);
      fetchReturns();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update return request.');
    }
  };

  return (
    <DashboardLayout
      title="Customer Return & Refund Requests"
      subtitle="Review customer replacement claims, verify reasonings, and authorize return logistics"
    >
      {toast && (
        <div className="dashboard-toast">
          <span />
          {toast}
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '16px' }}>
          Active Return Claims ({returns.length})
        </h3>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading claims...</div>
        ) : returns.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
            <RotateCcw size={48} color="var(--color-tertiary)" style={{ margin: '0 auto 12px' }} />
            <h4>No return requests</h4>
            <p style={{ fontSize: '13px', marginTop: '4px' }}>Customer return claims will appear here for review.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {returns.map((ret) => (
              <div
                key={ret._id}
                style={{
                  border: '1px solid var(--color-border)',
                  borderRadius: '12px',
                  padding: '20px',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '15px' }}>
                      Order #{ret.orderNumber}
                    </span>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      backgroundColor: ret.status === 'Approved' ? '#C6F6D5' : ret.status === 'Rejected' ? '#FED7D7' : '#FEFCBF',
                      color: ret.status === 'Approved' ? '#22543D' : ret.status === 'Rejected' ? '#9B2C2C' : '#975A16'
                    }}>
                      {ret.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-text)', marginTop: '4px' }}>
                    Customer: <strong>{ret.customerName}</strong> ({ret.customerEmail})
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                    Reason: <em>"{ret.reason}"</em> {ret.comments ? `— ${ret.comments}` : ''}
                  </div>
                </div>

                <div>
                  {ret.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleUpdateStatus(ret._id, 'Approved')}
                        className="btn btn-primary"
                        style={{ fontSize: '12px', padding: '6px 14px' }}
                      >
                        <Check size={14} />
                        <span>Approve Return</span>
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(ret._id, 'Rejected')}
                        className="btn btn-secondary"
                        style={{ fontSize: '12px', padding: '6px 14px', color: '#C53030' }}
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                  {ret.status !== 'Pending' && (
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      Claim Processed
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

