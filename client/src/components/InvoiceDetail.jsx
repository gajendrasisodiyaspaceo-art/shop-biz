import { useTranslation } from 'react-i18next';
import StatusBadge from './ui/StatusBadge';

export default function InvoiceDetail({ invoice }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  if (!invoice) return null;

  const vendorName = isAr
    ? invoice.vendor?.businessProfile?.companyNameAr || invoice.vendor?.businessProfile?.companyName
    : invoice.vendor?.businessProfile?.companyName;

  const buyerName = isAr
    ? invoice.buyer?.businessProfile?.companyNameAr || invoice.buyer?.businessProfile?.companyName
    : invoice.buyer?.businessProfile?.companyName;

  return (
    <div className="bg-white rounded-[20px] p-8 space-y-6 print:shadow-none">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-heading font-bold">{t('invoice.title')}</h2>
          <p className="text-sm text-gray-500 mt-1">{invoice.invoiceNumber}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      <div className="grid grid-cols-2 gap-6 text-sm">
        <div>
          <p className="text-gray-400 text-xs mb-1">{t('invoice.from')}</p>
          <p className="font-medium">{vendorName}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs mb-1">{t('invoice.billTo')}</p>
          <p className="font-medium">{buyerName}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 text-sm">
        <div>
          <p className="text-gray-400 text-xs mb-1">{t('buyer.poNumber')}</p>
          <p className="font-medium">{invoice.order?.poNumber}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs mb-1">{t('invoice.dueDate')}</p>
          <p className="font-medium">{new Date(invoice.dueDate).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">{t('invoice.subtotal')}</span>
          <span>${parseFloat(invoice.subtotal).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t('invoice.tax')}</span>
          <span>${parseFloat(invoice.taxAmount).toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
          <span>{t('invoice.total')}</span>
          <span className="text-primary-600">${parseFloat(invoice.totalAmount).toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={() => window.print()}
        className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition print:hidden"
      >
        {t('invoice.print')}
      </button>
    </div>
  );
}
