import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  Luggage,
  FileCheck2,
  Receipt,
  CreditCard,
  Plane,
  Download,
  Calendar,
  Compass,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';

const VISA_STAGES = [
  { key: 'DOCUMENTS_PENDING', label: 'Docs Pending' },
  { key: 'DOCUMENTS_VERIFIED', label: 'Docs Verified' },
  { key: 'APPOINTMENT_SCHEDULED', label: 'Appointment' },
  { key: 'SUBMITTED_TO_EMBASSY', label: 'At Embassy' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'APPROVED', label: 'Approved 🎉' },
];

export const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerAnalytics();
  }, []);

  const fetchCustomerAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/analytics/customer/');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch customer analytics", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const bookings = data?.my_bookings || [];
  const visas = data?.my_visas || [];
  const passports = data?.my_passports || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-900 via-slate-900 to-sky-950 text-white p-6 md:p-8 relative overflow-hidden shadow-lg border border-teal-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Client Travel Hub
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome, {data?.customer_name || 'Traveler'}!
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Access your active flight schedules, download official travel invoices, verify passport documents, and monitor live visa embassy submissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/packages"
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 font-semibold text-white text-sm shadow-md transition-all flex items-center gap-2"
            >
              <Compass className="w-4 h-4" /> Browse Packages
            </Link>
          </div>
        </div>
      </div>

      {/* Customer KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Trips"
          value={kpis.active_trips}
          subtitle="Confirmed upcoming tours"
          icon={Luggage}
          color="blue"
        />
        <StatCard
          title="Visas In Progress"
          value={kpis.visas_in_progress}
          subtitle="Live embassy status"
          icon={FileCheck2}
          color="purple"
        />
        <StatCard
          title="Total Paid"
          value={`$${kpis.total_spent?.toLocaleString()}`}
          subtitle="Lifetime travel expenditure"
          icon={Receipt}
          color="green"
        />
        <StatCard
          title="Pending Due Balance"
          value={`$${kpis.total_due?.toLocaleString()}`}
          subtitle="Payable before travel date"
          icon={CreditCard}
          color="amber"
        />
      </div>

      {/* Live Visa Tracking Stepper (If customer has visas) */}
      {visas.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Live Visa Tracking Timeline</h3>
              <p className="text-xs text-slate-500">Real-time status of your embassy documentation</p>
            </div>
            <Badge status={visas[0].status} />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-slate-900 dark:text-white">
                {visas[0].destination_country} — {visas[0].visa_type?.replace(/_/g, ' ')}
              </span>
              <span className="font-mono text-xs text-slate-500">{visas[0].application_id}</span>
            </div>
          </div>

          {/* Stepper Steps */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            {VISA_STAGES.map((stage, idx) => {
              const currentStatus = visas[0].status;
              const isPassed = currentStatus === stage.key || currentStatus === 'APPROVED' || currentStatus === 'DELIVERED';
              return (
                <div key={stage.key} className="text-center">
                  <div
                    className={`h-2 rounded-full mb-2 ${
                      isPassed ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                  <span className={`text-[11px] font-semibold ${isPassed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two columns: My Trips & My Passport Vault */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Bookings (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">My Trips & Bookings</h3>
            <Link to="/bookings" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {bookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No active bookings found.</p>
            ) : (
              bookings.map((bk) => (
                <div key={bk.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{bk.destination || bk.booking_type}</span>
                      <Badge status={bk.booking_status} />
                      <Badge status={bk.payment_status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" /> Travel: {bk.travel_date || 'TBD'} • Ref: {bk.booking_reference}
                    </p>
                  </div>

                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">${bk.net_amount}</span>
                    <span className="text-xs text-slate-400">Paid: ${bk.paid_amount} | Due: ${bk.due_amount}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Passport Vault */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">My Passport Vault</h3>
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
          </div>

          <div className="space-y-3">
            {passports.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No passports saved.</p>
            ) : (
              passports.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                  <p className="text-xs text-slate-400 font-semibold">PASSPORT NUMBER</p>
                  <p className="text-lg font-mono font-bold text-slate-900 dark:text-white mt-0.5">{p.passport_number}</p>
                  <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500">
                    <span>Nationality: <strong>{p.nationality}</strong></span>
                    <span>Expires: <strong>{p.expiry_date}</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
