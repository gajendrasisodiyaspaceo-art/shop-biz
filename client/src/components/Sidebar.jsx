import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function Sidebar({ links = [] }) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${
        collapsed ? 'w-[72px]' : 'w-[220px]'
      } bg-white min-h-screen flex flex-col py-6 rounded-e-2xl shadow-sm transition-all duration-300 relative`}
    >
      {/* Logo */}
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'px-5'} mb-6`}>
        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-heading font-bold text-sm flex-shrink-0">
          B2B
        </div>
        {!collapsed && (
          <span className="ml-3 font-heading font-bold text-gray-800 text-sm whitespace-nowrap">
            B2B Platform
          </span>
        )}
      </div>

      {/* Nav Links */}
      <nav className={`flex flex-col gap-1 flex-1 ${collapsed ? 'items-center' : 'px-3'}`}>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              title={t(link.key)}
              className={({ isActive }) =>
                `flex items-center ${collapsed ? 'justify-center w-11 h-11' : 'gap-3 px-3 h-11'} rounded-xl transition ${
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                }`
              }
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{t(link.key)}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-50 shadow-sm transition z-10"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
