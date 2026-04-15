import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOrdersApi, createOrderApi, createAddressApi } from '../../services/buyerService';
import { getAddressesApi } from '../../services/buyerService';
import AddressForm from '../../components/AddressForm';
import { getCartByVendor, clearCartByVendor, getCart } from '../../utils/cart';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function OrdersPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const checkoutVendorId = searchParams.get('checkout');
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  // Checkout state
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);

  const checkoutItems = useMemo(() => {
    if (!checkoutVendorId) return [];
    const groups = getCartByVendor();
    return groups.find((g) => g.vendorId === checkoutVendorId)?.items || [];
  }, [checkoutVendorId]);

  useEffect(() => {
    if (checkoutVendorId && checkoutItems.length > 0) {
      setCheckoutMode(true);
      getAddressesApi().then(({ data }) => {
        setAddresses(data.data);
        const def = data.data.find((a) => a.isDefault);
        if (def) setSelectedAddress(def.id);
      }).catch(console.error);
    }
  }, [checkoutVendorId]);

  const fetchOrders = () => {
    setLoading(true);
    getOrdersApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setOrders(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (!checkoutMode) fetchOrders(); }, [status, page, checkoutMode]);

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error(t('buyer.selectAddress')); return; }
    setSubmitting(true);
    try {
      const { data } = await createOrderApi({
        vendorId: checkoutVendorId,
        deliveryAddressId: selectedAddress,
        paymentTerms,
        notes,
        items: checkoutItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          unitPrice: i.price,
        })),
      });
      clearCartByVendor(checkoutVendorId);
      toast.success(t('buyer.orderPlaced'));
      setCheckoutMode(false);
      const orderId = data.data?.id;
      navigate(orderId ? `/buyer/orders/${orderId}` : '/buyer/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAddress = async (formData) => {
    try {
      const { data } = await createAddressApi(formData);
      const newAddr = data.data;
      setAddresses((prev) => [...prev, newAddr]);
      setSelectedAddress(newAddr.id);
      setShowAddAddress(false);
      toast.success(t('buyer.addressCreated'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  if (checkoutMode) {
    const subtotal = checkoutItems.reduce((s, i) => s + i.price * i.quantity, 0);
    return (
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-xl font-heading font-bold">{t('buyer.placeOrder')}</h1>
        <div className="bg-white rounded-[20px] p-6 space-y-4">
          <h3 className="font-heading font-bold text-sm">{t('buyer.orderItems')}</h3>
          {checkoutItems.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex justify-between text-sm py-2 border-b border-gray-100">
              <span>{item.name} x {item.quantity}</span>
              <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2">
            <span>{t('buyer.subtotal')}</span>
            <span className="text-primary-600">${subtotal.toFixed(2)}</span>
          </div>
        </div>
        <div className="bg-white rounded-[20px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-sm">{t('buyer.deliveryAddress')}</h3>
            <button
              type="button"
              onClick={() => setShowAddAddress(true)}
              className="text-xs text-primary-600 font-medium hover:underline"
            >
              + {t('buyer.addAddress')}
            </button>
          </div>
          {addresses.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-400 mb-3">{t('buyer.noAddresses')}</p>
              <button
                type="button"
                onClick={() => setShowAddAddress(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition"
              >
                + {t('buyer.addAddress')}
              </button>
            </div>
          ) : (
            <select
              value={selectedAddress}
              onChange={(e) => setSelectedAddress(e.target.value)}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">{t('buyer.selectAddress')}</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} — {a.address}, {a.city}, {a.country}
                </option>
              ))}
            </select>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.paymentTerms')}</label>
            <input
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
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
          <button onClick={() => navigate('/buyer/cart')} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
            {t('auth.back')}
          </button>
          <button
            onClick={handlePlaceOrder}
            disabled={submitting}
            className="flex-1 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50"
          >
            {submitting ? t('common.loading') : t('buyer.placeOrder')}
          </button>
        </div>

        {showAddAddress && (
          <AddressForm
            onSubmit={handleAddAddress}
            onClose={() => setShowAddAddress(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ClipboardList size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.orders')}</h1>
      </div>

      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.vendor')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.total')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/buyer/orders/${order.id}`)}>
                    <td className="py-3 text-primary-600 font-medium">{order.poNumber}</td>
                    <td className="py-3">
                      {isAr
                        ? order.vendor?.businessProfile?.companyNameAr || order.vendor?.businessProfile?.companyName
                        : order.vendor?.businessProfile?.companyName}
                    </td>
                    <td className="py-3 font-medium">${parseFloat(order.totalAmount).toFixed(2)}</td>
                    <td className="py-3"><StatusBadge status={order.status} /></td>
                    <td className="py-3 text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
