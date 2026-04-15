import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DollarSign } from 'lucide-react';
import { getVendorCommissionsApi } from '../../services/vendorService';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import StatCard from '../../components/ui/StatCard';
import FilterPills from '../../components/ui/FilterPills';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'collected', label: 'Collected' },
];

export default function VendorCommissionsPage() {
  const { t } = useTranslation();
  const [commissions, setCommissions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getVendorCommissionsApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setCommissions(data.data);
        setSummary(data.summary);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <DollarSign size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('vendor.commissions')}</h1>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label={t('admin.totalCommissions')}
            value={`$${parseFloat(summary.totalCommissions || 0).toFixed(2)}`}
          />
          <StatCard
            label={t('admin.pendingCommissions')}
            value={`$${parseFloat(summary.pendingCommissions || 0).toFixed(2)}`}
          />
        </div>
      )}

      {/* Filters */}
      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

      {/* Table */}
      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : commissions.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.orderAmount')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.commissionRate')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.commissionAmount')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {commissions.map((com) => (
                  <tr key={com.id} className="hover:bg-gray-50">
                    <td className="py-3 text-primary-600 font-medium">{com.order?.poNumber}</td>
                    <td className="py-3">${parseFloat(com.order?.totalAmount || 0).toFixed(2)}</td>
                    <td className="py-3">{parseFloat(com.commissionRate).toFixed(1)}%</td>
                    <td className="py-3 font-medium">${parseFloat(com.commissionAmount).toFixed(2)}</td>
                    <td className="py-3"><StatusBadge status={com.status} /></td>
                    <td className="py-3 text-gray-400">{new Date(com.createdAt).toLocaleDateString()}</td>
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
