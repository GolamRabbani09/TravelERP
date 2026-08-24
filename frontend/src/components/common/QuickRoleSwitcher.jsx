import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getDashboardUrl } from '../../routes/AppRoutes';
import { Crown } from 'lucide-react';

export const QuickRoleSwitcher = () => {
  const { user, fastLoginRole, isOwnerMaster } = useAuth();
  const navigate = useNavigate();

  // ONLY Owner can see and use this switcher
  if (!isOwnerMaster) {
    return null;
  }

  const roleList = [
    { key: 'OWNER', name: '👑 Owner (Admin)', roleMatch: 'OWNER' },
    { key: 'MANAGER', name: '💼 Ops Manager', roleMatch: 'MANAGER' },
    { key: 'EMPLOYEE', name: '👨‍💼 Travel Agent', roleMatch: 'EMPLOYEE' },
    { key: 'ACCOUNTANT', name: '💰 Accountant', roleMatch: 'ACCOUNTANT' },
    { key: 'VISA_OFFICER', name: '📋 Visa Officer', roleMatch: 'VISA_OFFICER' },
    { key: 'CUSTOMER', name: '👤 Customer Portal', roleMatch: 'CUSTOMER' },
  ];

  const handleRoleSwitch = async (roleKey) => {
    const res = await fastLoginRole(roleKey);
    if (res?.success && res?.user) {
      navigate(getDashboardUrl(res.user));
    }
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-indigo-900/50 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 shadow-inner">
      <div className="flex items-center gap-2 font-medium">
        <Crown className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-amber-300 font-semibold">Owner Perspective View:</span>
        <span className="bg-indigo-600/60 px-2 py-0.5 rounded font-bold text-white border border-indigo-500/40">
          Viewing As: {user?.role_display || user?.role}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-slate-400 mr-1 hidden sm:inline">Switch View:</span>
        {roleList.map((r) => {
          const isActive = user?.role === r.roleMatch;
          return (
            <button
              key={r.key}
              onClick={() => handleRoleSwitch(r.key)}
              className={`px-2.5 py-1 rounded-lg transition-all duration-150 font-medium text-xs flex items-center gap-1 cursor-pointer ${
                isActive
                  ? 'bg-brand-500 text-white font-bold shadow-sm shadow-brand-500/50 ring-2 ring-brand-300'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/50'
              }`}
            >
              {r.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
