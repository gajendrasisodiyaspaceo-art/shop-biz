const roleStyles = {
  buyer: 'bg-blue-50 text-blue-600',
  vendor: 'bg-purple-50 text-purple-600',
  admin: 'bg-indigo-50 text-indigo-600',
};

export default function RoleBadge({ role }) {
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${
        roleStyles[role] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {role}
    </span>
  );
}
