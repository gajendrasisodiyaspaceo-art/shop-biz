import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ShieldCheck, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { getVerificationsApi, updateVerificationApi } from '../../services/adminService';
import SearchBar from '../../components/ui/SearchBar';
import FilterPills from '../../components/ui/FilterPills';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleBadge from '../../components/ui/RoleBadge';
import dayjs from 'dayjs';

export default function VerificationsPage() {
  const { t } = useTranslation();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [rejectionModal, setRejectionModal] = useState({ open: false, id: null });
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchVerifications = (status) => {
    setLoading(true);
    const params = {};
    if (status) params.status = status;
    getVerificationsApi(params)
      .then(({ data }) => {
        setVerifications(data.data);
        if (data.data.length > 0 && !selected) setSelected(data.data[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVerifications(filter || undefined); }, [filter]);

  const handleApprove = async (id) => {
    try {
      await updateVerificationApi(id, { status: 'approved' });
      toast.success('Business approved');
      setSelected(null);
      fetchVerifications(filter || undefined);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleReject = async () => {
    try {
      await updateVerificationApi(rejectionModal.id, { status: 'rejected', rejectionReason });
      toast.success('Business rejected');
      setRejectionModal({ open: false, id: null });
      setRejectionReason('');
      setSelected(null);
      fetchVerifications(filter || undefined);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const filterOptions = [
    { value: '', label: t('admin.all') },
    { value: 'pending', label: t('admin.pending') },
    { value: 'approved', label: t('admin.approved') },
    { value: 'rejected', label: t('admin.rejected') },
  ];

  const filtered = verifications.filter(v =>
    !search || v.companyName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <ShieldCheck size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('admin.businessVerification')}</h1>
        </div>
        <div className="w-64">
          <SearchBar value={search} onChange={setSearch} placeholder={t('admin.searchBusinesses')} />
        </div>
      </div>

      {/* Filter Pills */}
      <FilterPills options={filterOptions} value={filter} onChange={setFilter} />

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : verifications.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-500">{t('common.noData')}</div>
      ) : (
        <div className="flex gap-4">
          {/* Left: Business List */}
          <div className="w-[320px] shrink-0 space-y-2 overflow-y-auto max-h-[calc(100vh-240px)]">
            {filtered.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelected(v)}
                className={`w-full text-start p-4 rounded-[16px] transition ${
                  selected?.id === v.id ? 'bg-white shadow-sm ring-2 ring-primary-200' : 'bg-white hover:shadow-sm'
                }`}
              >
                <p className="text-sm font-semibold truncate">{v.companyName}</p>
                <p className="text-xs text-gray-500 mt-0.5 capitalize">{v.user?.role} &middot; {v.industry}</p>
                <div className="mt-2">
                  <StatusBadge status={v.status || 'pending'} />
                </div>
              </button>
            ))}
          </div>

          {/* Right: Detail Panel */}
          {selected && (
            <div className="flex-1 bg-white rounded-[20px] p-6">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-lg font-heading font-bold">{selected.companyName}</h2>
                <StatusBadge status={selected.status || 'pending'} />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-gray-400">{t('admin.businessType')}</p>
                  <p className="text-sm font-medium capitalize">{selected.user?.role}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('admin.registrationNo')}</p>
                  <p className="text-sm font-medium">{selected.registrationNo || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('auth.industry')}</p>
                  <p className="text-sm font-medium">{selected.industry}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('auth.phone')}</p>
                  <p className="text-sm font-medium">{selected.contactPhone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('auth.email')}</p>
                  <p className="text-sm font-medium">{selected.user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{t('admin.joined')}</p>
                  <p className="text-sm font-medium">{dayjs(selected.createdAt).format('MMM DD, YYYY')}</p>
                </div>
              </div>

              {/* Documents */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-3">{t('admin.submittedDocuments')}</h3>
                <div className="space-y-2">
                  {['Business License', 'Trade Certificate', 'Tax ID Certificate'].map((doc, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-gray-400" />
                        <span className="text-sm">{doc}</span>
                      </div>
                      {i < 2 ? (
                        <CheckCircle2 size={16} className="text-green-500" />
                      ) : (
                        <span className="text-xs text-amber-500 font-medium">{t('status.pending')}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                  {t('admin.requestMoreInfo')}
                </button>
                <button
                  onClick={() => setRejectionModal({ open: true, id: selected.id })}
                  className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition"
                >
                  {t('admin.reject')}
                </button>
                <button
                  onClick={() => handleApprove(selected.id)}
                  className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-semibold hover:bg-green-600 transition"
                >
                  {t('admin.approve')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rejection Modal */}
      {rejectionModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[420px] shadow-xl">
            <h3 className="text-lg font-heading font-bold mb-4">{t('admin.rejectionReason')}</h3>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows="3"
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mb-4"
              placeholder="Provide a reason for rejection..."
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRejectionModal({ open: false, id: null })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium">{t('admin.cancel')}</button>
              <button onClick={handleReject} className="px-4 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold">{t('admin.reject')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
