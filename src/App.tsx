import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { NotificationProvider } from './NotificationContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Installer } from './pages/Installer';
import { AdminPortal } from './pages/AdminPortal';
import { EmployeePortal } from './pages/EmployeePortal';
import { ClientPortal } from './pages/ClientPortal';
import { Home } from './pages/Home';
import { AdminDashboard } from './pages/AdminDashboard';
import { Pricing } from './pages/Pricing';
import { Layout } from './components/Layout';

// New Pages
import SuperAdminPortal from './pages/SuperAdminPortal';
import Kilimanjaro from './pages/solutions/Kilimanjaro';
import Obaela from './pages/solutions/Obaela';
import Fiezta from './pages/solutions/Fiezta';
import OgbonAI from './pages/products/OgbonAI';
import SkyHarvest from './pages/products/SkyHarvest';
import AppifyDev from './pages/products/AppifyDev';
import AppifyWeb from './pages/products/AppifyWeb';
import HRMS from './pages/products/HRMS';
import Veyora from './pages/products/Veyora';
import MainFrontend from './pages/website/MainFrontend';
import Settings from './pages/Settings';
import Billing from './pages/Billing';
import Support from './pages/Support';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<MainFrontend />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/installer" element={<Installer />} />
              <Route path="/pricing" element={<Pricing />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/invoices" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'client']}>
                  <Layout>
                    <Billing />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/settings" element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                  <Layout>
                    <Kilimanjaro />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/support" element={
                <ProtectedRoute>
                  <Layout>
                    <Support />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/staff" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'manager']}>
                  <Layout>
                    <HRMS />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/crm" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'manager', 'employee']}>
                  <Layout>
                    <Fiezta />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/store" element={
                <ProtectedRoute>
                  <Layout>
                    <Veyora />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/super-admin" element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <Layout>
                    <SuperAdminPortal />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/social" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'employee']}>
                  <Layout>
                    <OgbonAI />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/solar" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'employee']}>
                  <Layout>
                    <SkyHarvest />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/compliance" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'employee', 'client']}>
                  <Layout>
                    <Obaela />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/dev-manager" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin', 'employee', 'client']}>
                  <Layout>
                    <AppifyDev />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/site-builder" element={
                <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                  <Layout>
                    <AppifyWeb />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <Layout>
                    <AdminDashboard />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/admin/*" element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <Layout>
                    <AdminPortal />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/employee/*" element={
                <ProtectedRoute allowedRoles={['employee', 'admin', 'super_admin']}>
                  <Layout>
                    <EmployeePortal />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/client/*" element={
                <ProtectedRoute allowedRoles={['client', 'super_admin']}>
                  <Layout>
                    <ClientPortal />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
