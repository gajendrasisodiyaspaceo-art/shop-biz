import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getBuyerAnalyticsApi } from '../../services/buyerService';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function BuyerAnalyticsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuyerAnalyticsApi()
      .then(({ data: res }) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const spendingByMonth = (data?.spendingByMonth || []).map((m) => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    spent: parseFloat(m.spending || 0),
  }));

  const spendingByVendor = (data?.spendingByVendor || []).map((v) => ({
    vendor: v.vendor?.businessProfile?.companyName || 'Unknown',
    spent: parseFloat(v.totalSpent || 0),
  }));

  const topProducts = (data?.topProducts || []).map((p) => ({
    name: p.product?.name || 'Unknown',
    quantity: parseInt(p.totalQty || 0),
    spent: parseFloat(p.totalSpent || 0),
  }));

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <BarChart3 size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('analytics.title')}</h1>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Month */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.spendingByMonth')}</h3>
          {spendingByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={spendingByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, t('analytics.spent')]} />
                <Bar dataKey="spent" fill={COLORS[0]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>

        {/* Spending by Vendor */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.spendingByVendor')}</h3>
          {spendingByVendor.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={spendingByVendor} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="vendor" type="category" tick={{ fontSize: 12 }} width={120} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, t('analytics.spent')]} />
                <Bar dataKey="spent" fill={COLORS[1]} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>
      </div>

      {/* Most Purchased Products */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.topProducts')}</h3>
        {topProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('analytics.product')}</th>
                  <th className="text-end pb-3 font-medium">{t('analytics.quantity')}</th>
                  <th className="text-end pb-3 font-medium">{t('analytics.spent')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {topProducts.map((p, i) => (
                  <tr key={i}>
                    <td className="py-3">{p.name}</td>
                    <td className="py-3 text-end">{p.quantity}</td>
                    <td className="py-3 text-end font-medium">${parseFloat(p.spent || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
        )}
      </div>
    </div>
  );
}
