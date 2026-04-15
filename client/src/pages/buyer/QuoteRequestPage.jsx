import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Plus, Trash2, Search } from 'lucide-react';
import { getPublicProductsApi } from '../../services/publicService';
import { requestQuoteApi } from '../../services/buyerService';

export default function QuoteRequestPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [vendorId, setVendorId] = useState('');
  const [vendors, setVendors] = useState([]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ productId: '', variantId: '', quantity: 1 }]);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getPublicProductsApi({ limit: 200 })
      .then(({ data }) => {
        setProducts(data.data);
        const vendorMap = {};
        data.data.forEach((p) => {
          const vid = p.vendorId || p.vendor?.id;
          if (vid && !vendorMap[vid]) {
            vendorMap[vid] = {
              id: vid,
              companyName: p.vendor?.businessProfile?.companyName || 'Vendor',
            };
          }
        });
        setVendors(Object.values(vendorMap));
      })
      .catch(console.error);
  }, []);

  const vendorProducts = vendorId
    ? products.filter((p) => (p.vendorId || p.vendor?.id) === vendorId)
    : [];

  const filteredProducts = search
    ? vendorProducts.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : vendorProducts;

  const addItem = () => setItems([...items, { productId: '', variantId: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));
  const updateItem = (idx, field, value) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === 'productId') updated[idx].variantId = '';
    setItems(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.productId);
    if (!vendorId || validItems.length === 0) {
      toast.error(t('buyer.fillRequired'));
      return;
    }
    setSubmitting(true);
    try {
      await requestQuoteApi({
        vendorId,
        notes,
        items: validItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || null,
          quantity: i.quantity,
        })),
      });
      toast.success(t('buyer.quoteRequested'));
      navigate('/buyer/quotes');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <FileText size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.requestQuote')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-[20px] p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.selectVendor')}</label>
            <select
              value={vendorId}
              onChange={(e) => { setVendorId(e.target.value); setItems([{ productId: '', variantId: '', quantity: 1 }]); }}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            >
              <option value="">{t('buyer.chooseVendor')}</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.companyName}</option>
              ))}
            </select>
          </div>

          {vendorId && (
            <>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">{t('buyer.products')}</label>
                <button type="button" onClick={addItem} className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700">
                  <Plus size={14} /> {t('buyer.addItem')}
                </button>
              </div>

              <div className="relative mb-2">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('buyer.searchProducts')}
                  className="w-full ps-10 pe-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {items.map((item, idx) => {
                const selectedProduct = filteredProducts.find((p) => p.id === item.productId);
                return (
                  <div key={idx} className="flex items-end gap-2 p-3 bg-[#F6F7F8] rounded-xl">
                    <div className="flex-1">
                      <select
                        value={item.productId}
                        onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                        className="w-full px-3 py-2 bg-white border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        required
                      >
                        <option value="">{t('buyer.selectProduct')}</option>
                        {filteredProducts.map((p) => (
                          <option key={p.id} value={p.id}>{p.name} — ${parseFloat(p.basePrice).toFixed(2)}</option>
                        ))}
                      </select>
                    </div>
                    {selectedProduct?.variants?.length > 0 && (
                      <div className="w-32">
                        <select
                          value={item.variantId}
                          onChange={(e) => updateItem(idx, 'variantId', e.target.value)}
                          className="w-full px-3 py-2 bg-white border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="">{t('buyer.noVariant')}</option>
                          {selectedProduct.variants.map((v) => (
                            <option key={v.id} value={v.id}>{v.sku}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="w-24">
                      <input
                        type="number"
                        value={item.quantity}
                        min={1}
                        onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-white border-0 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(idx)} className="p-2 text-red-400 hover:text-red-600">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.notes')}</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => navigate('/buyer/quotes')} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
            {t('admin.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50"
          >
            {submitting ? t('common.loading') : t('buyer.submitQuote')}
          </button>
        </div>
      </form>
    </div>
  );
}
