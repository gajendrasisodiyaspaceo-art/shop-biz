const statusStyles = {
  pending: 'bg-amber-50 text-amber-600',
  approved: 'bg-green-50 text-green-600',
  rejected: 'bg-red-50 text-red-600',
  suspended: 'bg-red-50 text-red-600',
  verified: 'bg-green-50 text-green-600',
  active: 'bg-green-50 text-green-600',
  draft: 'bg-gray-100 text-gray-600',
  inactive: 'bg-orange-50 text-orange-600',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
        statusStyles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {status}
    </span>
  );
}
