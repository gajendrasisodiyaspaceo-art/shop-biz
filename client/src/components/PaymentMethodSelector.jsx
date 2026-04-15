import { useTranslation } from 'react-i18next';
import { CreditCard, Building2, Wallet } from 'lucide-react';

const methods = [
  { id: 'stripe_card', icon: CreditCard, titleKey: 'payment.stripeCard', descKey: 'payment.stripeCardDesc' },
  { id: 'stripe_bank_transfer', icon: Building2, titleKey: 'payment.bankTransfer', descKey: 'payment.bankTransferDesc' },
  { id: 'tamara_installments', icon: Wallet, titleKey: 'payment.tamara', descKey: 'payment.tamaraDesc' },
];

export default function PaymentMethodSelector({ selected, onChange }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <h3 className="font-heading font-bold text-sm">{t('payment.selectMethod')}</h3>
      <div className="grid gap-3">
        {methods.map((method) => {
          const Icon = method.icon;
          const isSelected = selected === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onChange(method.id)}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 transition text-start ${
                isSelected ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-primary-100' : 'bg-gray-100'}`}>
                <Icon size={20} className={isSelected ? 'text-primary-600' : 'text-gray-500'} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{t(method.titleKey)}</p>
                <p className="text-xs text-gray-400">{t(method.descKey)}</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary-500' : 'border-gray-300'}`}>
                {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
