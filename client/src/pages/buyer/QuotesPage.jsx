import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { getQuotesApi } from '../../services/buyerService';
import { createOrderApi, getAddressesApi } from '../../services/buyerService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'responded', label: 'Responded' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'expired', label: 'Expired' },
];

export default function QuotesPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const fetchQuotes = () => {
    setLoading(true);
    getQuotesApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setQuotes(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchQuotes(); }, [status, page]);

  const handleAcceptQuote = async (quote) => {
    try {
      const { data: addrData } = await getAddressesApi();
      const addresses = addrData.data;
      if (addresses.length === 0) {
        toast.error(t('buyer.addAddressFirst'));
        navigate('/buyer/addresses');
        return;
      }
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      await createOrderApi({
        vendorId: quote.vendorId,
        deliveryAddressId: defaultAddr.id,
        quoteId: quote.id,
        items: quote.items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: parseFloat(item.unitPrice),
        })),
      });
      toast.success(t('buyer.orderPlaced'));
      fetchQuotes();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('buyer.quotes')}</h1>
        </div>
        <button
          onClick={() => navigate('/buyer/quote-request')}
          className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
        >
          {t('buyer.requestQuote')}
        </button>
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
        <div className="space-y-3">
          {quotes.map((quote) => (
            <div key={quote.id} className="bg-white rounded-[20px] p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-heading font-bold text-sm">
                    {isAr
                      ? quote.vendor?.businessProfile?.companyNameAr || quote.vendor?.businessProfile?.companyName
                      : quote.vendor?.businessProfile?.companyName}
                  </p>
                  <p className="text-xs text-gray-400">{new Date(quote.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  {quote.totalAmount && (
                    <p className="font-bold text-primary-600">${parseFloat(quote.totalAmount).toFixed(2)}</p>
                  )}
                  <StatusBadge status={quote.status} />
                </div>
              </div>

              {quote.notes && <p className="text-sm text-gray-500 mb-3">{quote.notes}</p>}

              <button
                onClick={() => setExpandedId(expandedId === quote.id ? null : quote.id)}
                className="text-xs text-primary-600 hover:underline mb-2"
              >
                {expandedId === quote.id ? t('buyer.hideItems') : t('buyer.showItems')} ({quote.items?.length})
              </button>

              {expandedId === quote.id && (
                <table className="w-full text-sm mt-2">
                  <thead>
                    <tr className="text-gray-400 text-xs">
                      <th className="text-start pb-2 font-medium">{t('vendor.product')}</th>
                      <th className="text-end pb-2 font-medium">{t('buyer.qty')}</th>
                      <th className="text-end pb-2 font-medium">{t('buyer.unitPrice')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {quote.items?.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2">{isAr && item.product?.nameAr ? item.product.nameAr : item.product?.name}</td>
                        <td className="py-2 text-end">{item.quantity}</td>
                        <td className="py-2 text-end">{item.unitPrice ? `$${parseFloat(item.unitPrice).toFixed(2)}` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {quote.status === 'responded' && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleAcceptQuote(quote)}
                    className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition"
                  >
                    {t('buyer.acceptQuote')}
                  </button>
                </div>
              )}

              {quote.validUntil && (
                <p className="text-xs text-gray-400 mt-2">
                  {t('buyer.validUntil')}: {new Date(quote.validUntil).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
          <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
