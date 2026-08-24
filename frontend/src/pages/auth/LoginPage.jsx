import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getDashboardUrl } from '../../routes/AppRoutes';
import {
  Plane,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Crown,
  Briefcase,
  UserCheck,
  Calculator,
  FileCheck2,
  CheckCircle2,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

const PORTALS = {
  owner: {
    id: 'owner',
    title: 'Executive Leadership Portal',
    badge: '👑 Owner / Super Admin',
    tagline: 'Complete Financial Control, Staff Oversight & Security Audits',
    icon: Crown,
    colorScheme: {
      glow: 'from-amber-500/20 to-indigo-600/20',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      btn: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black shadow-amber-500/20',
      ring: 'focus:ring-amber-400',
      activeTab: 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10'
    },
    demoUser: 'owner',
    demoEmail: 'owner@travelopia.com',
    roleCode: 'OWNER',
    features: [
      'Executive Financial KPIs & P&L',
      'Staff Hierarchy & Granular Permissions',
      'Live Security Audit Logs'
    ]
  },
  manager: {
    id: 'manager',
    title: 'Operations Command Desk',
    badge: '💼 Operations Manager',
    tagline: 'Branch Throughput, Booking Approvals & Team Allocation',
    icon: Briefcase,
    colorScheme: {
      glow: 'from-indigo-500/20 to-sky-600/20',
      badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      btn: 'bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-indigo-500/20',
      ring: 'focus:ring-indigo-400',
      activeTab: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-md shadow-indigo-500/10'
    },
    demoUser: 'manager',
    demoEmail: 'manager@travelopia.com',
    roleCode: 'MANAGER',
    features: [
      '1-Click Booking Approval Queue',
      'Team Workload & Task Delegation',
      'Supplier & Partner Management'
    ]
  },
  agent: {
    id: 'agent',
    title: 'Travel Consultant Workspace',
    badge: '👨‍💼 Travel Agent / Sales',
    tagline: 'Client Leads, Quick Bookings, Visa Updates & Commission Tracker',
    icon: UserCheck,
    colorScheme: {
      glow: 'from-sky-500/20 to-blue-600/20',
      badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
      btn: 'bg-sky-500 hover:bg-sky-600 text-white font-bold shadow-sky-500/20',
      ring: 'focus:ring-sky-400',
      activeTab: 'bg-sky-500/20 text-sky-300 border-sky-500/50 shadow-md shadow-sky-500/10'
    },
    demoUser: 'agent',
    demoEmail: 'agent@travelopia.com',
    roleCode: 'EMPLOYEE',
    features: [
      'Assigned Customer Leads & CRM',
      'Monthly Sales Target & Commission',
      'Quick Flight & Tour Package Booking'
    ]
  },
  accountant: {
    id: 'accountant',
    title: 'Finance & Accounts Portal',
    badge: '💰 Chief Accountant',
    tagline: 'Cash Inflow/Outflow, Customer Dues, Supplier Bills & General Ledger',
    icon: Calculator,
    colorScheme: {
      glow: 'from-emerald-500/20 to-teal-600/20',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      btn: 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-emerald-500/20',
      ring: 'focus:ring-emerald-400',
      activeTab: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-500/10'
    },
    demoUser: 'accountant',
    demoEmail: 'accounts@travelopia.com',
    roleCode: 'ACCOUNTANT',
    features: [
      'Double-Entry General Ledger',
      'Customer Overdue Dues Tracker',
      'Supplier Payables & Expense Entry'
    ]
  },
  visa: {
    id: 'visa',
    title: 'Visa Operations Division',
    badge: '📋 Visa Specialist',
    tagline: '8-Stage Processing Pipeline, Embassy Appointments & Document Audits',
    icon: FileCheck2,
    colorScheme: {
      glow: 'from-purple-500/20 to-violet-600/20',
      badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      btn: 'bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-purple-500/20',
      ring: 'focus:ring-purple-400',
      activeTab: 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-md shadow-purple-500/10'
    },
    demoUser: 'visa_officer',
    demoEmail: 'visa@travelopia.com',
    roleCode: 'VISA_OFFICER',
    features: [
      '8-Stage Visa Processing Workflow',
      'Document Checklist Verification',
      'Embassy Appointment Scheduler'
    ]
  },
  customer: {
    id: 'customer',
    title: 'Customer Travel Hub',
    badge: '👤 Customer',
    tagline: 'My Trips Countdown, Live Visa Status, Passport Vault & Invoices',
    icon: Plane,
    colorScheme: {
      glow: 'from-rose-500/20 to-amber-600/20',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      btn: 'bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold shadow-rose-500/20',
      ring: 'focus:ring-rose-400',
      activeTab: 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-md shadow-rose-500/10'
    },
    demoUser: 'customer',
    demoEmail: 'customer@gmail.com',
    roleCode: 'CUSTOMER',
    features: [
      'Upcoming Trips & Flight Schedules',
      'Live 8-Step Visa Status Tracker',
      'Digital Passport Vault & PDF Invoices'
    ]
  }
};

export const LoginPage = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { portalRole } = useParams();

  // Selected portal (defaults to 'owner' or URL param)
  const currentKey = (portalRole && PORTALS[portalRole.toLowerCase()]) ? portalRole.toLowerCase() : 'owner';
  const portal = PORTALS[currentKey];

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardUrl(user));
    }
  }, [isAuthenticated, user, navigate]);

  const handleSelectPortal = (key) => {
    navigate(`/login/${key}`);
    setError('');
  };

  const handleFillDemo = (demoVal) => {
    setUsername(demoVal);
    setPassword('password123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    if (result.success) {
      navigate(getDashboardUrl(result.user));
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const PortalIcon = portal.icon;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Animated Dynamic Glows */}
      <div className={`absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br ${portal.colorScheme.glow} rounded-full blur-3xl pointer-events-none transition-all duration-700`}></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-xl relative z-10 text-center mb-6">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-2">
          <div className="bg-gradient-to-tr from-brand-600 to-sky-400 p-2.5 rounded-2xl text-white shadow-lg shadow-brand-500/30">
            <Plane className="w-6 h-6" />
          </div>
          <span className="text-3xl font-black text-white tracking-tight">
            Travel<span className="text-brand-400">ERP</span>
          </span>
        </Link>
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
          Multi-Role Enterprise Travel Management Suite
        </p>
      </div>

      {/* 🧭 Role Dashboard Selector Tabs */}
      <div className="sm:mx-auto sm:w-full sm:max-w-4xl relative z-10 mb-6">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-1.5 rounded-2xl flex flex-wrap items-center justify-center gap-1 shadow-xl">
          {Object.entries(PORTALS).map(([key, p]) => {
            const isSelected = key === currentKey;
            const Icon = p.icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectPortal(key)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? `${p.colorScheme.activeTab} border`
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 🔐 Dedicated Login Card Layout */}
      <div className="sm:mx-auto sm:w-full sm:max-w-4xl relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Role Info & Capabilities (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 p-6 md:p-8 rounded-3xl flex flex-col justify-between shadow-2xl relative overflow-hidden">
          <div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mb-4 ${portal.colorScheme.badge}`}>
              <PortalIcon className="w-3.5 h-3.5" />
              <span>{portal.badge}</span>
            </div>

            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight leading-snug">
              {portal.title}
            </h3>
            
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              {portal.tagline}
            </p>

            <div className="mt-6 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Portal Capabilities:
              </p>
              {portal.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Demo Hint */}
          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-slate-400">Portal Demo Account:</p>
                <p className="text-xs font-mono text-slate-200 mt-0.5">{portal.demoEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => handleFillDemo(portal.demoUser)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-brand-300 hover:text-brand-200 text-[11px] font-medium border border-slate-700 transition-colors cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Dedicated Sign-In Form (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/95 backdrop-blur-xl border border-slate-800 p-6 md:p-8 rounded-3xl shadow-2xl flex flex-col justify-center space-y-6">
          <div>
            <h4 className="text-lg font-bold text-white flex items-center gap-2">
              Sign In to {portal.badge}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Enter your credentials to access your dedicated workspace.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder={`e.g. ${portal.demoUser} or ${portal.demoEmail}`}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 ${portal.colorScheme.ring}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white text-sm focus:outline-none focus:ring-2 ${portal.colorScheme.ring}`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 mt-3 disabled:opacity-50 cursor-pointer ${portal.colorScheme.btn}`}
            >
              {loading ? 'Authenticating...' : `Enter ${portal.badge} Dashboard`} 
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2">
            <p className="text-[11px] text-slate-500">
              Need access for a different role? Select from the portal tabs above.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
