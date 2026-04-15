import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle } from 'lucide-react';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
      <CheckCircle size={64} className="text-green-500" />
      <h1 className="text-2xl font-heading font-bold">{t('payment.successTitle')}</h1>
      <p className="text-gray-500 max-w-md">{t('payment.successDesc')}</p>
      <div className="flex gap-3 mt-4">
        <button onClick={() => navigate('/buyer/orders')} className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition">
          {t('payment.viewOrders')}
        </button>
        <button onClick={() => navigate('/buyer/products')} className="px-6 py-2.5 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition">
          {t('payment.continueShopping')}
        </button>
      </div>
    </div>
  );
}
