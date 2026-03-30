import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import SearchBar from './ui/SearchBar';
import dayjs from 'dayjs';
import { useState } from 'react';

export default function TopBar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = `${(user?.firstName || '')[0] || ''}${(user?.lastName || '')[0] || ''}`.toUpperCase();

  return (
    <header className="px-6 py-3 flex items-center justify-between gap-4">
      <div className="w-72">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={t('admin.search')}
        />
      </div>
      <div className="flex items-center gap-4">
        <LanguageSwitcher />
        <span className="text-sm text-gray-500 hidden md:block">
          {dayjs().format('ddd, DD MMM YYYY')}
        </span>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition text-gray-500">
          <Bell size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-semibold">
            {initials}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium leading-tight">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title={t('nav.logout')}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
