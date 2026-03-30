import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import LanguageSwitcher from '../../components/LanguageSwitcher';

export default function VerificationPending() {
  const { t } = useTranslation();

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Panel - Gradient */}
      <div className="hidden lg:flex lg:w-[43%] auth-gradient flex-col items-center justify-center p-10 text-white">
        <div className="w-20 h-20 bg-white/15 rounded-3xl flex items-center justify-center mb-6">
          <ShieldCheck size={40} />
        </div>
        <h2 className="font-heading text-3xl font-bold text-center mb-3">{t('auth.verificationTitle')}</h2>
        <p className="text-white/70 text-center text-sm max-w-sm">
          {t('auth.verificationSubtitle')}
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex justify-end p-4">
          <LanguageSwitcher />
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={32} className="text-primary-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold mb-3">{t('auth.verificationTitle')}</h2>
            <p className="text-gray-500 text-sm mb-8">{t('auth.verificationPending')}</p>
            <Link
              to="/login"
              className="inline-flex px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold text-sm hover:bg-primary-700 transition"
            >
              {t('auth.backToLogin')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
