import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { OwnerDashboard } from '../pages/dashboards/OwnerDashboard';
import { ManagerDashboard } from '../pages/dashboards/ManagerDashboard';
import { EmployeeDashboard } from '../pages/dashboards/EmployeeDashboard';
import { AccountantDashboard } from '../pages/dashboards/AccountantDashboard';
import { CustomerDashboard } from '../pages/dashboards/CustomerDashboard';
import { VisaTracker } from '../pages/visa/VisaTracker';
import { CustomersList } from '../pages/crm/CustomersList';
import { PackagesList } from '../pages/packages/PackagesList';
import { BookingsList } from '../pages/bookings/BookingsList';
import { FlightsList } from '../pages/flights/FlightsList';
import { AccountingLedger } from '../pages/accounting/AccountingLedger';
import { StaffManagement } from '../pages/hr/StaffManagement';
import { SuppliersList } from '../pages/suppliers/SuppliersList';
import { AuditLogViewer } from '../pages/audit/AuditLogViewer';

export const getDashboardUrl = (user) => {
  if (!user) return '/login';
  switch (user.role) {
    case 'OWNER':
      return '/dashboard/owner';
    case 'MANAGER':
      return '/dashboard/manager';
    case 'EMPLOYEE':
      return '/dashboard/agent';
    case 'ACCOUNTANT':
      return '/dashboard/accountant';
    case 'VISA_OFFICER':
      return '/dashboard/visa';
    case 'CUSTOMER':
    default:
      return '/dashboard/customer';
  }
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route protector ensuring only authorized roles access specific dashboard URLs
const RoleProtectedRoute = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Owner/Superadmin has access everywhere, or role must be in allowedRoles
  if (user?.role === 'OWNER' || user?.is_superuser || (allowedRoles && allowedRoles.includes(user?.role))) {
    return children;
  }

  // Otherwise redirect to their own specific dashboard URL
  return <Navigate to={getDashboardUrl(user)} replace />;
};

const RootRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={getDashboardUrl(user)} replace />;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Multi-portal Dedicated Login Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/:portalRole" element={<LoginPage />} />

      {/* Main Protected Application */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* Root Redirect to role-specific dashboard */}
        <Route index element={<RootRedirect />} />

        {/* 🚀 Dedicated Role-Based Dashboard URLs */}
        <Route
          path="dashboard/owner"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER']}>
              <OwnerDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="dashboard/manager"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER', 'MANAGER']}>
              <ManagerDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="dashboard/agent"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER', 'MANAGER', 'EMPLOYEE']}>
              <EmployeeDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="dashboard/accountant"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER', 'ACCOUNTANT']}>
              <AccountantDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="dashboard/visa"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER', 'MANAGER', 'VISA_OFFICER']}>
              <VisaTracker />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="dashboard/customer"
          element={
            <RoleProtectedRoute allowedRoles={['OWNER', 'CUSTOMER']}>
              <CustomerDashboard />
            </RoleProtectedRoute>
          }
        />

        {/* Shared ERP Modules */}
        <Route path="crm/customers" element={<CustomersList />} />
        <Route path="packages" element={<PackagesList />} />
        <Route path="bookings" element={<BookingsList />} />
        <Route path="visa" element={<VisaTracker />} />
        <Route path="flights" element={<FlightsList />} />
        <Route path="accounting" element={<AccountingLedger />} />
        <Route path="hr/staff" element={<StaffManagement />} />
        <Route path="suppliers" element={<SuppliersList />} />
        <Route path="audit-logs" element={<AuditLogViewer />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
