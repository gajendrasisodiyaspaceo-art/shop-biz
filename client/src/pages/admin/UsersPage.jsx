import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Users, Pencil, Ban, CheckCircle2, X } from 'lucide-react';
import dayjs from 'dayjs';
import { getUsersApi, updateUserStatusApi, updateUserApi } from '../../services/adminService';
import SearchBar from '../../components/ui/SearchBar';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleBadge from '../../components/ui/RoleBadge';

export default function UsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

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

  const openEditModal = (user) => {
    setEditUser(user);
    setEditForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      status: user.status || 'pending',
      companyName: user.businessProfile?.companyName || '',
      companyNameAr: user.businessProfile?.companyNameAr || '',
      industry: user.businessProfile?.industry || '',
      businessAddress: user.businessProfile?.businessAddress || '',
      contactPhone: user.businessProfile?.contactPhone || '',
    });
  };

  const handleSaveUser = async () => {
    setSaving(true);
    try {
      await updateUserApi(editUser.id, editForm);
      toast.success(t('common.success'));
      setEditUser(null);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setSaving(false);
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
                      <button
                        onClick={() => openEditModal(u)}
                        title={t('vendor.edit')}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
                      >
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

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-lg">{t('vendor.edit')} — {editUser.firstName} {editUser.lastName}</h3>
              <button onClick={() => setEditUser(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {/* Personal Info */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.firstName')}</label>
                <input
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.lastName')}</label>
                <input
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.status')}</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="pending">{t('status.pending')}</option>
                <option value="approved">{t('status.approved')}</option>
                <option value="rejected">{t('status.rejected')}</option>
                <option value="suspended">{t('status.suspended')}</option>
              </select>
            </div>

            {/* Business Info */}
            <div className="border-t border-gray-100 pt-4">
              <h4 className="font-heading font-bold text-sm mb-3">{t('auth.companyInformation')}</h4>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.companyName')}</label>
                    <input
                      value={editForm.companyName}
                      onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                      className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.companyNameAr')}</label>
                    <input
                      value={editForm.companyNameAr}
                      onChange={(e) => setEditForm({ ...editForm, companyNameAr: e.target.value })}
                      dir="rtl"
                      className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.industry')}</label>
                  <input
                    value={editForm.industry}
                    onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.businessAddress')}</label>
                  <input
                    value={editForm.businessAddress}
                    onChange={(e) => setEditForm({ ...editForm, businessAddress: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.contactPhone')}</label>
                  <input
                    value={editForm.contactPhone}
                    onChange={(e) => setEditForm({ ...editForm, contactPhone: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setEditUser(null)}
                className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
              >
                {t('admin.cancel')}
              </button>
              <button
                onClick={handleSaveUser}
                disabled={saving}
                className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50"
              >
                {saving ? t('common.loading') : t('admin.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
