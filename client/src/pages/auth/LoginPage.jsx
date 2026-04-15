import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../utils/validators';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data);
      toast.success(t('common.success'));
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'vendor') navigate('/vendor/dashboard');
      else navigate('/buyer/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Panel - Gradient */}
      <div className="hidden lg:flex lg:w-[43%] auth-gradient flex-col justify-between p-10 text-white relative overflow-hidden">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-heading font-bold text-sm">
              B2B
            </div>
            <span className="font-heading font-bold text-lg">{t('app.brand')}</span>
          </div>
          <h1 className="font-heading text-4xl font-extrabold leading-tight mb-4">
            {t('auth.heroTitle')}
          </h1>
          <p className="text-white/70 text-sm leading-relaxed max-w-sm">
            {t('auth.heroSubtitle')}
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex gap-3">
            {[
              { value: '2,500+', label: t('auth.statVendors') },
              { value: '$48M+', label: t('auth.statTransactions') },
              { value: '15K+', label: t('auth.statBusinesses') },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-4 flex-1">
                <p className="text-xl font-bold font-heading">{stat.value}</p>
                <p className="text-white/60 text-xs mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5">
            <p className="text-sm text-white/80 leading-relaxed italic mb-3">
              &ldquo;{t('auth.testimonial')}&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full" />
              <div>
                <p className="text-sm font-semibold">{t('auth.testimonialAuthor')}</p>
                <p className="text-xs text-white/60">{t('auth.testimonialRole')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex justify-end p-4">
          <LanguageSwitcher />
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-md">
            <h2 className="font-heading text-3xl font-bold mb-2">{t('auth.welcomeBack')}</h2>
            <p className="text-gray-500 text-sm mb-8">{t('auth.loginSubtitle')}</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.emailAddress')}</label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-medium text-gray-700">{t('auth.password')}</label>
                  <button type="button" className="text-xs text-primary-600 hover:underline">
                    {t('auth.forgotPassword')}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 pe-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition text-sm"
              >
                {loading ? t('common.loading') : t('auth.signIn')}
              </button>
            </form>

            <div className="flex gap-3 mt-4">
              <Link
                to="/register"
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition text-center"
              >
                {t('auth.registerAsBuyer')}
              </Link>
              <Link
                to="/register"
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition text-center"
              >
                {t('auth.registerAsVendor')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
