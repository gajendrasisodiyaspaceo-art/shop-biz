import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { LayoutGrid, ShieldCheck, Users, FolderTree, ClipboardList, DollarSign, BarChart3, FileText, TrendingUp, ScrollText, Shield, AlertTriangle } from 'lucide-react';

const adminLinks = [
  { to: '/admin/dashboard', key: 'nav.dashboard', icon: LayoutGrid },
  { to: '/admin/verifications', key: 'nav.verifications', icon: ShieldCheck },
  { to: '/admin/users', key: 'nav.users', icon: Users },
  { to: '/admin/categories', key: 'nav.categories', icon: FolderTree },
  { to: '/admin/orders', key: 'nav.orders', icon: ClipboardList },
  { to: '/admin/commissions', key: 'nav.commissions', icon: DollarSign },
  { to: '/admin/analytics', key: 'nav.analytics', icon: BarChart3 },
  { to: '/admin/vendor-performance', key: 'nav.vendorPerformance', icon: TrendingUp },
  { to: '/admin/content', key: 'nav.content', icon: FileText },
  { to: '/admin/audit-logs', key: 'nav.auditLogs', icon: ScrollText },
  { to: '/admin/compliance', key: 'nav.compliance', icon: Shield },
  { to: '/admin/disputes', key: 'nav.disputes', icon: AlertTriangle },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar links={adminLinks} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-6 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
