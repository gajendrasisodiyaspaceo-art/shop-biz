import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, Plus, Pencil, Trash2, Eye, X } from 'lucide-react';
import { getProductsApi, createProductApi, updateProductApi, deleteProductApi, getVendorCategoriesApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';
import SearchBar from '../../components/ui/SearchBar';
import FilterPills from '../../components/ui/FilterPills';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const emptyForm = {
  name: '', nameAr: '', description: '', descriptionAr: '',
  basePrice: '', minOrderQty: 1, categoryId: '', status: 'draft',
  specifications: [{ key: '', value: '' }],
};

export default function ProductsPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(emptyForm);

  const fetchProducts = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;
    if (categoryFilter) params.categoryId = categoryFilter;
    if (search) params.search = search;

    getProductsApi(params)
      .then(({ data }) => {
        setProducts(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const fetchCategories = () => {
    getVendorCategoriesApi()
      .then(({ data }) => setCategories(data.data))
      .catch(console.error);
  };

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchProducts(); }, [statusFilter, categoryFilter]);
  useEffect(() => {
    if (searchParams.get('action') === 'create') openAdd();
  }, [searchParams]);

  const openAdd = () => {
    setForm(emptyForm);
    setModal({ open: true, editing: null });
  };

  const openEdit = (product) => {
    const specs = product.specifications || {};
    const specRows = Object.entries(specs).map(([key, value]) => ({ key, value }));
    if (specRows.length === 0) specRows.push({ key: '', value: '' });

    setForm({
      name: product.name || '',
      nameAr: product.nameAr || '',
      description: product.description || '',
      descriptionAr: product.descriptionAr || '',
      basePrice: product.basePrice || '',
      minOrderQty: product.minOrderQty || 1,
      categoryId: product.categoryId || '',
      status: product.status || 'draft',
      specifications: specRows,
    });
    setModal({ open: true, editing: product.id });
  };

  const handleSave = async () => {
    try {
      const specs = {};
      form.specifications.forEach(s => {
        if (s.key.trim()) specs[s.key.trim()] = s.value;
      });

      const payload = new FormData();
      payload.append('name', form.name);
      if (form.nameAr) payload.append('nameAr', form.nameAr);
      if (form.description) payload.append('description', form.description);
      if (form.descriptionAr) payload.append('descriptionAr', form.descriptionAr);
      payload.append('basePrice', form.basePrice);
      payload.append('minOrderQty', form.minOrderQty);
      if (form.categoryId) payload.append('categoryId', form.categoryId);
      payload.append('status', form.status);
      payload.append('specifications', JSON.stringify(specs));

      if (form.imageFiles) {
        Array.from(form.imageFiles).forEach(f => payload.append('images', f));
      }

      if (modal.editing) {
        await updateProductApi(modal.editing, payload);
        toast.success(t('vendor.productUpdated'));
      } else {
        await createProductApi(payload);
        toast.success(t('vendor.productCreated'));
      }
      setModal({ open: false, editing: null });
      fetchProducts(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteProductApi(id);
      toast.success(t('vendor.productDeleted'));
      fetchProducts(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const addSpecRow = () => {
    setForm({ ...form, specifications: [...form.specifications, { key: '', value: '' }] });
  };

  const updateSpec = (index, field, val) => {
    const specs = [...form.specifications];
    specs[index][field] = val;
    setForm({ ...form, specifications: specs });
  };

  const removeSpec = (index) => {
    const specs = form.specifications.filter((_, i) => i !== index);
    setForm({ ...form, specifications: specs.length ? specs : [{ key: '', value: '' }] });
  };

  if (loading && products.length === 0) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Package size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('vendor.productManagement')}</h1>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
          <Plus size={16} /> {t('vendor.addProduct')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-64">
          <SearchBar value={search} onChange={setSearch} onSearch={() => fetchProducts()} placeholder={t('vendor.searchProducts')} />
        </div>
        <FilterPills options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">{t('vendor.allCategories')}</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[20px] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.product')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('nav.categories')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.basePrice')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('vendor.variants')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.status')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">{t('common.noData')}</td></tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Package size={16} className="text-gray-400" />
                        </div>
                      )}
                      <span className="text-sm font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{product.category?.name || '—'}</td>
                  <td className="px-6 py-4 text-sm font-medium">${parseFloat(product.basePrice).toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm">{product.variantCount || 0}</td>
                  <td className="px-6 py-4"><StatusBadge status={product.status} /></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/vendor/products/${product.id}`}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition"
                      >
                        <Eye size={15} />
                      </Link>
                      <button onClick={() => openEdit(product)} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <Trash2 size={15} />
                      </button>
                    </div>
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
              onClick={() => fetchProducts(page)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                page === pagination.page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-10">
          <div className="bg-white p-6 rounded-2xl w-[560px] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-bold">{modal.editing ? t('vendor.editProduct') : t('vendor.addProduct')}</h3>
              <button onClick={() => setModal({ open: false, editing: null })} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.productName')}</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.productNameAr')}</label>
                  <input dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.description')}</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.descriptionAr')}</label>
                <textarea dir="rtl" value={form.descriptionAr} onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })} rows={3} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.basePrice')}</label>
                  <input type="number" step="0.01" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.minOrderQty')}</label>
                  <input type="number" min="1" value={form.minOrderQty} onChange={(e) => setForm({ ...form, minOrderQty: parseInt(e.target.value) || 1 })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.category')}</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="">{t('vendor.noCategory')}</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.status')}</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="draft">{t('vendor.draft')}</option>
                    <option value="active">{t('status.active')}</option>
                    <option value="inactive">{t('vendor.inactive')}</option>
                  </select>
                </div>
              </div>

              {/* Specifications */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-gray-700">{t('vendor.specifications')}</label>
                  <button onClick={addSpecRow} className="text-xs text-primary-600 font-medium hover:underline">+ {t('vendor.addSpec')}</button>
                </div>
                <div className="space-y-2">
                  {form.specifications.map((spec, i) => (
                    <div key={i} className="flex gap-2">
                      <input placeholder={t('vendor.specKey')} value={spec.key} onChange={(e) => updateSpec(i, 'key', e.target.value)} className="flex-1 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      <input placeholder={t('vendor.specValue')} value={spec.value} onChange={(e) => updateSpec(i, 'value', e.target.value)} className="flex-1 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      <button onClick={() => removeSpec(i)} className="text-gray-400 hover:text-red-500"><X size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.images')}</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setForm({ ...form, imageFiles: e.target.files })}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
