import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { initAnalytics, trackPageView } from './utils/analytics';

import Navbar from './components/Navbar';
import FestivalBanner from './components/FestivalBanner';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import SocialProofToast from './components/SocialProofToast';
import CartDrawer from './components/CartDrawer';
import QuickViewModal from './components/QuickViewModal';
import SecurityGate from './components/SecurityGate';

// Keep HomePage eager for instant LCP; lazy-load all secondary routes for fast 4G/5G loads
import HomePage from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage'));
const ComboBuilderPage = lazy(() => import('./pages/ComboBuilderPage'));
const NriPackingPage = lazy(() => import('./pages/NriPackingPage'));
const PriceListPage = lazy(() => import('./pages/PriceListPage'));
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const KitchenConsolePage = lazy(() => import('./pages/KitchenConsolePage'));
const ShippingPolicyPage = lazy(() => import('./pages/PolicyPages').then((m) => ({ default: m.ShippingPolicyPage })));
const RefundPolicyPage = lazy(() => import('./pages/PolicyPages').then((m) => ({ default: m.RefundPolicyPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/PolicyPages').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPolicyPage = lazy(() => import('./pages/PolicyPages').then((m) => ({ default: m.TermsPolicyPage })));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-cocoa">
      <div className="w-9 h-9 rounded-full border-4 border-cream-deep border-t-chilli animate-spin" />
      <span className="text-xs font-semibold tracking-wider uppercase">Loading Sri Ganesh Kitchen...</span>
    </div>
  );
}

function AnalyticsListener() {
  const location = useLocation();
  useEffect(() => {
    initAnalytics();
  }, []);
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AnalyticsListener />
      <SecurityGate>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <div className="min-h-screen flex flex-col bg-cream text-espresso">
                  <Navbar />
                  <FestivalBanner />
                  <main className="flex-1">
                    <Suspense fallback={<PageLoader />}>
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/shop" element={<ShopPage />} />
                        <Route path="/combos" element={<ComboBuilderPage />} />
                        <Route path="/nri-packing" element={<NriPackingPage />} />
                        <Route path="/price-list" element={<PriceListPage />} />
                        <Route path="/subscribe" element={<SubscriptionPage />} />
                        <Route path="/product/:slug" element={<ProductDetailPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/track" element={<TrackOrderPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/kitchen-portal" element={<KitchenConsolePage />} />
                        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
                        <Route path="/refund-policy" element={<RefundPolicyPage />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                        <Route path="/terms" element={<TermsPolicyPage />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </Suspense>
                  </main>
                  <Footer />
                  <MobileBottomNav />
                  <SocialProofToast />
                  <CartDrawer />
                  <QuickViewModal />
                </div>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </SecurityGate>
    </BrowserRouter>
  );
}
