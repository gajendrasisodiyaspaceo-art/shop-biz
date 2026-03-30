import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition"
    >
      {language === 'en' ? 'العربية' : 'English'}
    </button>
  );
}
