import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, ResponsiveContainer,
} from 'recharts';
import { getAdvancedAnalyticsApi } from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function AdminAnalyticsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdvancedAnalyticsApi()
      .then(({ data: res }) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const revenueByMonth = (data?.revenueByMonth || []).map((m) => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    revenue: parseFloat(m.revenue || 0),
    orders: parseInt(m.orderCount || 0),
  }));

  const orderVolume = revenueByMonth;

  const rawTopVendors = (data?.topVendors || []).map((v) => ({
    name: v.vendor?.businessProfile?.companyName || 'Unknown',
    revenue: parseFloat(v.dataValues?.totalRevenue || v.totalRevenue || 0),
  }));
  const maxVendorRevenue = rawTopVendors.length > 0 ? Math.max(...rawTopVendors.map((v) => v.revenue)) : 1;
  const topVendors = rawTopVendors;

  const userGrowth = (data?.userGrowth || []).map((m) => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    users: parseInt(m.count || 0),
  }));

  const avgOrderValue = data?.avgOrderValue ? parseFloat(data.avgOrderValue).toFixed(2) : '0.00';
  const totalRevenue = revenueByMonth.reduce((sum, m) => sum + m.revenue, 0).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <BarChart3 size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('analytics.title')}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label={t('analytics.totalRevenue')} value={`$${parseFloat(totalRevenue).toLocaleString()}`} />
        <StatCard label={t('analytics.avgOrderValue')} value={`$${avgOrderValue}`} />
        <StatCard label={t('analytics.orderVolume')} value={orderVolume.reduce((sum, m) => sum + m.orders, 0).toLocaleString()} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Month */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.revenueByMonth')}</h3>
          {revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, t('analytics.revenue')]} />
                <Bar dataKey="revenue" fill={COLORS[0]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>

        {/* Order Volume */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.orderVolume')}</h3>
          {orderVolume.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={orderVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [value, t('analytics.orders')]} />
                <Line type="monotone" dataKey="orders" stroke={COLORS[1]} strokeWidth={2} dot={{ fill: COLORS[1] }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Vendors */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.topVendors')}</h3>
          {topVendors.length > 0 ? (
            <div className="space-y-3">
              {topVendors.map((v, i) => {
                const rev = parseFloat(v.revenue || 0);
                const pct = (rev / maxVendorRevenue) * 100;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs text-gray-700 truncate">{v.name}</p>
                      <span className="text-xs font-semibold text-gray-900">${(rev / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>

        {/* User Growth */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('analytics.userGrowth')}</h3>
          {userGrowth.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke={COLORS[4]} strokeWidth={2} dot={{ fill: COLORS[4] }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">{t('common.noData')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
