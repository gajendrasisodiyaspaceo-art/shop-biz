import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ScrollText, Plus, Trash2 } from 'lucide-react';
import { getVendorTermsApi, updateVendorTermsApi } from '../../services/vendorService';

const PAYMENT_TERM_OPTIONS = [
  { value: 'immediate', label: 'Immediate' },
  { value: 'net_15', label: 'Net 15' },
  { value: 'net_30', label: 'Net 30' },
  { value: 'net_60', label: 'Net 60' },
  { value: 'net_90', label: 'Net 90' },
];

const EMPTY_DELIVERY_OPTION = { name: '', description: '', estimatedDays: '' };

export default function VendorTermsPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [warrantyTerms, setWarrantyTerms] = useState('');
  const [businessPolicies, setBusinessPolicies] = useState('');

  useEffect(() => {
    getVendorTermsApi()
      .then(({ data }) => {
        const d = data.data;
        setPaymentTerms(d.paymentTerms || []);
        setDeliveryOptions(d.deliveryOptions || []);
        setWarrantyTerms(d.warrantyTerms || '');
        setBusinessPolicies(d.businessPolicies || '');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const togglePaymentTerm = (value) => {
    setPaymentTerms((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const addDeliveryOption = () => {
    setDeliveryOptions((prev) => [...prev, { ...EMPTY_DELIVERY_OPTION }]);
  };

  const removeDeliveryOption = (index) => {
    setDeliveryOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateDeliveryOption = (index, field, value) => {
    setDeliveryOptions((prev) =>
      prev.map((opt, i) => (i === index ? { ...opt, [field]: value } : opt))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateVendorTermsApi({
        paymentTerms,
        deliveryOptions,
        warrantyTerms,
        businessPolicies,
      });
      toast.success(t('common.success'));
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <ScrollText size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('vendor.businessTerms')}</h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50"
        >
          {saving ? t('common.loading') : t('admin.save')}
        </button>
      </div>

      {/* Payment Terms */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.paymentTerms')}</h3>
        <div className="flex flex-wrap gap-3">
          {PAYMENT_TERM_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={paymentTerms.includes(opt.value)}
                onChange={() => togglePaymentTerm(opt.value)}
                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Delivery Options */}
      <div className="bg-white rounded-[20px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-sm">{t('vendor.deliveryOptions')}</h3>
          <button
            onClick={addDeliveryOption}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600 rounded-xl text-sm font-semibold hover:bg-primary-100 transition"
          >
            <Plus size={14} />
            {t('admin.add')}
          </button>
        </div>

        {deliveryOptions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">{t('common.noData')}</p>
        ) : (
          <div className="space-y-4">
            {deliveryOptions.map((opt, index) => (
              <div
                key={index}
                className="border border-gray-100 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">{t('admin.name')}</label>
                      <input
                        value={opt.name}
                        onChange={(e) => updateDeliveryOption(index, 'name', e.target.value)}
                        placeholder="e.g. Standard Shipping"
                        className="w-full px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">{t('vendor.description')}</label>
                      <input
                        value={opt.description}
                        onChange={(e) => updateDeliveryOption(index, 'description', e.target.value)}
                        placeholder="e.g. Regular delivery service"
                        className="w-full px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">{t('vendor.estimatedDays')}</label>
                      <input
                        type="number"
                        min="1"
                        value={opt.estimatedDays}
                        onChange={(e) => updateDeliveryOption(index, 'estimatedDays', e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full px-4 py-2.5 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => removeDeliveryOption(index)}
                    className="mt-5 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Warranty Terms */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.warrantyTerms')}</h3>
        <textarea
          value={warrantyTerms}
          onChange={(e) => setWarrantyTerms(e.target.value)}
          rows={4}
          placeholder={t('vendor.warrantyTermsPlaceholder')}
          className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
        />
      </div>

      {/* Business Policies */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.businessPolicies')}</h3>
        <textarea
          value={businessPolicies}
          onChange={(e) => setBusinessPolicies(e.target.value)}
          rows={4}
          placeholder={t('vendor.businessPoliciesPlaceholder')}
          className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
        />
      </div>
    </div>
  );
}
