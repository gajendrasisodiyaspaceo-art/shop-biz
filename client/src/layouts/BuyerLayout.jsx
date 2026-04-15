import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { LayoutGrid, Search, ShoppingCart, ClipboardList, FileText, MapPin, Building2, Receipt, MessageSquare, BarChart3 } from 'lucide-react';

const buyerLinks = [
  { to: '/buyer/dashboard', key: 'nav.dashboard', icon: LayoutGrid },
  { to: '/buyer/products', key: 'nav.browseProducts', icon: Search },
  { to: '/buyer/cart', key: 'nav.cart', icon: ShoppingCart },
  { to: '/buyer/orders', key: 'nav.orders', icon: ClipboardList },
  { to: '/buyer/quotes', key: 'nav.quotes', icon: FileText },
  { to: '/buyer/invoices', key: 'nav.invoices', icon: Receipt },
  { to: '/buyer/analytics', key: 'nav.analytics', icon: BarChart3 },
  { to: '/buyer/addresses', key: 'nav.addresses', icon: MapPin },
  { to: '/buyer/messages', key: 'nav.messages', icon: MessageSquare },
  { to: '/buyer/profile', key: 'nav.profile', icon: Building2 },
];

export default function BuyerLayout() {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar links={buyerLinks} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-6 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
