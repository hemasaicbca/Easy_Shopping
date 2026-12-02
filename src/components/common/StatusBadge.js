import React from 'react';
import {
  Clock,
  CheckCircle,
  Truck,
  Package,
  CheckCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function StatusBadge({ status }) {
  const getBadgeConfig = (st) => {
    switch (st) {
      case 'Placed':
        return {
          bg: '#EDF2F7',
          color: '#2D3748',
          border: '#CBD5E0',
          icon: <Clock size={13} />,
          label: 'Placed'
        };
      case 'Confirmed':
        return {
          bg: '#EBF8FF',
          color: '#2B6CB0',
          border: '#BEE3F8',
          icon: <CheckCircle size={13} />,
          label: 'Confirmed'
        };
      case 'Handed to Warehouse':
        return {
          bg: '#FEFCBF',
          color: '#975A16',
          border: '#FAF089',
          icon: <ArrowRight size={13} />,
          label: 'Handed to Warehouse'
        };
      case 'Received':
        return {
          bg: '#F7FAFC',
          color: '#4A5568',
          border: '#E2E8F0',
          icon: <Package size={13} />,
          label: 'Received at Hub'
        };
      case 'Packed':
        return {
          bg: '#EBF4FF',
          color: '#3182CE',
          border: '#C3D9FF',
          icon: <Package size={13} />,
          label: 'Packed'
        };
      case 'Dispatched':
        return {
          bg: '#E6FFFA',
          color: '#234E52',
          border: '#B2F5EA',
          icon: <Truck size={13} />,
          label: 'Dispatched'
        };
      case 'Out for Delivery':
        return {
          bg: '#FEEBC8',
          color: '#9C4221',
          border: '#FBD38D',
          icon: <Truck size={13} />,
          label: 'Out for Delivery'
        };
      case 'Delivered':
        return {
          bg: '#C6F6D5',
          color: '#22543D',
          border: '#9AE6B4',
          icon: <CheckCheck size={13} />,
          label: 'Delivered'
        };
      case 'Cancelled':
        return {
          bg: '#FED7D7',
          color: '#9B2C2C',
          border: '#FEB2B2',
          icon: <AlertCircle size={13} />,
          label: 'Cancelled'
        };
      default:
        return {
          bg: '#EDF2F7',
          color: '#4A5568',
          border: '#CBD5E0',
          icon: <Clock size={13} />,
          label: st || 'Unknown'
        };
    }
  };

  const config = getBadgeConfig(status);

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '4px 10px',
        borderRadius: '9999px',
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        fontSize: '12px',
        fontWeight: 600,
        fontFamily: 'var(--font-ui)',
        whiteSpace: 'nowrap'
      }}
    >
      {config.icon}
      {config.label}
    </span>
  );
}

