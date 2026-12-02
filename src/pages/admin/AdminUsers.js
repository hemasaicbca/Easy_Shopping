import React, { useState, useEffect } from 'react';
import { CheckCircle, Ban, Search } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import api from '../../services/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.patch(`/admin/users/${id}/toggle-status`);
      showToast(res.data.message);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', bg: '#FFDEAD', color: '#281900' };
      case 'seller':
        return { label: 'Merchant', bg: '#DCEEFF', color: '#162435' };
      case 'warehouse':
        return { label: 'Warehouse Staff', bg: '#C6F6D5', color: '#1C4532' };
      default:
        return { label: 'Customer', bg: '#EDF2F7', color: '#2D3748' };
    }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title="User Accounts & Role Governance"
      subtitle="Manage access permissions across Customers, Merchants, and Warehouse Staff"
    >
      {toast && (
        <div className="dashboard-toast">
          <span />
          {toast}
        </div>
      )}

      <div className="card">
        {/* Header & Search */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
              Registered Platform Accounts ({filteredUsers.length})
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Role-Based Access Control directory
            </p>
          </div>

          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Search by name, email, role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ width: '260px', paddingRight: '36px' }}
            />
            <Search size={16} color="var(--color-text-muted)" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>Loading user directory...</div>
        ) : filteredUsers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
            No accounts matching search query.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px' }}>User Details</th>
                  <th style={{ padding: '12px' }}>Role</th>
                  <th style={{ padding: '12px' }}>Organization / Hub</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Governance</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const roleBadge = getRoleBadge(u.role);
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border-light)' }}>
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{u.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{u.email}</div>
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: roleBadge.bg,
                          color: roleBadge.color,
                          textTransform: 'uppercase'
                        }}>
                          {roleBadge.label}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', color: 'var(--color-text-muted)', fontSize: '13px' }}>
                        {u.storeName || u.hubName || 'General Consumer'}
                      </td>
                      <td style={{ padding: '14px 12px' }}>
                        <span style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: u.status === 'Suspended' ? '#C53030' : '#2D6A4F'
                        }}>
                          {u.status === 'Suspended' ? '● Suspended' : '● Active'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleStatus(u.id)}
                            className="btn btn-secondary"
                            style={{
                              fontSize: '12px',
                              padding: '5px 10px',
                              color: u.status === 'Suspended' ? '#2D6A4F' : '#C53030'
                            }}
                          >
                            {u.status === 'Suspended' ? (
                              <>
                                <CheckCircle size={14} />
                                <span>Reactivate</span>
                              </>
                            ) : (
                              <>
                                <Ban size={14} />
                                <span>Suspend</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

