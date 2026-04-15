import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOrderApi } from '../../services/buyerService';
import { initiatePaymentApi } from '../../services/paymentService';
import PaymentMethodSelector from '../../components/PaymentMethodSelector';

export default function CheckoutPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('stripe_card');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    getOrderApi(orderId)
      .then(({ data }) => setOrder(data.data))
      .catch(() => navigate('/buyer/orders'))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handlePay = async () => {
    setProcessing(true);
    try {
      const { data } = await initiatePaymentApi({ orderId, paymentMethod });
      if (data.data?.checkoutUrl) {
        window.location.href = data.data.checkoutUrl;
      } else {
        toast.success(t('payment.initiated'));
        navigate('/buyer/orders');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!order) return null;

  const vendorName = order.vendor?.businessProfile
    ? (isAr ? order.vendor.businessProfile.companyNameAr || order.vendor.businessProfile.companyName : order.vendor.businessProfile.companyName)
    : '';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate(`/buyer/orders/${orderId}`)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> {t('buyer.backToOrders')}
      </button>

      <h1 className="text-xl font-heading font-bold">{t('payment.checkout')}</h1>

      {/* Order Summary */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('payment.orderSummary')}</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-400">{t('buyer.poNumber')}</span><span>{order.poNumber}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">{t('buyer.vendor')}</span><span>{vendorName}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">{t('buyer.subtotal')}</span><span>${parseFloat(order.subtotal).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">{t('buyer.tax')}</span><span>${parseFloat(order.taxAmount).toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
            <span>{t('buyer.total')}</span>
            <span className="text-primary-600">${parseFloat(order.totalAmount).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-[20px] p-6">
        <PaymentMethodSelector selected={paymentMethod} onChange={setPaymentMethod} />
      </div>

      {/* Pay Button */}
      <button
        onClick={handlePay}
        disabled={processing}
        className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {processing ? <><Loader2 size={18} className="animate-spin" /> {t('payment.processing')}</> : `${t('payment.payNow')} — $${parseFloat(order.totalAmount).toFixed(2)}`}
      </button>
    </div>
  );
}
