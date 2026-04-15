import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShoppingCart, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOrderApi, createDisputeApi, confirmReceiptApi, reorderApi, createReviewApi } from '../../services/buyerService';
import OrderTimeline from '../../components/OrderTimeline';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDispute, setShowDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [qualityVerified, setQualityVerified] = useState(true);

  useEffect(() => {
    getOrderApi(id)
      .then(({ data }) => setOrder(data.data))
      .catch(() => navigate('/buyer/orders'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmitDispute = async () => {
    if (!disputeReason.trim()) return;
    try {
      await createDisputeApi(order.id, { reason: disputeReason });
      toast.success(t('payment.disputeCreated'));
      setShowDispute(false);
      setDisputeReason('');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleConfirmReceipt = async () => {
    try {
      await confirmReceiptApi(order.id, { qualityVerified });
      toast.success(t('buyer.receiptConfirmed'));
      setShowReceipt(false);
      setOrder({ ...order, status: 'receipt_confirmed', deliveryConfirmedAt: new Date(), qualityVerified });
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleReorder = async () => {
    try {
      const { data } = await reorderApi(order.id);
      const cartData = data.data;
      // Store cart data in localStorage for cart page
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      const newItems = cartData.cartItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        vendorId: cartData.vendorId,
        product: item.product,
        variant: item.variant,
      }));
      localStorage.setItem('cart', JSON.stringify([...existingCart, ...newItems]));
      toast.success(t('buyer.reorderSuccess'));
      navigate('/buyer/cart');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleSubmitReview = async () => {
    try {
      await createReviewApi(order.id, { rating: reviewRating, comment: reviewComment });
      toast.success(t('buyer.reviewSubmitted'));
      setShowReview(false);
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!order) return null;

  const vendorName = order.vendor?.businessProfile
    ? (isAr ? order.vendor.businessProfile.companyNameAr || order.vendor.businessProfile.companyName : order.vendor.businessProfile.companyName)
    : '';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/buyer/orders')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> {t('buyer.backToOrders')}
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-heading font-bold">{t('buyer.orderDetail')} — {order.poNumber}</h1>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-[20px] p-6">
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vendor Info */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-heading font-bold text-sm mb-3">{t('buyer.vendor')}</h3>
          <p className="text-sm">{vendorName}</p>
        </div>

        {/* Delivery Address */}
        {order.deliveryAddress && (
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-3">{t('buyer.deliveryAddress')}</h3>
            <p className="text-sm font-medium">{order.deliveryAddress.label}</p>
            <p className="text-sm text-gray-500">{order.deliveryAddress.address}</p>
            <p className="text-sm text-gray-500">{order.deliveryAddress.city}, {order.deliveryAddress.country}</p>
          </div>
        )}
      </div>

      {/* Items */}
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
              {order.items?.map((item) => (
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

      {/* Summary */}
      <div className="bg-white rounded-[20px] p-6 max-w-sm ms-auto">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">{t('buyer.subtotal')}</span>
            <span>${parseFloat(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">{t('buyer.tax')}</span>
            <span>${parseFloat(order.taxAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
            <span>{t('buyer.total')}</span>
            <span className="text-primary-600">${parseFloat(order.totalAmount).toFixed(2)}</span>
          </div>
        </div>
        {order.paymentTerms && (
          <p className="text-xs text-gray-400 mt-3">{t('buyer.paymentTerms')}: {order.paymentTerms}</p>
        )}
        {order.notes && (
          <p className="text-xs text-gray-400 mt-1">{t('buyer.notes')}: {order.notes}</p>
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

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 flex-wrap">
        {['pending', 'confirmed'].includes(order.status) && (
          <button onClick={() => navigate(`/buyer/checkout/${order.id}`)} className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition">
            {t('payment.payNow')}
          </button>
        )}
        {order.status === 'delivered' && (
          <button onClick={() => setShowReceipt(true)} className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm hover:bg-green-700 transition">
            {t('buyer.confirmReceipt')}
          </button>
        )}
        {['delivered', 'receipt_confirmed'].includes(order.status) && (
          <button onClick={() => setShowReview(true)} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition">
            {t('buyer.writeReview')}
          </button>
        )}
        {['delivered', 'receipt_confirmed'].includes(order.status) && (
          <button onClick={handleReorder} className="px-4 py-2 border border-primary-200 text-primary-600 rounded-xl text-sm hover:bg-primary-50 transition">
            {t('buyer.reorder')}
          </button>
        )}
        {['delivered', 'shipped'].includes(order.status) && (
          <button onClick={() => setShowDispute(true)} className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm hover:bg-red-50 transition">
            {t('payment.raiseDispute')}
          </button>
        )}
      </div>

      {/* Receipt Confirmation Modal */}
      {showReceipt && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold">{t('buyer.confirmReceipt')}</h3>
              <button onClick={() => setShowReceipt(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={qualityVerified} onChange={(e) => setQualityVerified(e.target.checked)} className="rounded" />
              {t('buyer.qualityVerified')}
            </label>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowReceipt(false)} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition">
                {t('admin.cancel')}
              </button>
              <button onClick={handleConfirmReceipt} className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm hover:bg-green-700 transition">
                {t('buyer.confirmReceipt')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold">{t('buyer.writeReview')}</h3>
              <button onClick={() => setShowReview(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('buyer.rating')}</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setReviewRating(star)} className={`text-2xl ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-300'}`}>
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('buyer.comment')}</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={3}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowReview(false)} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition">
                {t('admin.cancel')}
              </button>
              <button onClick={handleSubmitReview} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition">
                {t('buyer.reviewSubmitted').split(' ')[0]}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDispute && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold">{t('payment.raiseDispute')}</h3>
              <button onClick={() => setShowDispute(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('payment.disputeReason')}</label>
              <textarea
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                rows={4}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                placeholder={t('payment.disputeReason')}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowDispute(false)} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition">
                {t('admin.cancel')}
              </button>
              <button onClick={handleSubmitDispute} disabled={!disputeReason.trim()} className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-700 transition disabled:opacity-50">
                {t('payment.submitDispute')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
