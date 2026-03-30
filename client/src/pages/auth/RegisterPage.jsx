import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import { Upload, Check, ArrowRight, ArrowLeft, Building2, FileText, ShieldCheck } from 'lucide-react';
import { registerApi } from '../../services/authService';
import LanguageSwitcher from '../../components/LanguageSwitcher';

const steps = [
  { key: 'step1', icon: Building2 },
  { key: 'step2', icon: FileText },
  { key: 'step3', icon: ShieldCheck },
];

const inputClass = 'w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500';

function DropZone({ label, desc, files, onDrop }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: 10 * 1024 * 1024,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg', '.jpeg'] },
  });

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">{label}</p>
      <p className="text-xs text-gray-500">{desc}</p>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
          isDragActive ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        <input {...getInputProps()} />
        <Upload size={24} className="mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-xs text-gray-400 mt-1">Max file size: 10MB</p>
      </div>
      {files.length > 0 && (
        <div className="space-y-1">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-green-600">
              <Check size={14} /> {f.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    companyName: '', industry: '', email: '', contactPhone: '',
    businessAddress: '', city: '', country: '', role: 'buyer',
    firstName: '', lastName: '', password: '',
    companyNameAr: '',
  });
  const [files, setFiles] = useState({ license: [], certificates: [] });
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateStep1 = () => {
    const errs = {};
    if (!formData.companyName.trim()) errs.companyName = 'Required';
    if (!formData.industry.trim()) errs.industry = 'Required';
    if (!formData.email.trim()) errs.email = 'Required';
    if (!formData.contactPhone.trim()) errs.contactPhone = 'Required';
    if (!formData.businessAddress.trim()) errs.businessAddress = 'Required';
    if (!formData.firstName.trim()) errs.firstName = 'Required';
    if (!formData.lastName.trim()) errs.lastName = 'Required';
    if (!formData.password || formData.password.length < 8) errs.password = 'Min 8 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 0 && !validateStep1()) return;
    setStep(s => Math.min(s + 1, 2));
  };

  const handleBack = () => setStep(s => Math.max(s - 1, 0));

  const onLicenseDrop = useCallback((accepted) => {
    setFiles(prev => ({ ...prev, license: accepted }));
  }, []);

  const onCertsDrop = useCallback((accepted) => {
    setFiles(prev => ({ ...prev, certificates: accepted }));
  }, []);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await registerApi(formData);
      toast.success('Registration successful!');
      navigate('/verification-pending');
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Panel - Gradient */}
      <div className="hidden lg:flex lg:w-[340px] auth-gradient flex-col p-8 text-white">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-heading font-bold text-sm">
            B2B
          </div>
          <span className="font-heading font-bold text-lg">{t('app.brand')}</span>
        </div>

        <h2 className="font-heading text-2xl font-bold mb-2">{t('auth.registerTitle')}</h2>
        <p className="text-white/60 text-sm mb-10">{t('auth.registerSubtitle')}</p>

        {/* Stepper */}
        <nav className="space-y-2 flex-1">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === step;
            const isDone = i < step;
            return (
              <div
                key={s.key}
                className={`flex items-center gap-3 p-3 rounded-xl transition ${
                  isActive ? 'bg-white/15' : ''
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm ${
                  isDone ? 'bg-green-400 text-white' : isActive ? 'bg-white text-primary-600' : 'bg-white/10 text-white/50'
                }`}>
                  {isDone ? <Check size={16} /> : <Icon size={16} />}
                </div>
                <div>
                  <p className={`text-sm font-medium ${isActive ? 'text-white' : 'text-white/60'}`}>
                    {t(`auth.${s.key}`)}
                  </p>
                  <p className="text-xs text-white/40">{t(`auth.${s.key}Desc`)}</p>
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex justify-end p-4">
          <LanguageSwitcher />
        </div>
        <div className="flex-1 flex items-start justify-center px-6 py-4 overflow-y-auto">
          <div className="w-full max-w-2xl">
            {/* Step Header */}
            <div className="mb-6">
              <h2 className="font-heading text-2xl font-bold">
                {step === 0 ? t('auth.companyInformation') : step === 1 ? t('auth.documentUpload') : t('auth.reviewSubmit')}
              </h2>
              <p className="text-sm text-gray-400 mt-1">{t('auth.stepOf', { current: step + 1, total: 3 })}</p>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                <div className="bg-primary-600 h-1.5 rounded-full transition-all" style={{ width: `${((step + 1) / 3) * 100}%` }} />
              </div>
            </div>

            {/* Step 1: Company Info */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.firstName')}</label>
                    <input value={formData.firstName} onChange={e => updateField('firstName', e.target.value)} className={inputClass} />
                    {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.lastName')}</label>
                    <input value={formData.lastName} onChange={e => updateField('lastName', e.target.value)} className={inputClass} />
                    {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.businessName')}</label>
                    <input value={formData.companyName} onChange={e => updateField('companyName', e.target.value)} placeholder="Your company name" className={inputClass} />
                    {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.industry')}</label>
                    <input value={formData.industry} onChange={e => updateField('industry', e.target.value)} placeholder="Select industry" className={inputClass} />
                    {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.businessEmail')}</label>
                    <input type="email" value={formData.email} onChange={e => updateField('email', e.target.value)} placeholder="you@company.com" className={inputClass} />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.phone')}</label>
                    <input value={formData.contactPhone} onChange={e => updateField('contactPhone', e.target.value)} placeholder="+1 (555) 000-0000" className={inputClass} />
                    {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.password')}</label>
                  <input type="password" value={formData.password} onChange={e => updateField('password', e.target.value)} placeholder="Min 8 characters" className={inputClass} />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.businessAddress')}</label>
                  <input value={formData.businessAddress} onChange={e => updateField('businessAddress', e.target.value)} placeholder="123 Business Center, Suite 101" className={inputClass} />
                  {errors.businessAddress && <p className="text-red-500 text-xs mt-1">{errors.businessAddress}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.city')}</label>
                    <input value={formData.city} onChange={e => updateField('city', e.target.value)} placeholder="City name" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.country')}</label>
                    <input value={formData.country} onChange={e => updateField('country', e.target.value)} placeholder="Select country" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.accountType')}</label>
                  <select value={formData.role} onChange={e => updateField('role', e.target.value)} className={inputClass}>
                    <option value="buyer">{t('auth.buyer')}</option>
                    <option value="vendor">{t('auth.vendor')}</option>
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Document Upload */}
            {step === 1 && (
              <div className="space-y-6">
                <DropZone
                  label={t('auth.businessLicense')}
                  desc={t('auth.businessLicenseDesc')}
                  files={files.license}
                  onDrop={onLicenseDrop}
                />
                <DropZone
                  label={t('auth.certificates')}
                  desc={t('auth.certificatesDesc')}
                  files={files.certificates}
                  onDrop={onCertsDrop}
                />
              </div>
            )}

            {/* Step 3: Review */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="bg-[#F6F7F8] rounded-xl p-5 space-y-3">
                  <h3 className="font-semibold text-sm">{t('auth.companyInformation')}</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-500">{t('auth.businessName')}:</span> <span className="font-medium">{formData.companyName}</span></div>
                    <div><span className="text-gray-500">{t('auth.industry')}:</span> <span className="font-medium">{formData.industry}</span></div>
                    <div><span className="text-gray-500">{t('auth.email')}:</span> <span className="font-medium">{formData.email}</span></div>
                    <div><span className="text-gray-500">{t('auth.phone')}:</span> <span className="font-medium">{formData.contactPhone}</span></div>
                    <div><span className="text-gray-500">{t('auth.accountType')}:</span> <span className="font-medium capitalize">{formData.role}</span></div>
                    <div><span className="text-gray-500">{t('auth.city')}:</span> <span className="font-medium">{formData.city || '—'}</span></div>
                  </div>
                </div>
                <div className="bg-[#F6F7F8] rounded-xl p-5 space-y-2">
                  <h3 className="font-semibold text-sm">{t('auth.documentUpload')}</h3>
                  <p className="text-sm text-gray-500">
                    {files.license.length + files.certificates.length} file(s) uploaded
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pb-6">
              <p className="text-sm text-gray-500">
                {t('auth.hasAccount')}{' '}
                <Link to="/login" className="text-primary-600 font-medium hover:underline">{t('auth.signIn')}</Link>
              </p>
              <div className="flex gap-3">
                {step > 0 && (
                  <button onClick={handleBack} className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                    <ArrowLeft size={16} /> {t('auth.back')}
                  </button>
                )}
                {step < 2 ? (
                  <button onClick={handleNext} className="flex items-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
                    {step === 0 ? t('auth.continueToDocuments') : t('auth.continueToReview')} <ArrowRight size={16} />
                  </button>
                ) : (
                  <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition">
                    {loading ? t('common.loading') : t('auth.submitRegistration')} <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
