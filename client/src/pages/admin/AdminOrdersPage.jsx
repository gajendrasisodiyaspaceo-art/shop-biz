import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { getAdminOrdersApi } from '../../services/adminService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrdersPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getAdminOrdersApi({ status, search, page, limit: 10 })
      .then(({ data }) => {
        setOrders(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status, search, page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ClipboardList size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('admin.ordersManagement')}</h1>
      </div>

      <div className="flex gap-4 items-center flex-wrap">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={t('admin.search')}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64"
        />
        <FilterPills
          options={STATUS_FILTERS}
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
        />
      </div>

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('auth.buyer')}</th>
                  <th className="text-start pb-3 font-medium">{t('auth.vendor')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.total')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="py-3 text-primary-600 font-medium">{order.poNumber}</td>
                    <td className="py-3">
                      {isAr
                        ? order.buyer?.businessProfile?.companyNameAr || order.buyer?.businessProfile?.companyName
                        : order.buyer?.businessProfile?.companyName}
                    </td>
                    <td className="py-3">
                      {isAr
                        ? order.vendor?.businessProfile?.companyNameAr || order.vendor?.businessProfile?.companyName
                        : order.vendor?.businessProfile?.companyName}
                    </td>
                    <td className="py-3 font-medium">${parseFloat(order.totalAmount).toFixed(2)}</td>
                    <td className="py-3"><StatusBadge status={order.status} /></td>
                    <td className="py-3 text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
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
