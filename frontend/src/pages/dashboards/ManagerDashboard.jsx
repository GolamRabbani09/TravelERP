import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  CalendarCheck,
  CheckCircle,
  FileCheck2,
  Clock,
  AlertTriangle,
  Users,
  ArrowRight,
  ClipboardList,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const ManagerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchManagerAnalytics();
  }, []);

  const fetchManagerAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/analytics/manager/');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch manager analytics", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveBooking = async (bookingId) => {
    try {
      await api.post(`/api/bookings/bookings/${bookingId}/update_status/`, { status: 'CONFIRMED' });
      fetchManagerAnalytics();
    } catch (err) {
      console.error("Error approving booking", err);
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
  const teamWorkload = data?.team_workload || [];
  const pendingBookings = data?.recent_pending_bookings || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-6 md:p-8 relative overflow-hidden shadow-lg border border-blue-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Operations Hub
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Branch Operations & Team Control
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Monitor daily branch booking throughput, delegate operational tasks, verify team workloads, and resolve pending approvals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/hr/staff"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-white text-sm shadow-md transition-all flex items-center gap-2"
            >
              <ClipboardList className="w-4 h-4" /> Assign New Task
            </Link>
          </div>
        </div>
      </div>

      {/* Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Total Bookings"
          value={kpis.total_bookings}
          subtitle={`${kpis.pending_bookings} awaiting confirmation`}
          icon={CalendarCheck}
          color="blue"
        />
        <StatCard
          title="Active Visa Files"
          value={kpis.active_visas}
          subtitle="Currently in processing pipeline"
          icon={FileCheck2}
          color="amber"
        />
        <StatCard
          title="Open Operational Tasks"
          value={kpis.pending_tasks}
          subtitle={`${kpis.urgent_tasks} marked as urgent`}
          icon={Clock}
          color="purple"
        />
        <StatCard
          title="Urgent Alerts"
          value={kpis.urgent_tasks}
          subtitle="Requires immediate manager review"
          icon={AlertTriangle}
          color="rose"
        />
      </div>

      {/* Grid: Pending Approvals & Team Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Booking Approvals */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Pending Booking Confirmations</h3>
            <Link to="/bookings" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingBookings.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                <CheckCircle className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                No pending bookings requiring approval!
              </div>
            ) : (
              pendingBookings.map((bk) => (
                <div key={bk.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{bk.booking_reference}</span>
                      <Badge status={bk.booking_type} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Client: <span className="font-medium text-slate-700 dark:text-slate-300">{bk.customer__first_name} {bk.customer__last_name}</span> • Net: <strong>${bk.net_amount}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => handleApproveBooking(bk.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                  >
                    Approve Booking
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Team Workload & Task Allocation */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Team Staff & Workload</h3>
            <Link to="/hr/staff" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Assign Staff
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {teamWorkload.map((agent) => (
              <div key={agent.id} className="py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-bold flex items-center justify-center text-xs">
                    {agent.first_name ? agent.first_name[0] : 'A'}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      {agent.first_name} {agent.last_name || agent.username}
                    </p>
                    <p className="text-xs text-slate-400">{agent.branch || 'Branch Staff'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-right">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{agent.assigned_customers_count}</span>
                    <p className="text-[10px] text-slate-400">Leads</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{agent.active_bookings}</span>
                    <p className="text-[10px] text-slate-400">Bookings</p>
                  </div>
                  <div>
                    <span className="font-bold text-amber-600">{agent.pending_tasks_count}</span>
                    <p className="text-[10px] text-slate-400">Tasks</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
