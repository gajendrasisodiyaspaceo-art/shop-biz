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
    </div>
  );
}
