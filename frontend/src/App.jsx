import React, { useEffect } from 'react';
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

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ComboBuilderPage from './pages/ComboBuilderPage';
import NriPackingPage from './pages/NriPackingPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import TrackOrderPage from './pages/TrackOrderPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AccountPage from './pages/AccountPage';
import KitchenConsolePage from './pages/KitchenConsolePage';
import {
  ShippingPolicyPage,
  RefundPolicyPage,
  PrivacyPolicyPage,
  TermsPolicyPage,
} from './pages/PolicyPages';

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
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/shop" element={<ShopPage />} />
                      <Route path="/combos" element={<ComboBuilderPage />} />
                      <Route path="/nri-packing" element={<NriPackingPage />} />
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
