import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import VendorLayout from './layouts/VendorLayout';
import BuyerLayout from './layouts/BuyerLayout';

// Lazy-loaded pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const VerificationPending = lazy(() => import('./pages/auth/VerificationPending'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const VerificationsPage = lazy(() => import('./pages/admin/VerificationsPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const CommissionsPage = lazy(() => import('./pages/admin/CommissionsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const AdminContentPage = lazy(() => import('./pages/admin/AdminContentPage'));
const AdminVendorPerformancePage = lazy(() => import('./pages/admin/AdminVendorPerformancePage'));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/AdminAuditLogsPage'));
const AdminCompliancePage = lazy(() => import('./pages/admin/AdminCompliancePage'));
const AdminDisputesPage = lazy(() => import('./pages/admin/AdminDisputesPage'));
const VendorDashboardPage = lazy(() => import('./pages/vendor/VendorDashboardPage'));
const ProductsPage = lazy(() => import('./pages/vendor/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/vendor/ProductDetailPage'));
const InventoryPage = lazy(() => import('./pages/vendor/InventoryPage'));
const AnalyticsPage = lazy(() => import('./pages/vendor/AnalyticsPage'));
const VendorProfilePage = lazy(() => import('./pages/vendor/VendorProfilePage'));
const VendorOrdersPage = lazy(() => import('./pages/vendor/VendorOrdersPage'));
const VendorOrderDetailPage = lazy(() => import('./pages/vendor/VendorOrderDetailPage'));
const VendorInvoicesPage = lazy(() => import('./pages/vendor/VendorInvoicesPage'));
const VendorTermsPage = lazy(() => import('./pages/vendor/VendorTermsPage'));
const VendorCommissionsPage = lazy(() => import('./pages/vendor/VendorCommissionsPage'));
const VendorQuotesPage = lazy(() => import('./pages/vendor/VendorQuotesPage'));
const BuyerDashboardPage = lazy(() => import('./pages/buyer/BuyerDashboardPage'));
const ProductBrowsePage = lazy(() => import('./pages/buyer/ProductBrowsePage'));
const BuyerProductDetailPage = lazy(() => import('./pages/buyer/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/buyer/CartPage'));
const OrdersPage = lazy(() => import('./pages/buyer/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/buyer/OrderDetailPage'));
const QuotesPage = lazy(() => import('./pages/buyer/QuotesPage'));
const QuoteRequestPage = lazy(() => import('./pages/buyer/QuoteRequestPage'));
const BuyerProfilePage = lazy(() => import('./pages/buyer/BuyerProfilePage'));
const AddressesPage = lazy(() => import('./pages/buyer/AddressesPage'));
const BuyerInvoicesPage = lazy(() => import('./pages/buyer/BuyerInvoicesPage'));
const CheckoutPage = lazy(() => import('./pages/buyer/CheckoutPage'));
const PaymentSuccessPage = lazy(() => import('./pages/buyer/PaymentSuccessPage'));
const PaymentFailurePage = lazy(() => import('./pages/buyer/PaymentFailurePage'));
const BuyerAnalyticsPage = lazy(() => import('./pages/buyer/BuyerAnalyticsPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'vendor') return <Navigate to="/vendor/dashboard" />;
  return <Navigate to="/buyer/dashboard" />;
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Toaster position="top-right" />
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
            <Routes>
              <Route path="/" element={<RootRedirect />} />

              {/* Auth Routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verification-pending" element={<VerificationPending />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin/dashboard" element={<DashboardPage />} />
                  <Route path="/admin/verifications" element={<VerificationsPage />} />
                  <Route path="/admin/users" element={<UsersPage />} />
                  <Route path="/admin/categories" element={<CategoriesPage />} />
                  <Route path="/admin/orders" element={<AdminOrdersPage />} />
                  <Route path="/admin/commissions" element={<CommissionsPage />} />
                  <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                  <Route path="/admin/content" element={<AdminContentPage />} />
                  <Route path="/admin/vendor-performance" element={<AdminVendorPerformancePage />} />
                  <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
                  <Route path="/admin/compliance" element={<AdminCompliancePage />} />
                  <Route path="/admin/disputes" element={<AdminDisputesPage />} />
                  <Route path="/admin/messages" element={<MessagesPage />} />
                </Route>
              </Route>

              {/* Vendor Routes */}
              <Route element={<ProtectedRoute allowedRoles={['vendor']} />}>
                <Route element={<VendorLayout />}>
                  <Route path="/vendor/dashboard" element={<VendorDashboardPage />} />
                  <Route path="/vendor/products" element={<ProductsPage />} />
                  <Route path="/vendor/products/:id" element={<ProductDetailPage />} />
                  <Route path="/vendor/inventory" element={<InventoryPage />} />
                  <Route path="/vendor/analytics" element={<AnalyticsPage />} />
                  <Route path="/vendor/profile" element={<VendorProfilePage />} />
                  <Route path="/vendor/orders" element={<VendorOrdersPage />} />
                  <Route path="/vendor/orders/:id" element={<VendorOrderDetailPage />} />
                  <Route path="/vendor/invoices" element={<VendorInvoicesPage />} />
                  <Route path="/vendor/terms" element={<VendorTermsPage />} />
                  <Route path="/vendor/commissions" element={<VendorCommissionsPage />} />
                  <Route path="/vendor/quotes" element={<VendorQuotesPage />} />
                  <Route path="/vendor/messages" element={<MessagesPage />} />
                </Route>
              </Route>

              {/* Buyer Routes */}
              <Route element={<ProtectedRoute allowedRoles={['buyer']} />}>
                <Route element={<BuyerLayout />}>
                  <Route path="/buyer/dashboard" element={<BuyerDashboardPage />} />
                  <Route path="/buyer/products" element={<ProductBrowsePage />} />
                  <Route path="/buyer/products/:id" element={<BuyerProductDetailPage />} />
                  <Route path="/buyer/cart" element={<CartPage />} />
                  <Route path="/buyer/orders" element={<OrdersPage />} />
                  <Route path="/buyer/orders/:id" element={<OrderDetailPage />} />
                  <Route path="/buyer/quotes" element={<QuotesPage />} />
                  <Route path="/buyer/quote-request" element={<QuoteRequestPage />} />
                  <Route path="/buyer/profile" element={<BuyerProfilePage />} />
                  <Route path="/buyer/addresses" element={<AddressesPage />} />
                  <Route path="/buyer/invoices" element={<BuyerInvoicesPage />} />
                  <Route path="/buyer/checkout/:orderId" element={<CheckoutPage />} />
                  <Route path="/buyer/payment-success" element={<PaymentSuccessPage />} />
                  <Route path="/buyer/payment-failure" element={<PaymentFailurePage />} />
                  <Route path="/buyer/analytics" element={<BuyerAnalyticsPage />} />
                  <Route path="/buyer/messages" element={<MessagesPage />} />
                </Route>
              </Route>

              {/* 404 */}
              <Route path="*" element={<div className="p-10 text-center text-xl">404 - Page Not Found</div>} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
