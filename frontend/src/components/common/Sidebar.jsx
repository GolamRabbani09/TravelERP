import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Compass,
  CalendarCheck,
  FileCheck2,
  PlaneTakeoff,
  Receipt,
  UserCog,
  Truck,
  ShieldAlert,
  ClipboardList,
  Wallet,
  FileText,
  BadgePercent
} from 'lucide-react';

export const Sidebar = ({ isOpen, closeSidebar }) => {
  const { user } = useAuth();
  const role = user?.role || 'CUSTOMER';

  // Navigation Items Matrix based on Role
  const getNavItems = () => {
    switch (role) {
      case 'OWNER':
        return [
          { group: 'Core Executive', items: [
            { to: '/dashboard/owner', label: 'Executive Dashboard', icon: LayoutDashboard },
            { to: '/crm/customers', label: 'CRM & Customer Vault', icon: Users },
            { to: '/packages', label: 'Tour Packages & Inventory', icon: Compass },
            { to: '/bookings', label: 'Unified Bookings & Invoices', icon: CalendarCheck },
            { to: '/visa', label: 'Visa Processing Hub', icon: FileCheck2 },
            { to: '/flights', label: 'Flights & GDS PNR', icon: PlaneTakeoff },
          ]},
          { group: 'Enterprise & Finance', items: [
            { to: '/accounting', label: 'Accounting & P&L Ledger', icon: Receipt },
            { to: '/hr/staff', label: 'Staff & Dynamic Permissions', icon: UserCog },
            { to: '/suppliers', label: 'Suppliers & Vendor DMCs', icon: Truck },
            { to: '/audit-logs', label: 'Security Audit Logs', icon: ShieldAlert },
          ]}
        ];

      case 'MANAGER':
        return [
          { group: 'Operations Control', items: [
            { to: '/dashboard/manager', label: 'Operations Dashboard', icon: LayoutDashboard },
            { to: '/crm/customers', label: 'Customer Directory', icon: Users },
            { to: '/bookings', label: 'Bookings Pipeline', icon: CalendarCheck },
            { to: '/packages', label: 'Tour Packages', icon: Compass },
            { to: '/visa', label: 'Visa Applications', icon: FileCheck2 },
            { to: '/flights', label: 'Flight Schedules', icon: PlaneTakeoff },
          ]},
          { group: 'Team & Operations', items: [
            { to: '/hr/staff', label: 'Team Workload & Tasks', icon: ClipboardList },
            { to: '/suppliers', label: 'Suppliers & Partners', icon: Truck },
          ]}
        ];

      case 'EMPLOYEE':
        return [
          { group: 'Agent Workspace', items: [
            { to: '/dashboard/agent', label: 'Agent Task Dashboard', icon: LayoutDashboard },
            { to: '/crm/customers', label: 'My Assigned Customers', icon: Users },
            { to: '/bookings', label: 'My Bookings', icon: CalendarCheck },
            { to: '/packages', label: 'Browse Packages', icon: Compass },
            { to: '/visa', label: 'Visa Pipeline', icon: FileCheck2 },
            { to: '/flights', label: 'Flight PNRs', icon: PlaneTakeoff },
          ]},
          { group: 'Performance', items: [
            { to: '/hr/staff', label: 'My Tasks & Commissions', icon: BadgePercent },
          ]}
        ];

      case 'ACCOUNTANT':
        return [
          { group: 'Financial Portal', items: [
            { to: '/dashboard/accountant', label: 'Finance Dashboard', icon: LayoutDashboard },
            { to: '/accounting', label: 'Accounting & Ledger', icon: Receipt },
            { to: '/bookings', label: 'Invoices & Due Collection', icon: FileText },
            { to: '/suppliers', label: 'Supplier Payables', icon: Wallet },
            { to: '/hr/staff', label: 'Salary & Commissions', icon: BadgePercent },
          ]}
        ];

      case 'VISA_OFFICER':
        return [
          { group: 'Visa Division', items: [
            { to: '/dashboard/visa', label: 'Visa Ops Dashboard', icon: LayoutDashboard },
            { to: '/visa', label: 'Visa Applications & Checklist', icon: FileCheck2 },
            { to: '/crm/customers', label: 'Passport & Docs Vault', icon: Users },
            { to: '/hr/staff', label: 'My Operational Tasks', icon: ClipboardList },
          ]}
        ];

      case 'CUSTOMER':
      default:
        return [
          { group: 'Client Portal', items: [
            { to: '/dashboard/customer', label: 'My Travel Portal', icon: LayoutDashboard },
            { to: '/bookings', label: 'My Trips & Bookings', icon: CalendarCheck },
            { to: '/visa', label: 'Live Visa Tracker', icon: FileCheck2 },
            { to: '/packages', label: 'Explore Holiday Packages', icon: Compass },
            { to: '/crm/customers', label: 'My Passports & Vault', icon: Users },
          ]}
        ];
    }
  };

  const navSections = getNavItems();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 md:top-16 z-40 h-full md:h-[calc(100vh-4rem)] w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="py-4 px-3 overflow-y-auto space-y-6">
          {navSections.map((section, idx) => (
            <div key={idx}>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                {section.group}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                          isActive
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer info in sidebar */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 text-center">
          TravelERP v2.5 Enterprise
        </div>
      </aside>
    </>
  );
};
