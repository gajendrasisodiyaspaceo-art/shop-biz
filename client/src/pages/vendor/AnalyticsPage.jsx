import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ResponsiveContainer } from 'recharts';
import { getVendorAnalyticsApi, getVendorDashboardApi } from '../../services/vendorService';
import StatCard from '../../components/ui/StatCard';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function AnalyticsPage() {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getVendorAnalyticsApi(),
      getVendorDashboardApi(),
    ])
      .then(([analyticsRes, dashRes]) => {
        setAnalytics(analyticsRes.data.data);
        setStats(dashRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const statusData = (analytics?.productsByStatus || []).map(s => ({
    name: s.status,
    value: parseInt(s.count),
  }));

  const categoryData = (analytics?.productsByCategory || []).map(c => ({
    name: c.category?.name || t('vendor.uncategorized'),
    count: parseInt(c.count),
  }));

  const monthlyData = (analytics?.monthlyTrend || []).map(m => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    products: parseInt(m.count),
  }));

  const salesRevenue = (analytics?.salesRevenue || []).map(m => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    revenue: parseFloat(m.revenue || 0),
  }));

  const topProducts = (analytics?.topProducts || []).map(p => ({
    name: p.product?.name || 'Unknown',
    quantity: parseInt(p.totalQty || 0),
    revenue: parseFloat(p.totalRevenue || 0),
  }));
  const quoteConversionRate = analytics?.quoteConversionRate ? parseFloat(analytics.quoteConversionRate).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <BarChart3 size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('vendor.analytics')}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('vendor.totalProducts')} value={stats?.totalProducts || 0} />
        <StatCard label={t('vendor.activeProducts')} value={stats?.activeProducts || 0} />
        <StatCard label={t('vendor.totalVariants')} value={stats?.totalVariants || 0} />
        <StatCard label={t('vendor.lowStockItems')} value={stats?.lowStockItems || 0} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products by Status - Pie */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.productsByStatus')}</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>

        {/* Products by Category - Bar */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.productsByCategory')}</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>
      </div>

      {/* Monthly Trend - Line */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.monthlyTrend')}</h3>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="products" stroke="#4F46E5" strokeWidth={2} dot={{ fill: '#4F46E5' }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
        )}
      </div>

      {/* Sales Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.salesRevenue')}</h3>
          {salesRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salesRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, t('analytics.revenue')]} />
                <Bar dataKey="revenue" fill={COLORS[1]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>

        {/* Quote Conversion & Top Products */}
        <div className="bg-white rounded-[20px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-sm">{t('analytics.quoteConversion')}</h3>
            <span className="text-2xl font-bold text-primary-600">{quoteConversionRate}%</span>
          </div>
          <h4 className="font-heading font-bold text-sm mb-3 mt-6">{t('analytics.topProducts')}</h4>
          {topProducts.length > 0 ? (
            <div className="space-y-2">
              {topProducts.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-2 text-sm">
                  <span className="truncate flex-1">{p.name}</span>
                  <span className="text-gray-500 ms-4">{p.quantity} {t('analytics.orders')}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
