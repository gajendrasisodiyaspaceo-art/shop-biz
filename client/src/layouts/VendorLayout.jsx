import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { LayoutGrid, Package, Warehouse, BarChart3, Building2 } from 'lucide-react';

const vendorLinks = [
  { to: '/vendor/dashboard', key: 'nav.dashboard', icon: LayoutGrid },
  { to: '/vendor/products', key: 'nav.products', icon: Package },
  { to: '/vendor/inventory', key: 'nav.inventory', icon: Warehouse },
  { to: '/vendor/analytics', key: 'nav.analytics', icon: BarChart3 },
  { to: '/vendor/profile', key: 'nav.profile', icon: Building2 },
];

export default function VendorLayout() {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar links={vendorLinks} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-6 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
