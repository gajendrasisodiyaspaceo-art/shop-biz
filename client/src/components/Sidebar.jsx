import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, ShieldCheck, Users, Grid2X2 } from 'lucide-react';

const adminLinks = [
  { to: '/admin/dashboard', key: 'nav.dashboard', icon: LayoutGrid },
  { to: '/admin/verifications', key: 'nav.verifications', icon: ShieldCheck },
  { to: '/admin/users', key: 'nav.users', icon: Users },
  { to: '/admin/categories', key: 'nav.categories', icon: Grid2X2 },
];

export default function Sidebar({ links = adminLinks }) {
  const { t } = useTranslation();

  return (
    <aside className="w-[72px] bg-white min-h-screen flex flex-col items-center py-6 gap-2 rounded-e-2xl shadow-sm">
      <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-heading font-bold text-sm mb-6">
        B2B
      </div>
      <nav className="flex flex-col items-center gap-1 flex-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              title={t(link.key)}
              className={({ isActive }) =>
                `w-11 h-11 flex items-center justify-center rounded-xl transition ${
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                }`
              }
            >
              <Icon size={22} />
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
