import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, ArrowUpDown, Search } from 'lucide-react';
import { getVendorPerformanceApi } from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';

export default function AdminVendorPerformancePage() {
  const { t } = useTranslation();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('totalRevenue');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    getVendorPerformanceApi()
      .then(({ data }) => setVendors(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filtered = vendors
    .filter((v) => v.companyName?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aVal = a[sortField] ?? 0;
      const bVal = b[sortField] ?? 0;
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });

  const totalVendors = vendors.length;
  const avgFulfillment = totalVendors > 0
    ? (vendors.reduce((sum, v) => sum + (parseFloat(v.fulfillmentRate) || 0), 0) / totalVendors).toFixed(1)
    : '0.0';
  const totalRevenue = vendors.reduce((sum, v) => sum + (parseFloat(v.totalRevenue) || 0), 0);

  const getFulfillmentColor = (rate) => {
    const r = parseFloat(rate) || 0;
    if (r >= 90) return 'text-green-600 bg-green-50';
    if (r >= 70) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const SortHeader = ({ label, field }) => (
    <th
      className="text-start pb-3 font-medium cursor-pointer select-none hover:text-gray-600 transition"
      onClick={() => handleSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown size={12} className={sortField === field ? 'text-primary-600' : 'text-gray-300'} />
      </span>
    </th>
  );

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <Activity size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">Vendor Performance</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Vendors" value={totalVendors} />
        <StatCard label="Avg Fulfillment Rate" value={`${avgFulfillment}%`} />
        <StatCard label="Total Revenue" value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
      </div>

      {/* Search */}
      <div className="flex gap-4 items-center">
        <div className="relative w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor name..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">Vendor Name</th>
                  <SortHeader label="Total Orders" field="totalOrders" />
                  <SortHeader label="Delivered" field="deliveredOrders" />
                  <SortHeader label="Cancelled" field="cancelledOrders" />
                  <SortHeader label="Fulfillment %" field="fulfillmentRate" />
                  <SortHeader label="Revenue" field="totalRevenue" />
                  <SortHeader label="Avg Rating" field="avgRating" />
                  <SortHeader label="Reviews" field="reviewCount" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((v) => (
                  <tr key={v.vendorId} className="hover:bg-gray-50">
                    <td className="py-3 font-medium">{v.companyName}</td>
                    <td className="py-3">{v.totalOrders}</td>
                    <td className="py-3 text-green-600">{v.deliveredOrders}</td>
                    <td className="py-3 text-red-600">{v.cancelledOrders}</td>
                    <td className="py-3">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getFulfillmentColor(v.fulfillmentRate)}`}>
                        {parseFloat(v.fulfillmentRate || 0).toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 font-medium">${parseFloat(v.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="text-amber-500">&#9733;</span>
                        {parseFloat(v.avgRating || 0).toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500">{v.reviewCount}</td>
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
