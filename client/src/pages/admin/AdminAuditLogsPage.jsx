import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollText, Download, Search } from 'lucide-react';
import { getAuditLogsApi } from '../../services/adminService';
import Pagination from '../../components/ui/Pagination';

const ACTION_OPTIONS = [
  { value: '', label: 'All Actions' },
  { value: 'login', label: 'Login' },
  { value: 'logout', label: 'Logout' },
  { value: 'create', label: 'Create' },
  { value: 'update', label: 'Update' },
  { value: 'delete', label: 'Delete' },
  { value: 'verify', label: 'Verify' },
  { value: 'approve', label: 'Approve' },
  { value: 'reject', label: 'Reject' },
];

const ENTITY_OPTIONS = [
  { value: '', label: 'All Entities' },
  { value: 'user', label: 'User' },
  { value: 'order', label: 'Order' },
  { value: 'product', label: 'Product' },
  { value: 'payment', label: 'Payment' },
  { value: 'commission', label: 'Commission' },
  { value: 'content', label: 'Content' },
  { value: 'category', label: 'Category' },
];

export default function AdminAuditLogsPage() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    action: '',
    entity: '',
    startDate: '',
    endDate: '',
    userId: '',
  });

  const fetchLogs = () => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (filters.action) params.action = filters.action;
    if (filters.entity) params.entity = filters.entity;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.userId) params.userId = filters.userId;
    getAuditLogsApi(params)
      .then(({ data }) => {
        setLogs(data.data || []);
        setPagination(data.pagination || {});
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLogs(); }, [page, filters.action, filters.entity, filters.startDate, filters.endDate]);

  const handleUserSearch = (e) => {
    if (e.key === 'Enter') {
      setPage(1);
      fetchLogs();
    }
  };

  const handleExport = () => {
    // Placeholder for export functionality
    alert('Export functionality will be available soon.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <ScrollText size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">Audit Logs</h1>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-white transition"
        >
          <Download size={16} /> Export
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[20px] p-4">
        <div className="flex gap-3 items-center flex-wrap">
          <select
            value={filters.action}
            onChange={(e) => { setFilters({ ...filters, action: e.target.value }); setPage(1); }}
            className="px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <select
            value={filters.entity}
            onChange={(e) => { setFilters({ ...filters, entity: e.target.value }); setPage(1); }}
            className="px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => { setFilters({ ...filters, startDate: e.target.value }); setPage(1); }}
              className="px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-400">to</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => { setFilters({ ...filters, endDate: e.target.value }); setPage(1); }}
              className="px-3 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={filters.userId}
              onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              onKeyDown={handleUserSearch}
              placeholder="Search user..."
              className="pl-9 pr-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">Timestamp</th>
                  <th className="text-start pb-3 font-medium">User</th>
                  <th className="text-start pb-3 font-medium">Action</th>
                  <th className="text-start pb-3 font-medium">Entity</th>
                  <th className="text-start pb-3 font-medium">Entity ID</th>
                  <th className="text-start pb-3 font-medium">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="py-3 text-gray-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {log.user?.firstName} {log.user?.lastName}
                        </p>
                        <p className="text-xs text-gray-400">{log.user?.email}</p>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize bg-indigo-50 text-indigo-600">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 capitalize text-gray-600">{log.entity}</td>
                    <td className="py-3 text-gray-400 font-mono text-xs">{log.entityId || '—'}</td>
                    <td className="py-3 text-gray-400 font-mono text-xs">{log.ipAddress || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
