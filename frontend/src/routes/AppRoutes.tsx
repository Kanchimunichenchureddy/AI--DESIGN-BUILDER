import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

// Layout Components
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { AppLayout } from '@/components/layouts/AppLayout';

// Auth Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

// App Pages  
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { AppsPage } from '@/pages/dashboard/AppsPage';
import { AppBuilderPage } from '@/pages/builder/AppBuilderPage';
import { ComponentsPage } from '@/pages/dashboard/ComponentsPage';
import { SettingsPage } from '@/pages/dashboard/SettingsPage';
import { ProfilePage } from '@/pages/dashboard/ProfilePage';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  console.log('PublicRoute - isAuthenticated:', isAuthenticated);
  
  if (isAuthenticated) {
    console.log('Already authenticated, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log('Not authenticated, rendering public content');
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={
        <PublicRoute>
          <Navigate to="/login" replace />
        </PublicRoute>
      } />
      
      {/* Auth Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        </PublicRoute>
      } />
      
      <Route path="/register" element={
        <PublicRoute>
          <AuthLayout>
            <RegisterPage />
          </AuthLayout>
        </PublicRoute>
      } />
      
      <Route path="/forgot-password" element={
        <PublicRoute>
          <AuthLayout>
            <ForgotPasswordPage />
          </AuthLayout>
        </PublicRoute>
      } />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout>
            <DashboardPage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/apps" element={
        <ProtectedRoute>
          <AppLayout>
            <AppsPage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/app-builder/:appId?" element={
        <ProtectedRoute>
          <AppBuilderPage />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/components" element={
        <ProtectedRoute>
          <AppLayout>
            <ComponentsPage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/settings" element={
        <ProtectedRoute>
          <AppLayout>
            <SettingsPage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/profile" element={
        <ProtectedRoute>
          <AppLayout>
            <ProfilePage />
          </AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch all - 404 */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="text-center p-8">
            <div className="mb-8">
              <span className="text-8xl">🔍</span>
            </div>
            <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
              Sorry, the page you are looking for doesn't exist or has been moved.
            </p>
            <div className="space-x-4">
              <button
                onClick={() => window.history.back()}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 font-medium"
              >
                ← Go Back
              </button>
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
              >
                🏠 Go to Dashboard
              </button>
            </div>
            <div className="mt-8 text-sm text-gray-500">
              <p>If you think this is an error, please contact support.</p>
            </div>
          </div>
        </div>
      } />
    </Routes>
  );
};