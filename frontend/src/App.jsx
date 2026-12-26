import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';

import { ToastProvider } from './hooks/useToast';
import { AuthProvider } from './hooks/useAuth';
import { BusinessProvider } from './hooks/useBusinessContext';
import { RoleGuard } from './components/layout/RoleGuard';
import { SellerLayout } from './components/layout/SellerLayout';
import { AdminLayout } from './components/layout/AdminLayout';

import { LandingPage } from './pages/public/LandingPage';
import { UserLoginPage } from './pages/auth/UserLoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { OnboardingPage } from './pages/auth/OnboardingPage';

import { DashboardPage } from './pages/seller/DashboardPage';
import { ProductsPage } from './pages/seller/ProductsPage';
import { InventoryPage } from './pages/seller/InventoryPage';
import { CustomersPage } from './pages/seller/CustomersPage';
import { OrdersPage } from './pages/seller/OrdersPage';
import { ConversationsPage } from './pages/seller/ConversationsPage';
import { InvoicesPage } from './pages/seller/InvoicesPage';
import { AnalyticsPage } from './pages/seller/AnalyticsPage';
import { SettingsPage } from './pages/seller/SettingsPage';
import { SecurityReportPage } from './pages/seller/SecurityReportPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { BusinessesPage } from './pages/admin/BusinessesPage';
import { AiControlPage } from './pages/admin/AiControlPage';
import { WhatsAppMappingsPage } from './pages/admin/WhatsAppMappingsPage';
import { SellerVerificationPage } from './pages/admin/SellerVerificationPage';
import { SecurityReportsAdminPage } from './pages/admin/SecurityReportsAdminPage';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';

const SELLER_ROLES = ['OWNER', 'SALES_STAFF', 'INVENTORY_STAFF', 'DELIVERY_STAFF'];

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <BusinessProvider>
            <BrowserRouter>
              <Routes>
                {/* Public & Auth Portals */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<UserLoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Business Setup Onboarding */}
                <Route
                  path="/onboarding"
                  element={
                    <RoleGuard allowedRoles={SELLER_ROLES}>
                      <OnboardingPage />
                    </RoleGuard>
                  }
                />

                {/* Seller Workspace */}
                <Route
                  path="/app"
                  element={
                    <RoleGuard allowedRoles={SELLER_ROLES} requireOnboarded>
                      <SellerLayout />
                    </RoleGuard>
                  }
                >
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="inventory" element={<InventoryPage />} />
                  <Route path="customers" element={<CustomersPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="conversations" element={<ConversationsPage />} />
                  <Route path="invoices" element={<InvoicesPage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="security-report" element={<SecurityReportPage />} />
                </Route>

                {/* System Admin Portal */}
                <Route
                  path="/admin"
                  element={
                    <RoleGuard allowedRoles={['SYSTEM_ADMIN']}>
                      <AdminLayout />
                    </RoleGuard>
                  }
                >
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="businesses" element={<BusinessesPage />} />
                  <Route path="ai-control" element={<AiControlPage />} />
                  <Route path="whatsapp" element={<WhatsAppMappingsPage />} />
                  <Route path="verifications" element={<SellerVerificationPage />} />
                  <Route path="security-reports" element={<SecurityReportsAdminPage />} />
                  <Route path="audit-logs" element={<AuditLogsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </BusinessProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
