import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { OwnerDashboard } from './OwnerDashboard';
import { ManagerDashboard } from './ManagerDashboard';
import { EmployeeDashboard } from './EmployeeDashboard';
import { AccountantDashboard } from './AccountantDashboard';
import { CustomerDashboard } from './CustomerDashboard';

export const DashboardDispatcher = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'OWNER':
      return <OwnerDashboard />;
    case 'MANAGER':
      return <ManagerDashboard />;
    case 'EMPLOYEE':
      return <EmployeeDashboard />;
    case 'ACCOUNTANT':
      return <AccountantDashboard />;
    case 'VISA_OFFICER':
      return <ManagerDashboard />;
    case 'CUSTOMER':
    default:
      return <CustomerDashboard />;
  }
};
