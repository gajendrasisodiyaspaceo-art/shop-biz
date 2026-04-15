import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, ChevronDown, ChevronUp, X } from 'lucide-react';
import { getVendorQuotesApi, respondToQuoteApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';
import toast from 'react-hot-toast';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'responded', label: 'Responded' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'expired', label: 'Expired' },
];

export default function VendorQuotesPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [quotes, setQuotes] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [respondModal, setRespondModal] = useState(null);
  const [responding, setResponding] = useState(false);

  const fetchQuotes = () => {
    setLoading(true);
    getVendorQuotesApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setQuotes(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuotes();
  }, [status, page]);

  const calcTotal = (items) => {
    return items.reduce((sum, item) => {
      const price = parseFloat(item.unitPrice) || 0;
      const qty = parseInt(item.quantity) || 0;
      return sum + (price * qty);
    }, 0);
  };

  const openRespondModal = (quote) => {
    const items = quote.items.map((item) => ({
      quoteItemId: item.id,
      productName: isAr ? item.product?.nameAr || item.product?.name : item.product?.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice || item.product?.basePrice || '',
    }));
    setRespondModal({
      quoteId: quote.id,
      items,
      totalAmount: calcTotal(items),
      validUntil: '',
    });
  };

  const handleRespond = async () => {
    if (!respondModal.totalAmount || !respondModal.validUntil) {
      toast.error(t('buyer.fillRequired'));
      return;
    }
    setResponding(true);
    try {
      await respondToQuoteApi(respondModal.quoteId, {
        items: respondModal.items.map((i) => ({ quoteItemId: i.quoteItemId, unitPrice: i.unitPrice })),
        totalAmount: respondModal.totalAmount,
        validUntil: respondModal.validUntil,
      });
      toast.success(t('common.success'));
      setRespondModal(null);
      fetchQuotes();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setResponding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <FileText size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('nav.quotes')}</h1>
      </div>

      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : quotes.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('auth.buyer')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.products')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.total')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {quotes.map((quote) => (
                  <tr key={quote.id} className="group">
                    <td className="py-3">
                      {isAr
                        ? quote.buyer?.businessProfile?.companyNameAr || quote.buyer?.businessProfile?.companyName
                        : quote.buyer?.businessProfile?.companyName}
                    </td>
                    <td className="py-3">{quote.items?.length || 0} {t('buyer.products').toLowerCase()}</td>
                    <td className="py-3 font-medium">
                      {quote.totalAmount ? `$${parseFloat(quote.totalAmount).toFixed(2)}` : '—'}
                    </td>
                    <td className="py-3"><StatusBadge status={quote.status} /></td>
                    <td className="py-3 text-gray-400">{new Date(quote.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setExpandedId(expandedId === quote.id ? null : quote.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {expandedId === quote.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {quote.status === 'requested' && (
                          <button
                            onClick={() => openRespondModal(quote)}
                            className="px-3 py-1 bg-primary-600 text-white text-xs rounded-lg hover:bg-primary-700"
                          >
                            {t('status.responded').replace('ed', '')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Expanded quote items */}
            {quotes.map((quote) =>
              expandedId === quote.id ? (
                <div key={`items-${quote.id}`} className="bg-gray-50 rounded-xl p-4 mb-2">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-gray-400">
                        <th className="text-start pb-2 font-medium">{t('vendor.product')}</th>
                        <th className="text-start pb-2 font-medium">{t('buyer.qty')}</th>
                        <th className="text-start pb-2 font-medium">{t('buyer.unitPrice')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {quote.items?.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2">{isAr ? item.product?.nameAr || item.product?.name : item.product?.name}</td>
                          <td className="py-2">{item.quantity}</td>
                          <td className="py-2">
                            {item.unitPrice ? `$${parseFloat(item.unitPrice).toFixed(2)}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {quote.validUntil && (
                    <p className="text-xs text-gray-400 mt-2">
                      {t('buyer.validUntil')}: {new Date(quote.validUntil).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ) : null
            )}
          </div>
          <div className="mt-4">
            <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Respond Modal */}
      {respondModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-heading font-bold">{t('nav.quotes')} — {t('status.responded').replace('ed', '')}</h2>
              <button onClick={() => setRespondModal(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Items Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs">
                      <th className="text-start px-3 py-2 font-medium">{t('vendor.product')}</th>
                      <th className="text-center px-3 py-2 font-medium w-20">{t('buyer.qty')}</th>
                      <th className="text-center px-3 py-2 font-medium w-28">{t('buyer.unitPrice')}</th>
                      <th className="text-end px-3 py-2 font-medium w-28">{t('buyer.lineTotal') || 'Line Total'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {respondModal.items.map((item, idx) => {
                      const lineTotal = (parseFloat(item.unitPrice) || 0) * (parseInt(item.quantity) || 0);
                      return (
                        <tr key={item.quoteItemId}>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-sm">{item.productName}</p>
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span className="inline-flex items-center justify-center bg-gray-100 text-gray-700 font-semibold rounded-lg px-3 py-1 text-sm">
                              {item.quantity}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => {
                                const items = [...respondModal.items];
                                items[idx].unitPrice = e.target.value;
                                setRespondModal({ ...respondModal, items, totalAmount: calcTotal(items) });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </td>
                          <td className="px-3 py-2.5 text-end font-medium text-sm">
                            SAR {lineTotal.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Total (auto-calculated) */}
              <div className="flex items-center justify-between bg-primary-50 rounded-xl px-4 py-3">
                <span className="font-semibold text-sm text-gray-700">{t('buyer.total')}</span>
                <span className="text-lg font-bold text-primary-600">
                  SAR {parseFloat(respondModal.totalAmount || 0).toFixed(2)}
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('buyer.validUntil')}</label>
                <input
                  type="date"
                  value={respondModal.validUntil}
                  onChange={(e) => setRespondModal({ ...respondModal, validUntil: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <button
                onClick={handleRespond}
                disabled={responding}
                className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
              >
                {responding ? t('common.loading') : t('admin.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
