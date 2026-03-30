import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Warehouse } from 'lucide-react';
import { getInventoryApi, updateVariantApi } from '../../services/vendorService';
import SearchBar from '../../components/ui/SearchBar';
import FilterPills from '../../components/ui/FilterPills';

const stockOptions = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Low Stock' },
];

export default function InventoryPage() {
  const { t } = useTranslation();
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState('');
  const [editingStock, setEditingStock] = useState(null);
  const [stockValue, setStockValue] = useState('');

  const fetchInventory = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (lowStock) params.lowStock = lowStock;
    if (search) params.search = search;

    getInventoryApi(params)
      .then(({ data }) => {
        setVariants(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInventory(); }, [lowStock]);

  const handleStockUpdate = async (variantId) => {
    try {
      const payload = new FormData();
      payload.append('stock', parseInt(stockValue));
      await updateVariantApi(variantId, payload);
      toast.success(t('vendor.stockUpdated'));
      setEditingStock(null);
      fetchInventory(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading && variants.length === 0) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <Warehouse size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('vendor.inventoryManagement')}</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-64">
          <SearchBar value={search} onChange={setSearch} onSearch={() => fetchInventory()} placeholder={t('vendor.searchInventory')} />
        </div>
        <FilterPills options={stockOptions} value={lowStock} onChange={setLowStock} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-[20px] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.product')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.sku')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.attributes')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.stock')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.status')}</th>
            </tr>
          </thead>
          <tbody>
            {variants.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">{t('common.noData')}</td></tr>
            ) : (
              variants.map((variant) => (
                <tr key={variant.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 text-sm font-medium">{variant.product?.name || '—'}</td>
                  <td className="px-6 py-4 text-sm font-mono">{variant.sku}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {variant.attributes && Object.entries(variant.attributes).map(([k, v]) => (
                        <span key={k} className="px-2 py-0.5 bg-gray-100 rounded text-xs">{k}: {v}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {editingStock === variant.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={stockValue}
                          onChange={(e) => setStockValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleStockUpdate(variant.id)}
                          className="w-20 px-2 py-1 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                          autoFocus
                        />
                        <button onClick={() => handleStockUpdate(variant.id)} className="text-xs text-primary-600 font-medium">{t('admin.save')}</button>
                        <button onClick={() => setEditingStock(null)} className="text-xs text-gray-400">{t('admin.cancel')}</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingStock(variant.id); setStockValue(variant.stock); }}
                        className={`cursor-pointer hover:underline ${variant.stock < 10 ? 'text-red-600 font-semibold' : ''}`}
                      >
                        {variant.stock}
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      variant.stock === 0 ? 'bg-red-50 text-red-600' : variant.stock < 10 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                    }`}>
                      {variant.stock === 0 ? t('vendor.outOfStock') : variant.stock < 10 ? t('vendor.lowStock') : t('vendor.inStock')}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => fetchInventory(page)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                page === pagination.page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
