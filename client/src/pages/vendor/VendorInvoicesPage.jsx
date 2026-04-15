import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { getVendorInvoicesApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
];

export default function VendorInvoicesPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [invoices, setInvoices] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getVendorInvoicesApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setInvoices(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <FileText size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('vendor.invoicesManagement')}</h1>
      </div>

      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : invoices.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('vendor.invoiceNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('auth.buyer')}</th>
                  <th className="text-start pb-3 font-medium">{t('buyer.total')}</th>
                  <th className="text-start pb-3 font-medium">{t('vendor.dueDate')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="py-3 text-primary-600 font-medium">{inv.invoiceNumber}</td>
                    <td className="py-3">{inv.order?.poNumber}</td>
                    <td className="py-3">
                      {isAr
                        ? inv.buyer?.businessProfile?.companyNameAr || inv.buyer?.businessProfile?.companyName
                        : inv.buyer?.businessProfile?.companyName}
                    </td>
                    <td className="py-3 font-medium">${parseFloat(inv.totalAmount).toFixed(2)}</td>
                    <td className="py-3 text-gray-400">{new Date(inv.dueDate).toLocaleDateString()}</td>
                    <td className="py-3"><StatusBadge status={inv.status} /></td>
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
