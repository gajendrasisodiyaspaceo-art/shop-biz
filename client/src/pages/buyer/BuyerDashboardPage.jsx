import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LayoutGrid, ShoppingCart, FileText } from 'lucide-react';
import { getBuyerDashboardApi } from '../../services/buyerService';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';

export default function BuyerDashboardPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuyerDashboardApi()
      .then(({ data }) => setData(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <LayoutGrid size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.dashboard')}</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('buyer.totalOrders')} value={data?.totalOrders || 0} />
        <StatCard label={t('buyer.activeOrders')} value={data?.activeOrders || 0} />
        <StatCard label={t('buyer.pendingQuotes')} value={data?.pendingQuotes || 0} />
        <StatCard label={t('buyer.deliveredOrders')} value={data?.deliveredOrders || 0} />
      </div>

      <div className="flex gap-3">
        <Link
          to="/buyer/products"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
        >
          <ShoppingCart size={16} /> {t('buyer.browseProducts')}
        </Link>
        <Link
          to="/buyer/quotes"
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <FileText size={16} /> {t('buyer.viewQuotes')}
        </Link>
      </div>

      {data?.recentOrders?.length > 0 && (
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.recentOrders')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.vendor')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.total')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3">
                      <Link to={`/buyer/orders/${order.id}`} className="text-primary-600 font-medium hover:underline">
                        {order.poNumber}
                      </Link>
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
        </div>
      )}
    </div>
  );
}
