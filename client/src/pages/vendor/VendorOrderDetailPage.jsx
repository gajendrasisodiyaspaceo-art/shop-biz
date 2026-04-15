import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { getVendorOrderApi, updateOrderStatusApi, createInvoiceApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';

const STATUS_ACTIONS = {
  pending: [{ status: 'confirmed', key: 'vendor.confirmOrder', color: 'bg-blue-600 hover:bg-blue-700' }, { status: 'cancelled', key: 'vendor.cancelOrder', color: 'bg-red-600 hover:bg-red-700' }],
  confirmed: [{ status: 'processing', key: 'vendor.processOrder', color: 'bg-indigo-600 hover:bg-indigo-700' }, { status: 'cancelled', key: 'vendor.cancelOrder', color: 'bg-red-600 hover:bg-red-700' }],
  processing: [{ status: 'shipped', key: 'vendor.shipOrder', color: 'bg-purple-600 hover:bg-purple-700' }, { status: 'cancelled', key: 'vendor.cancelOrder', color: 'bg-red-600 hover:bg-red-700' }],
  shipped: [{ status: 'delivered', key: 'vendor.deliverOrder', color: 'bg-green-600 hover:bg-green-700' }],
};

export default function VendorOrderDetailPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dueDate, setDueDate] = useState('');
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const [showShippingForm, setShowShippingForm] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [taxRate, setTaxRate] = useState('');

  const fetchOrder = () => {
    setLoading(true);
    getVendorOrderApi(id)
      .then(({ data }) => setOrder(data.data))
      .catch(() => navigate('/vendor/orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrder(); }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    if (newStatus === 'shipped') {
      setShowShippingForm(true);
      return;
    }
    try {
      await updateOrderStatusApi(id, { status: newStatus });
      toast.success(t('vendor.statusUpdated'));
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleShipOrder = async () => {
    try {
      await updateOrderStatusApi(id, { status: 'shipped', trackingNumber, carrier });
      toast.success(t('vendor.statusUpdated'));
      setShowShippingForm(false);
      setTrackingNumber('');
      setCarrier('');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleCreateInvoice = async () => {
    if (!dueDate) {
      toast.error(t('buyer.fillRequired'));
      return;
    }
    setCreatingInvoice(true);
    try {
      await createInvoiceApi(id, { dueDate, taxRate: taxRate ? parseFloat(taxRate) : undefined });
      toast.success(t('vendor.invoiceCreated'));
      setShowInvoiceForm(false);
      setDueDate('');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setCreatingInvoice(false);
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!order) return <div className="text-center py-10">{t('common.noData')}</div>;

  const actions = STATUS_ACTIONS[order.status] || [];
  const buyerName = isAr
    ? order.buyer?.businessProfile?.companyNameAr || order.buyer?.businessProfile?.companyName
    : order.buyer?.businessProfile?.companyName;
  const invoice = order.invoice;

  return (
    <div className="space-y-6 max-w-3xl">
      <Link to="/vendor/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> {t('buyer.backToOrders')}
      </Link>

      {/* Order Header */}
      <div className="bg-white rounded-[20px] p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-heading font-bold">{order.poNumber}</h1>
            <p className="text-sm text-gray-500 mt-1">{buyerName}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs">{t('buyer.subtotal')}</p>
            <p className="font-medium">${parseFloat(order.subtotal).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs">{t('buyer.tax')}</p>
            <p className="font-medium">${parseFloat(order.taxAmount).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs">{t('buyer.total')}</p>
            <p className="font-bold text-primary-600">${parseFloat(order.totalAmount).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs">{t('admin.joined')}</p>
            <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {actions.length > 0 && (
          <div className="flex gap-2 pt-2">
            {actions.map((action) => (
              <button
                key={action.status}
                onClick={() => handleStatusUpdate(action.status)}
                className={`px-4 py-2 text-white rounded-xl text-sm font-semibold transition ${action.color}`}
              >
                {t(action.key)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Order Items */}
      {order.items && order.items.length > 0 && (
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.orderItems')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('vendor.product')}</th>
                  <th className="text-start pb-3 font-medium">{t('vendor.sku')}</th>
                  <th className="text-end pb-3 font-medium">{t('buyer.qty')}</th>
                  <th className="text-end pb-3 font-medium">{t('buyer.unitPrice')}</th>
                  <th className="text-end pb-3 font-medium">{t('buyer.total')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {item.product?.images?.[0] ? (
                            <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingCart size={14} /></div>
                          )}
                        </div>
                        <span>{isAr && item.product?.nameAr ? item.product.nameAr : item.product?.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-gray-400">{item.variant?.sku || '—'}</td>
                    <td className="py-3 text-end">{item.quantity}</td>
                    <td className="py-3 text-end">${parseFloat(item.unitPrice).toFixed(2)}</td>
                    <td className="py-3 text-end font-medium">${parseFloat(item.totalPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delivery Address */}
      {order.deliveryAddress && (
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-3">{t('buyer.deliveryAddress')}</h3>
          <p className="text-sm font-medium">{order.deliveryAddress.label}</p>
          <p className="text-sm text-gray-500">{order.deliveryAddress.address}</p>
          <p className="text-sm text-gray-500">{order.deliveryAddress.city}, {order.deliveryAddress.country}</p>
        </div>
      )}

      {/* Invoice Section */}
      <div className="bg-white rounded-[20px] p-6 space-y-4">
        <h3 className="font-heading font-bold text-sm">{t('invoice.title')}</h3>

        {invoice ? (
          /* Invoice exists — show details */
          <div className="border border-gray-100 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <FileText size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-bold">{invoice.invoiceNumber}</p>
                  <p className="text-xs text-gray-400">{t('invoice.dueDate')}: {new Date(invoice.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
              <StatusBadge status={invoice.status} />
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm pt-2 border-t border-gray-100">
              <div>
                <p className="text-gray-400 text-xs">{t('invoice.subtotal')}</p>
                <p className="font-medium">${parseFloat(invoice.subtotal).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">{t('invoice.tax')}</p>
                <p className="font-medium">${parseFloat(invoice.taxAmount).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">{t('invoice.total')}</p>
                <p className="font-bold text-primary-600">${parseFloat(invoice.totalAmount).toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          /* No invoice yet — show generate form */
          <>
            {!showInvoiceForm ? (
              <div className="flex items-center justify-between py-2">
                <p className="text-sm text-gray-400">{t('common.noData')}</p>
                <button
                  onClick={() => setShowInvoiceForm(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
                >
                  {t('vendor.generateInvoice')}
                </button>
              </div>
            ) : (
              <div className="space-y-3 border border-primary-100 rounded-xl p-4 bg-primary-50/30">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('vendor.dueDate')}</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.tax')} Rate (%)</label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    min="0" max="100" step="0.01"
                    placeholder="e.g. 15"
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowInvoiceForm(false); setDueDate(''); }}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
                  >
                    {t('admin.cancel')}
                  </button>
                  <button
                    onClick={handleCreateInvoice}
                    disabled={creatingInvoice || !dueDate}
                    className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50"
                  >
                    {creatingInvoice ? t('common.loading') : t('vendor.generateInvoice')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Tracking Info */}
      {order.trackingNumber && (
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-3">{t('buyer.trackingInfo')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-400 block">{t('vendor.trackingNumber')}</span>
              <span className="font-medium">{order.trackingNumber}</span>
            </div>
            {order.carrier && (
              <div>
                <span className="text-gray-400 block">{t('vendor.carrier')}</span>
                <span className="font-medium">{order.carrier}</span>
              </div>
            )}
            {order.shippedDate && (
              <div>
                <span className="text-gray-400 block">{t('vendor.shippedDate')}</span>
                <span className="font-medium">{new Date(order.shippedDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shipping Form Modal */}
      {showShippingForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md space-y-4">
            <h3 className="font-heading font-bold">{t('vendor.shipOrder')}</h3>
            <div>
              <label className="block text-sm font-medium mb-1">{t('vendor.trackingNumber')}</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g. 1Z999AA10123456784"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('vendor.carrier')}</label>
              <input
                type="text"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g. DHL, FedEx, Aramex"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowShippingForm(false)} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition">
                {t('admin.cancel')}
              </button>
              <button onClick={handleShipOrder} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm hover:bg-purple-700 transition">
                {t('vendor.shipOrder')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Buyer */}
      <div className="bg-white rounded-[20px] p-6">
        <Link
          to={`/vendor/messages`}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          {t('vendor.messageBuyer')}
        </Link>
      </div>
    </div>
  );
}
