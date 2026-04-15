import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCommissionsApi, getTransactionsApi, updateCommissionConfigApi, collectCommissionApi } from '../../services/adminService';
import StatusBadge from '../../components/ui/StatusBadge';
import StatCard from '../../components/ui/StatCard';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'collected', label: 'Collected' },
];

export default function CommissionsPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [commissions, setCommissions] = useState([]);
  const [transactions, setTransactions] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [rate, setRate] = useState('');

  useEffect(() => {
    getTransactionsApi()
      .then(({ data }) => {
        setTransactions(data.data);
        setRate(data.data.commissionRate.toString());
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    getCommissionsApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setCommissions(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status, page]);

  const handleUpdateRate = async () => {
    try {
      await updateCommissionConfigApi({ commissionRate: parseFloat(rate) });
      toast.success(t('common.success'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleCollect = async (id) => {
    try {
      await collectCommissionApi(id);
      toast.success('Commission collected!');
      setCommissions((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'collected' } : c)));
      // Refresh transaction stats
      getTransactionsApi().then(({ data }) => setTransactions(data.data)).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <DollarSign size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('admin.commissionsManagement')}</h1>
      </div>

      {transactions && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label={t('admin.totalRevenue')} value={`$${parseFloat(transactions.totalRevenue).toFixed(2)}`} />
          <StatCard label={t('admin.totalCommissions')} value={`$${parseFloat(transactions.totalCommissions).toFixed(2)}`} />
          <StatCard label={t('admin.pendingCommissions')} value={`$${parseFloat(transactions.pendingCommissions).toFixed(2)}`} />
          <StatCard label={t('nav.orders')} value={transactions.totalOrders} />
        </div>
      )}

      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('admin.commissionRate')}</h3>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              min="0"
              max="100"
              step="0.5"
              className="w-24 px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-500">%</span>
          </div>
          <button
            onClick={handleUpdateRate}
            className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
          >
            {t('admin.updateRate')}
          </button>
        </div>
      </div>

      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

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
                  <th className="text-start pb-3 font-medium">{t('auth.vendor')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.orderAmount')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.commissionRate')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.commissionAmount')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.paymentStatus') || 'Payment'}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.action') || 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {commissions.map((com) => {
                  const payment = com.order?.payments?.find((p) => p.status === 'completed');
                  const isPaid = !!payment;
                  return (
                    <tr key={com.id} className="hover:bg-gray-50">
                      <td className="py-3 text-primary-600 font-medium">{com.order?.poNumber}</td>
                      <td className="py-3">
                        {isAr
                          ? com.vendor?.businessProfile?.companyNameAr || com.vendor?.businessProfile?.companyName
                          : com.vendor?.businessProfile?.companyName}
                      </td>
                      <td className="py-3">SAR {parseFloat(com.order?.totalAmount || 0).toFixed(2)}</td>
                      <td className="py-3">{parseFloat(com.commissionRate).toFixed(1)}%</td>
                      <td className="py-3 font-medium">SAR {parseFloat(com.commissionAmount).toFixed(2)}</td>
                      <td className="py-3">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-semibold">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-semibold">
                            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" /> Unpaid
                          </span>
                        )}
                      </td>
                      <td className="py-3"><StatusBadge status={com.status} /></td>
                      <td className="py-3">
                        {com.status === 'pending' ? (
                          <button
                            onClick={() => handleCollect(com.id)}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition"
                          >
                            Collect
                          </button>
                        ) : (
                          <span className="text-xs text-green-500 font-medium">Collected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
