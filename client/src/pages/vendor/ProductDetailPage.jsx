import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, Plus, X, Package } from 'lucide-react';
import { getProductApi, deleteProductApi, createVariantApi, updateVariantApi, deleteVariantApi, setBulkPricingApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';

const emptyVariantForm = { sku: '', attributes: [{ key: '', value: '' }], price: '', stock: 0, minOrderQty: 1 };
const emptyTierRow = { minQty: '', maxQty: '', price: '' };

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [variantModal, setVariantModal] = useState({ open: false, editing: null });
  const [variantForm, setVariantForm] = useState(emptyVariantForm);
  const [bulkModal, setBulkModal] = useState(false);
  const [bulkTiers, setBulkTiers] = useState([{ ...emptyTierRow }]);

  const fetchProduct = () => {
    setLoading(true);
    getProductApi(id)
      .then(({ data }) => setProduct(data.data))
      .catch((err) => {
        console.error(err);
        toast.error(t('common.error'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProduct(); }, [id]);

  const handleDeleteProduct = async () => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteProductApi(id);
      toast.success(t('vendor.productDeleted'));
      navigate('/vendor/products');
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  // Variant handlers
  const openAddVariant = () => {
    setVariantForm(emptyVariantForm);
    setVariantModal({ open: true, editing: null });
  };

  const openEditVariant = (variant) => {
    const attrs = variant.attributes || {};
    const attrRows = Object.entries(attrs).map(([key, value]) => ({ key, value }));
    if (attrRows.length === 0) attrRows.push({ key: '', value: '' });

    setVariantForm({
      sku: variant.sku || '',
      attributes: attrRows,
      price: variant.price || '',
      stock: variant.stock || 0,
      minOrderQty: variant.minOrderQty || 1,
    });
    setVariantModal({ open: true, editing: variant.id });
  };

  const handleSaveVariant = async () => {
    try {
      const attrs = {};
      variantForm.attributes.forEach(a => {
        if (a.key.trim()) attrs[a.key.trim()] = a.value;
      });

      const payload = new FormData();
      payload.append('sku', variantForm.sku);
      payload.append('attributes', JSON.stringify(attrs));
      payload.append('price', variantForm.price);
      payload.append('stock', variantForm.stock);
      payload.append('minOrderQty', variantForm.minOrderQty);

      if (variantForm.imageFiles) {
        Array.from(variantForm.imageFiles).forEach(f => payload.append('images', f));
      }

      if (variantModal.editing) {
        await updateVariantApi(variantModal.editing, payload);
        toast.success(t('vendor.variantUpdated'));
      } else {
        await createVariantApi(id, payload);
        toast.success(t('vendor.variantCreated'));
      }
      setVariantModal({ open: false, editing: null });
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDeleteVariant = async (variantId) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteVariantApi(variantId);
      toast.success(t('vendor.variantDeleted'));
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const addAttrRow = () => {
    setVariantForm({ ...variantForm, attributes: [...variantForm.attributes, { key: '', value: '' }] });
  };

  const updateAttr = (index, field, val) => {
    const attrs = [...variantForm.attributes];
    attrs[index][field] = val;
    setVariantForm({ ...variantForm, attributes: attrs });
  };

  const removeAttr = (index) => {
    const attrs = variantForm.attributes.filter((_, i) => i !== index);
    setVariantForm({ ...variantForm, attributes: attrs.length ? attrs : [{ key: '', value: '' }] });
  };

  // Bulk Pricing handlers
  const openBulkPricing = () => {
    const existing = product.bulkPricingTiers || [];
    if (existing.length > 0) {
      setBulkTiers(existing.map(t => ({ minQty: t.minQty, maxQty: t.maxQty || '', price: t.price })));
    } else {
      setBulkTiers([{ ...emptyTierRow }]);
    }
    setBulkModal(true);
  };

  const handleSaveBulkPricing = async () => {
    try {
      const tiers = bulkTiers
        .filter(t => t.minQty && t.price)
        .map(t => ({
          minQty: parseInt(t.minQty),
          maxQty: t.maxQty ? parseInt(t.maxQty) : null,
          price: parseFloat(t.price),
        }));

      await setBulkPricingApi(id, { tiers });
      toast.success(t('vendor.bulkPricingSaved'));
      setBulkModal(false);
      fetchProduct();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!product) return <div className="text-center py-10">{t('common.noData')}</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/vendor/products" className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-heading font-bold">{product.name}</h1>
            <StatusBadge status={product.status} />
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/vendor/products?edit=${product.id}`} className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
            <Pencil size={14} /> {t('vendor.edit')}
          </Link>
          <button onClick={handleDeleteProduct} className="flex items-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition">
            <Trash2 size={14} /> {t('admin.delete')}
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="bg-white rounded-[20px] p-6">
        <div className="flex gap-6">
          {/* Images */}
          <div className="w-48 shrink-0">
            {product.images?.length > 0 ? (
              <div className="space-y-2">
                {product.images.map((img, i) => (
                  <img key={i} src={img} alt="" className="w-full rounded-xl object-cover" />
                ))}
              </div>
            ) : (
              <div className="w-full h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                <Package size={32} className="text-gray-300" />
              </div>
            )}
          </div>
          {/* Info */}
          <div className="flex-1 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">{t('vendor.basePrice')}</p>
                <p className="text-lg font-bold">${parseFloat(product.basePrice).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">{t('vendor.minOrderQty')}</p>
                <p className="text-lg font-bold">{product.minOrderQty}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">{t('vendor.category')}</p>
                <p className="text-sm">{product.category?.name || '—'}</p>
              </div>
            </div>
            {product.description && (
              <div>
                <p className="text-xs text-gray-400 mb-1">{t('vendor.description')}</p>
                <p className="text-sm text-gray-600">{product.description}</p>
              </div>
            )}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-2">{t('vendor.specifications')}</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <span key={key} className="px-3 py-1 bg-gray-100 rounded-lg text-xs">
                      <span className="font-medium">{key}:</span> {value}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Variants Section */}
      <div className="bg-white rounded-[20px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-sm">{t('vendor.variants')} ({product.variants?.length || 0})</h3>
          <button onClick={openAddVariant} className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold hover:bg-primary-700 transition">
            <Plus size={14} /> {t('vendor.addVariant')}
          </button>
        </div>
        {product.variants?.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.sku')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.attributes')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.price')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.stock')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {product.variants.map((variant) => (
                <tr key={variant.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="px-4 py-3 text-sm font-mono">{variant.sku}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {variant.attributes && Object.entries(variant.attributes).map(([k, v]) => (
                        <span key={k} className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded text-xs">{k}: {v}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">${parseFloat(variant.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={variant.stock < 10 ? 'text-red-600 font-semibold' : ''}>{variant.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEditVariant(variant)} className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDeleteVariant(variant.id)} className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">{t('vendor.noVariants')}</p>
        )}
      </div>

      {/* Bulk Pricing Section */}
      <div className="bg-white rounded-[20px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-sm">{t('vendor.bulkPricing')}</h3>
          <button onClick={openBulkPricing} className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold hover:bg-primary-700 transition">
            <Pencil size={14} /> {t('vendor.setBulkPricing')}
          </button>
        </div>
        {product.bulkPricingTiers?.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.minQty')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.maxQty')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.price')}</th>
              </tr>
            </thead>
            <tbody>
              {product.bulkPricingTiers.map((tier) => (
                <tr key={tier.id} className="border-b border-gray-50">
                  <td className="px-4 py-3 text-sm">{tier.minQty}</td>
                  <td className="px-4 py-3 text-sm">{tier.maxQty || '∞'}</td>
                  <td className="px-4 py-3 text-sm font-medium">${parseFloat(tier.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">{t('vendor.noBulkPricing')}</p>
        )}
      </div>

      {/* Variant Modal */}
      {variantModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[480px] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-bold">{variantModal.editing ? t('vendor.editVariant') : t('vendor.addVariant')}</h3>
              <button onClick={() => setVariantModal({ open: false, editing: null })} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.sku')}</label>
                <input value={variantForm.sku} onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.price')}</label>
                  <input type="number" step="0.01" value={variantForm.price} onChange={(e) => setVariantForm({ ...variantForm, price: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.stock')}</label>
                  <input type="number" min="0" value={variantForm.stock} onChange={(e) => setVariantForm({ ...variantForm, stock: parseInt(e.target.value) || 0 })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.minOrderQty')}</label>
                  <input type="number" min="1" value={variantForm.minOrderQty} onChange={(e) => setVariantForm({ ...variantForm, minOrderQty: parseInt(e.target.value) || 1 })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-gray-700">{t('vendor.attributes')}</label>
                  <button onClick={addAttrRow} className="text-xs text-primary-600 font-medium hover:underline">+ {t('vendor.addAttribute')}</button>
                </div>
                <div className="space-y-2">
                  {variantForm.attributes.map((attr, i) => (
                    <div key={i} className="flex gap-2">
                      <input placeholder={t('vendor.specKey')} value={attr.key} onChange={(e) => updateAttr(i, 'key', e.target.value)} className="flex-1 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      <input placeholder={t('vendor.specValue')} value={attr.value} onChange={(e) => updateAttr(i, 'value', e.target.value)} className="flex-1 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      <button onClick={() => removeAttr(i)} className="text-gray-400 hover:text-red-500"><X size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.images')}</label>
                <input type="file" multiple accept="image/*" onChange={(e) => setVariantForm({ ...variantForm, imageFiles: e.target.files })} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setVariantModal({ open: false, editing: null })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSaveVariant} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Pricing Modal */}
      {bulkModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[480px] shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-bold">{t('vendor.setBulkPricing')}</h3>
              <button onClick={() => setBulkModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-3">
              {bulkTiers.map((tier, i) => (
                <div key={i} className="flex gap-2 items-end">
                  <div className="flex-1">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">{t('vendor.minQty')}</label>}
                    <input type="number" min="1" value={tier.minQty} onChange={(e) => { const t = [...bulkTiers]; t[i].minQty = e.target.value; setBulkTiers(t); }} className="w-full px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div className="flex-1">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">{t('vendor.maxQty')}</label>}
                    <input type="number" min="1" value={tier.maxQty} onChange={(e) => { const t = [...bulkTiers]; t[i].maxQty = e.target.value; setBulkTiers(t); }} placeholder="∞" className="w-full px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div className="flex-1">
                    {i === 0 && <label className="block text-xs text-gray-500 mb-1">{t('vendor.price')}</label>}
                    <input type="number" step="0.01" value={tier.price} onChange={(e) => { const t = [...bulkTiers]; t[i].price = e.target.value; setBulkTiers(t); }} className="w-full px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <button onClick={() => { const t = bulkTiers.filter((_, j) => j !== i); setBulkTiers(t.length ? t : [{ ...emptyTierRow }]); }} className="text-gray-400 hover:text-red-500 pb-1"><X size={16} /></button>
                </div>
              ))}
              <button onClick={() => setBulkTiers([...bulkTiers, { ...emptyTierRow }])} className="text-xs text-primary-600 font-medium hover:underline">+ {t('vendor.addTier')}</button>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setBulkModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSaveBulkPricing} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
