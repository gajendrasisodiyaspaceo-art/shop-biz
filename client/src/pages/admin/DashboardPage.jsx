import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, Plus, SlidersHorizontal, Sparkles, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getDashboardApi, getVerificationsApi, getTransactionsApi, getAdvancedAnalyticsApi } from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleBadge from '../../components/ui/RoleBadge';

const COLORS = ['#4F46E5', '#E5E7EB'];

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [revenue, setRevenue] = useState(0);
  const [activeOrders, setActiveOrders] = useState(0);
  const [topVendors, setTopVendors] = useState([]);

  useEffect(() => {
    Promise.all([
      getDashboardApi(),
      getVerificationsApi({ limit: 3 }),
      getTransactionsApi(),
      getAdvancedAnalyticsApi().catch(() => ({ data: { data: {} } })),
    ])
      .then(([dashRes, verRes, transRes, analyticsRes]) => {
        const dashData = dashRes.data.data;
        setStats(dashData);

        // Recent verifications
        const verifications = verRes.data.data || [];
        setRecentVerifications(
          verifications.map((v) => ({
            company: v.businessProfile?.companyName || v.email,
            role: v.role,
            status: v.businessProfile?.verificationStatus || 'pending',
          }))
        );

        // Transactions data for revenue & orders
        const transData = transRes.data.data || {};
        setRevenue(parseFloat(transData.totalRevenue) || 0);
        setActiveOrders(transData.totalOrders || 0);

        // Top vendors from analytics
        const rawVendors = (analyticsRes.data.data?.topVendors || []).map((v) => ({
          name: v.vendor?.businessProfile?.companyName || 'Unknown',
          revenue: parseFloat(v.dataValues?.totalRevenue || v.totalRevenue || 0),
        }));
        const maxRev = rawVendors.length > 0 ? Math.max(...rawVendors.map((v) => v.revenue)) : 1;
        setTopVendors(rawVendors.slice(0, 4).map((v) => ({ ...v, pct: (v.revenue / maxRev) * 100 })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const totalBusinesses = (stats?.totalBuyers || 0) + (stats?.totalVendors || 0);
  const growthPct = totalBusinesses > 0 ? Math.round((stats?.totalVendors / totalBusinesses) * 100) : 0;

  const growthData = [
    { name: 'Vendors', value: stats?.totalVendors || 0 },
    { name: 'Buyers', value: stats?.totalBuyers || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Title Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <LayoutGrid size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('admin.platformDashboard')}</h1>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-white transition">
            <Plus size={16} /> {t('admin.addWidget')}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-white transition">
            <SlidersHorizontal size={16} /> {t('admin.filter')}
          </button>
        </div>
      </div>

      {/* Top Section: AI Card + Stats */}
      <div className="flex gap-6">
        {/* AI Card */}
        <div className="w-[280px] shrink-0 auth-gradient rounded-[20px] p-6 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={18} />
              <span className="text-sm font-semibold">{t('admin.aiAssistant')}</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed">
              {t('admin.aiAssistantDesc')}
            </p>
          </div>
          <button className="mt-4 flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2.5 rounded-xl text-sm font-medium transition">
            {t('admin.aiAssistantCta')} <ArrowRight size={14} />
          </button>
        </div>

        {/* Stat Cards */}
        <div className="flex-1 grid grid-cols-3 gap-4">
          <StatCard label={t('admin.totalBuyers') || 'Total Buyers'} value={stats?.totalBuyers || 0} trend={8.2} />
          <StatCard label={t('admin.totalVendors') || 'Total Vendors'} value={stats?.totalVendors || 0} trend={5.1} />
          <StatCard label={t('admin.monthlyRevenue')} value={`SAR ${revenue > 0 ? revenue.toLocaleString() : '0'}`} trend={4.9} />
          <StatCard label={t('admin.pendingVerifications')} value={stats?.pendingVerifications || 0} trend={-8.2} trendLabel="urgent" />
          <StatCard label={t('admin.totalCategories') || 'Total Categories'} value={stats?.totalCategories || 0} />
          <StatCard label={t('admin.activeOrders')} value={activeOrders.toLocaleString()} trend={6.1} />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex gap-6">
        {/* Recent Verifications */}
        <div className="flex-1 bg-white rounded-[20px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-sm">{t('admin.recentVerifications')}</h3>
            <button className="text-xs text-primary-600 font-medium hover:underline flex items-center gap-1">
              {t('admin.export')}
            </button>
          </div>
          <div className="space-y-3">
            {recentVerifications.length > 0 ? (
              recentVerifications.map((v, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium">{v.company}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RoleBadge role={v.role} />
                    <StatusBadge status={v.status} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>
            )}
          </div>
        </div>

        {/* Growth Chart */}
        <div className="w-[240px] bg-white rounded-[20px] p-5 flex flex-col items-center">
          <h3 className="font-heading font-bold text-sm self-start mb-4">{t('admin.growth')}</h3>
          <div className="relative w-36 h-36">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={growthData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {growthData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-primary-600">{totalBusinesses}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">{stats?.totalVendors} Vendors / {stats?.totalBuyers} Buyers</p>
        </div>

        {/* Top Vendors */}
        <div className="w-[280px] bg-white rounded-[20px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-sm">{t('admin.topVendors')}</h3>
            <button className="text-xs text-primary-600 font-medium hover:underline">{t('admin.viewAll')}</button>
          </div>
          <div className="space-y-3">
            {topVendors.length > 0 ? topVendors.map((v, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-700 truncate">{v.name}</p>
                  <span className="text-xs font-semibold text-gray-900">${(v.revenue / 1000).toFixed(0)}K</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-primary-500 h-1.5 rounded-full"
                    style={{ width: `${v.pct}%` }}
                  />
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
