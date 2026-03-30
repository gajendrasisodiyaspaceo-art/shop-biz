import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Users, Pencil, Ban, CheckCircle2, Plus } from 'lucide-react';
import dayjs from 'dayjs';
import { getUsersApi, updateUserStatusApi } from '../../services/adminService';
import SearchBar from '../../components/ui/SearchBar';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleBadge from '../../components/ui/RoleBadge';

export default function UsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });

  const fetchUsers = () => {
    setLoading(true);
    const params = {};
    if (filters.role) params.role = filters.role;
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    getUsersApi(params)
      .then(({ data }) => setUsers(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [filters.role, filters.status]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateUserStatusApi(id, { status });
      toast.success(`User ${status}`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const getInitials = (u) => `${(u.firstName || '')[0] || ''}${(u.lastName || '')[0] || ''}`.toUpperCase();

  const avatarColors = ['bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-green-100 text-green-600', 'bg-amber-100 text-amber-600', 'bg-rose-100 text-rose-600'];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Users size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('admin.userManagement')}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-64">
            <SearchBar
              value={filters.search}
              onChange={(v) => setFilters({ ...filters, search: v })}
              onSearch={fetchUsers}
              placeholder={t('admin.searchUsers')}
            />
          </div>
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">{t('admin.allRoles')}</option>
            <option value="buyer">{t('auth.buyer')}</option>
            <option value="vendor">{t('auth.vendor')}</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
            <Plus size={16} /> {t('admin.addUser')}
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : (
        <div className="bg-white rounded-[20px] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.name')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.email')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.role')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.company')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.status')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.joined')}</th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${avatarColors[i % avatarColors.length]}`}>
                        {getInitials(u)}
                      </div>
                      <span className="text-sm font-medium">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4"><RoleBadge role={u.role} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.businessProfile?.companyName || '—'}</td>
                  <td className="px-6 py-4"><StatusBadge status={u.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{dayjs(u.createdAt).format('MMM DD, YYYY')}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition">
                        <Pencil size={15} />
                      </button>
                      {u.status === 'approved' && (
                        <button
                          onClick={() => handleStatusChange(u.id, 'suspended')}
                          title={t('admin.suspend')}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
                        >
                          <Ban size={15} />
                        </button>
                      )}
                      {u.status === 'suspended' && (
                        <button
                          onClick={() => handleStatusChange(u.id, 'approved')}
                          title={t('admin.activate')}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-green-50 hover:text-green-500 transition"
                        >
                          <CheckCircle2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
