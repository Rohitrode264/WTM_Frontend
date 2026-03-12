import type { OrderStatus, PaymentStatus } from '../../types';

type Status = OrderStatus | PaymentStatus | 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ONLINE' | 'OFFLINE';

const statusConfig: Record<string, { label: string; className: string }> = {
  // Order status
  CREATED: { label: 'Created', className: 'bg-slate-100 text-slate-700' },
  PAYMENT_PENDING: { label: 'Payment Pending', className: 'bg-amber-100 text-amber-700' },
  PAYMENT_SUCCESS: { label: 'Payment Success', className: 'bg-blue-100 text-blue-700' },
  READY_FOR_PUMP: { label: 'Ready for Pump', className: 'bg-indigo-100 text-indigo-700' },
  IN_PROGRESS: { label: 'In Progress', className: 'bg-orange-100 text-orange-700' },
  COMPLETED: { label: 'Completed', className: 'bg-green-100 text-green-700' },
  PARTIAL: { label: 'Partial', className: 'bg-yellow-100 text-yellow-700' },
  CANCELLED: { label: 'Cancelled', className: 'bg-red-100 text-red-700' },
  // Payment status
  PENDING: { label: 'Pending', className: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'Paid', className: 'bg-green-100 text-green-700' },
  SUCCESS: { label: 'Success', className: 'bg-green-100 text-green-700' },
  FAILED: { label: 'Failed', className: 'bg-red-100 text-red-700' },
  REFUNDED: { label: 'Refunded', className: 'bg-purple-100 text-purple-700' },
  // Truck/device status
  ACTIVE: { label: 'Active', className: 'bg-green-100 text-green-700' },
  INACTIVE: { label: 'Inactive', className: 'bg-slate-100 text-slate-600' },
  MAINTENANCE: { label: 'Maintenance', className: 'bg-yellow-100 text-yellow-700' },
  ONLINE: { label: 'Online', className: 'bg-green-100 text-green-700' },
  OFFLINE: { label: 'Offline', className: 'bg-red-100 text-red-600' },
};

interface StatusBadgeProps {
  status: Status | string;
  size?: 'sm' | 'md';
}

const StatusBadge = ({ status, size = 'md' }: StatusBadgeProps) => {
  const config = statusConfig[status] || { label: status, className: 'bg-slate-100 text-slate-600' };
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${sizeClass} ${config.className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
