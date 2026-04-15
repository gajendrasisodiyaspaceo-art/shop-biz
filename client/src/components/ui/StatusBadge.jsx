const statusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  approved: 'bg-green-50 text-green-600',
  rejected: 'bg-red-50 text-red-600',
  suspended: 'bg-red-50 text-red-600',
  verified: 'bg-green-50 text-green-600',
  active: 'bg-green-50 text-green-600',
  draft: 'bg-gray-100 text-gray-600',
  inactive: 'bg-orange-50 text-orange-600',
  confirmed: 'bg-blue-50 text-blue-600',
  processing: 'bg-indigo-50 text-indigo-600',
  shipped: 'bg-purple-50 text-purple-600',
  delivered: 'bg-green-50 text-green-600',
  cancelled: 'bg-red-50 text-red-600',
  requested: 'bg-amber-50 text-amber-600',
  responded: 'bg-blue-50 text-blue-600',
  accepted: 'bg-green-50 text-green-600',
  expired: 'bg-gray-100 text-gray-600',
  sent: 'bg-blue-50 text-blue-600',
  paid: 'bg-green-50 text-green-600',
  overdue: 'bg-red-50 text-red-600',
  collected: 'bg-green-50 text-green-600',
  receipt_confirmed: 'bg-emerald-50 text-emerald-600',
  open: 'bg-amber-50 text-amber-600',
  under_review: 'bg-blue-50 text-blue-600',
  resolved: 'bg-green-50 text-green-600',
};

const formatStatus = (status) => {
  if (!status) return '';
  return status.replace(/_/g, ' ');
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
        statusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}
