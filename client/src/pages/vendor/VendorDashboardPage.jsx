import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LayoutGrid, Plus, ClipboardList } from 'lucide-react';
import { getVendorDashboardApi } from '../../services/vendorService';
import StatCard from '../../components/ui/StatCard';

export default function VendorDashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getVendorDashboardApi()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <LayoutGrid size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('vendor.dashboard')}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('vendor.totalProducts')} value={stats?.totalProducts || 0} />
        <StatCard label={t('vendor.activeProducts')} value={stats?.activeProducts || 0} />
        <StatCard label={t('vendor.totalVariants')} value={stats?.totalVariants || 0} />
        <StatCard label={t('vendor.lowStockItems')} value={stats?.lowStockItems || 0} trendLabel={stats?.lowStockItems > 0 ? 'attention' : ''} />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.quickActions')}</h3>
        <div className="flex gap-3">
          <Link
            to="/vendor/products?action=create"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
          >
            <Plus size={16} /> {t('vendor.addProduct')}
          </Link>
          <Link
            to="/vendor/inventory"
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <ClipboardList size={16} /> {t('vendor.viewInventory')}
          </Link>
        </div>
      </div>
    </div>
  );
}
