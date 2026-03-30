import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Building2, Pencil } from 'lucide-react';
import { getVendorProfileApi, updateVendorProfileApi } from '../../services/vendorService';
import StatusBadge from '../../components/ui/StatusBadge';

export default function VendorProfilePage() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    getVendorProfileApi()
      .then(({ data }) => {
        setProfile(data.data);
        setForm({
          companyName: data.data.companyName || '',
          companyNameAr: data.data.companyNameAr || '',
          industry: data.data.industry || '',
          businessAddress: data.data.businessAddress || '',
          contactPhone: data.data.contactPhone || '',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    try {
      const { data } = await updateVendorProfileApi(form);
      setProfile(data.data);
      setEditing(false);
      toast.success(t('vendor.profileUpdated'));
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!profile) return <div className="text-center py-10">{t('common.noData')}</div>;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Building2 size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('vendor.businessProfile')}</h1>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
          >
            <Pencil size={14} /> {t('vendor.editProfile')}
          </button>
        )}
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-[20px] p-6">
        {editing ? (
          <div className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.companyName')}</label>
              <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.companyNameAr')}</label>
              <input dir="rtl" value={form.companyNameAr} onChange={(e) => setForm({ ...form, companyNameAr: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.industry')}</label>
              <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.businessAddress')}</label>
              <input value={form.businessAddress} onChange={(e) => setForm({ ...form, businessAddress: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.contactPhone')}</label>
              <input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setEditing(false)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Company Info */}
            <div>
              <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.companyInfo')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">{t('auth.companyName')}</p>
                  <p className="text-sm font-medium">{profile.companyName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">{t('auth.companyNameAr')}</p>
                  <p className="text-sm font-medium" dir="rtl">{profile.companyNameAr || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">{t('auth.industry')}</p>
                  <p className="text-sm">{profile.industry}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">{t('auth.businessAddress')}</p>
                  <p className="text-sm">{profile.businessAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">{t('auth.contactPhone')}</p>
                  <p className="text-sm">{profile.contactPhone}</p>
                </div>
              </div>
            </div>

            {/* Verification Status */}
            <div>
              <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.verificationStatus')}</h3>
              <StatusBadge status={profile.verificationStatus} />
              {profile.rejectionReason && (
                <p className="text-sm text-red-500 mt-2">{profile.rejectionReason}</p>
              )}
            </div>

            {/* Documents */}
            {(profile.businessLicenseUrl || profile.certificatesUrls?.length > 0) && (
              <div>
                <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.documents')}</h3>
                <div className="flex flex-wrap gap-3">
                  {profile.businessLicenseUrl && (
                    <a href={profile.businessLicenseUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-gray-100 rounded-xl text-sm text-primary-600 hover:bg-gray-200 transition">
                      {t('auth.businessLicense')}
                    </a>
                  )}
                  {profile.certificatesUrls?.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-gray-100 rounded-xl text-sm text-primary-600 hover:bg-gray-200 transition">
                      {t('auth.certificates')} {i + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Account Info */}
            {profile.user && (
              <div>
                <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.accountInfo')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">{t('admin.name')}</p>
                    <p className="text-sm">{profile.user.firstName} {profile.user.lastName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">{t('admin.email')}</p>
                    <p className="text-sm">{profile.user.email}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
