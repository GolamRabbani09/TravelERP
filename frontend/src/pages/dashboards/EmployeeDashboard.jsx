import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  Users,
  DollarSign,
  BadgePercent,
  FileCheck2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Target,
  PlusCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const EmployeeDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgentAnalytics();
  }, []);

  const fetchAgentAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/analytics/employee/');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch agent analytics", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTaskStatus = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    try {
      await api.post(`/api/hr/tasks/${taskId}/update_status/`, { status: nextStatus });
      fetchAgentAnalytics();
    } catch (err) {
      console.error("Error updating task status", err);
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
  const myTasks = data?.my_tasks || [];
  const myBookings = data?.my_recent_bookings || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-900 via-slate-900 to-indigo-950 text-white p-6 md:p-8 relative overflow-hidden shadow-lg border border-sky-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold mb-3">
              👨‍💼 Travel Consultant Desk
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              My Agent Workspace
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Track your assigned customer inquiries, enter new bookings, follow up on visa documents, and monitor monthly sales commission.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/bookings"
              className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 font-semibold text-white text-sm shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> New Booking
            </Link>
          </div>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Assigned Customers"
          value={kpis.my_customers_count}
          subtitle="Active leads in portfolio"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="My Gross Sales"
          value={`$${kpis.my_total_sales?.toLocaleString()}`}
          subtitle={`This Month: $${kpis.current_month_sales?.toLocaleString()}`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Commissions Earned"
          value={`$${kpis.my_commissions_earned?.toLocaleString()}`}
          subtitle={`Pending Payout: $${kpis.my_pending_commissions?.toLocaleString()}`}
          icon={BadgePercent}
          color="purple"
        />
        <StatCard
          title="Active Visa Cases"
          value={kpis.my_active_visas}
          subtitle="Assigned documentation files"
          icon={FileCheck2}
          color="amber"
        />
      </div>

      {/* Target Progress Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-brand-600" />
            <h3 className="font-bold text-slate-900 dark:text-white">Monthly Sales Target Performance</h3>
          </div>
          <span className="font-extrabold text-sm text-brand-600 dark:text-brand-400">
            ${kpis.current_month_sales?.toLocaleString()} / ${kpis.monthly_target?.toLocaleString()} ({kpis.target_progress_percentage}%)
          </span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-brand-500 to-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, kpis.target_progress_percentage || 0)}%` }}
          ></div>
        </div>
      </div>

      {/* Two columns: Assigned Tasks Checklist & Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Tasks Checklist */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">My Operational Tasks</h3>
            <span className="text-xs text-slate-400">{myTasks.length} Assigned</span>
          </div>

          <div className="space-y-3">
            {myTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No pending tasks for today!</p>
            ) : (
              myTasks.map((task) => {
                const isCompleted = task.status === 'COMPLETED';
                return (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 transition-all ${
                      isCompleted
                        ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleToggleTaskStatus(task.id, task.status)}
                        className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                        )}
                      </button>
                      <div>
                        <p className={`text-sm font-semibold ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                          {task.title}
                        </p>
                        {task.due_date && (
                          <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Due: {task.due_date}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge status={task.priority} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* My Recent Bookings */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">My Handled Bookings</h3>
            <Link to="/bookings" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myBookings.map((bk) => (
              <div key={bk.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{bk.booking_reference}</span>
                    <Badge status={bk.booking_status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Client: {bk.customer__first_name} {bk.customer__last_name}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">${bk.net_amount}</span>
                  <p className="text-[10px] text-slate-400">{new Date(bk.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
