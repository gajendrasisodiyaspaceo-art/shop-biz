import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, X } from 'lucide-react';
import { getDisputesApi, resolveDisputeApi } from '../../services/adminService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';
import Pagination from '../../components/ui/Pagination';
import toast from 'react-hot-toast';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminDisputesPage() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [disputes, setDisputes] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [resolveModal, setResolveModal] = useState(null);
  const [resolving, setResolving] = useState(false);

  const fetchDisputes = () => {
    setLoading(true);
    getDisputesApi({ status, page, limit: 10 })
      .then(({ data }) => {
        setDisputes(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDisputes();
  }, [status, page]);

  const openResolveModal = (dispute) => {
    setResolveModal({
      disputeId: dispute.id,
      status: 'under_review',
      resolution: '',
    });
  };

  const handleResolve = async () => {
    if (!resolveModal.resolution.trim()) {
      toast.error(t('buyer.fillRequired'));
      return;
    }
    setResolving(true);
    try {
      await resolveDisputeApi(resolveModal.disputeId, {
        status: resolveModal.status,
        resolution: resolveModal.resolution,
      });
      toast.success(t('common.success'));
      setResolveModal(null);
      fetchDisputes();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <AlertTriangle size={20} className="text-amber-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('dispute.title')}</h1>
      </div>

      <FilterPills
        options={STATUS_FILTERS}
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
      />

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : disputes.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="bg-white rounded-[20px] p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs">
                  <th className="text-start pb-3 font-medium">{t('buyer.poNumber')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.company')}</th>
                  <th className="text-start pb-3 font-medium">{t('payment.disputeReason')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.status')}</th>
                  <th className="text-start pb-3 font-medium">{t('admin.joined')}</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {disputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-gray-50">
                    <td className="py-3 text-primary-600 font-medium">{dispute.order?.poNumber || '—'}</td>
                    <td className="py-3">
                      {isAr
                        ? dispute.raisedByUser?.businessProfile?.companyNameAr || dispute.raisedByUser?.businessProfile?.companyName
                        : dispute.raisedByUser?.businessProfile?.companyName}
                    </td>
                    <td className="py-3 max-w-xs truncate">{dispute.reason}</td>
                    <td className="py-3"><StatusBadge status={dispute.status} /></td>
                    <td className="py-3 text-gray-400">{new Date(dispute.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      {(dispute.status === 'open' || dispute.status === 'under_review') && (
                        <button
                          onClick={() => openResolveModal(dispute)}
                          className="px-3 py-1 bg-primary-600 text-white text-xs rounded-lg hover:bg-primary-700"
                        >
                          {t('dispute.resolve')}
                        </button>
                      )}
                    </td>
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

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-heading font-bold">{t('dispute.resolve')}</h2>
              <button onClick={() => setResolveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.status')}</label>
                <select
                  value={resolveModal.status}
                  onChange={(e) => setResolveModal({ ...resolveModal, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="under_review">{t('dispute.underReview')}</option>
                  <option value="resolved">{t('dispute.resolved')}</option>
                  <option value="rejected">{t('dispute.rejected')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('dispute.resolution')}</label>
                <textarea
                  rows={4}
                  value={resolveModal.resolution}
                  onChange={(e) => setResolveModal({ ...resolveModal, resolution: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  placeholder={t('dispute.resolution')}
                />
              </div>

              <button
                onClick={handleResolve}
                disabled={resolving}
                className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
              >
                {resolving ? t('common.loading') : t('admin.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
