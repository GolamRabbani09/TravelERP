import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

const DEMO_CREDENTIALS = {
  OWNER: { email: 'owner@travelopia.com', password: 'password123', label: '👑 Owner / Super Admin', desc: 'Full Unrestricted Control & Executive Financials' },
  MANAGER: { email: 'manager@travelopia.com', password: 'password123', label: '💼 Operations Manager', desc: 'Branch Ops, Bookings Approval & Staff Tasks' },
  EMPLOYEE: { email: 'agent@travelopia.com', password: 'password123', label: '👨‍💼 Travel Consultant', desc: 'Assigned Leads, Bookings & Commission' },
  ACCOUNTANT: { email: 'accounts@travelopia.com', password: 'password123', label: '💰 Chief Accountant', desc: 'P&L, Dues, Payables & Expense Ledger' },
  VISA_OFFICER: { email: 'visa@travelopia.com', password: 'password123', label: '📋 Visa Specialist', desc: 'Document Verification & Embassy Tracking' },
  CUSTOMER: { email: 'customer@gmail.com', password: 'password123', label: '👤 Customer Portal', desc: 'My Trips, Visas, Invoices & Passport Vault' },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user_info');
      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          // Fetch fresh profile in background
          const res = await api.get('/api/accounts/auth/me/');
          setUser(res.data);
          localStorage.setItem('user_info', JSON.stringify(res.data));
        } catch (err) {
          console.error("Auth init failed", err);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (username, password, isRoleSwitch = false) => {
    try {
      const res = await api.post('/api/accounts/auth/login/', { username, password });
      const { access, refresh, user: userData } = res.data;
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user_info', JSON.stringify(userData));
      if (!isRoleSwitch) {
        if (userData.role === 'OWNER') {
          localStorage.setItem('owner_master_session', 'true');
        } else {
          localStorage.removeItem('owner_master_session');
        }
      }
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.detail || 'Invalid username or password.',
      };
    }
  };

  const fastLoginRole = async (roleKey) => {
    const cred = DEMO_CREDENTIALS[roleKey];
    if (!cred) return;
    // Usernames in seed data are lowercase role names
    const username = roleKey.toLowerCase();
    return await login(username, cred.password, true);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info');
    localStorage.removeItem('owner_master_session');
    setUser(null);
  };

  const isOwnerMaster = localStorage.getItem('owner_master_session') === 'true' || user?.role === 'OWNER';

  const hasRole = (roles) => {
    if (!user) return false;
    if (user.role === 'OWNER' || user.is_superuser) return true;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  const hasPermission = (permissionName) => {
    if (!user) return false;
    if (user.role === 'OWNER' || user.is_superuser) return true;
    if (user.permissions && user.permissions[permissionName]) return true;
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        fastLoginRole,
        logout,
        hasRole,
        hasPermission,
        isOwnerMaster,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
