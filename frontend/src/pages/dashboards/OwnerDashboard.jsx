import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  DollarSign,
  TrendingUp,
  Users,
  CalendarCheck,
  Plane,
  FileCheck,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/analytics/owner/');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch owner analytics", err);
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
  const monthlyTrends = data?.monthly_trends || [];
  const bookingTypes = data?.booking_types || [];
  const topPackages = data?.top_packages || [];
  const staffLeaderboard = data?.staff_leaderboard || [];
  const recentLogs = data?.recent_logs || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 relative overflow-hidden shadow-xl border border-indigo-900/40">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Plane className="w-80 h-80" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Executive Command Center
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Agency Executive Overview
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Welcome back, Owner. High-level financial performance, real-time booking trends, and agency operations health.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/bookings"
              className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-md shadow-brand-500/30 transition-all"
            >
              + Create Booking
            </Link>
            <Link
              to="/accounting"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-white text-sm backdrop-blur-sm transition-all"
            >
              View Full P&L
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Gross Revenue"
          value={`$${kpis.total_revenue?.toLocaleString()}`}
          subtitle={`Collected: $${kpis.total_collected?.toLocaleString()}`}
          icon={DollarSign}
          color="blue"
          trend="+18.4%"
          trendUp={true}
        />
        <StatCard
          title="Net Cash Profit"
          value={`$${kpis.net_profit?.toLocaleString()}`}
          subtitle={`Margin: ${kpis.profit_margin}%`}
          icon={TrendingUp}
          color="green"
          trend="+12.2%"
          trendUp={true}
        />
        <StatCard
          title="Receivable Dues"
          value={`$${kpis.total_dues?.toLocaleString()}`}
          subtitle="Pending customer balance"
          icon={AlertCircle}
          color="amber"
        />
        <StatCard
          title="Visa Success Rate"
          value={`${kpis.visa_success_rate}%`}
          subtitle={`${data?.visa_stats?.approved || 0} Approved / ${data?.visa_stats?.total || 0} Total`}
          icon={FileCheck}
          color="purple"
          trend="+4.5%"
          trendUp={true}
        />
      </div>

      {/* Charts Row: Revenue Trend & Booking Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Sales & Collections Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Annual Sales & Collections Trend</h3>
              <p className="text-xs text-slate-500">Gross sales vs actual payment collections across 12 months</p>
            </div>
            <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 rounded-lg">
              Year {new Date().getFullYear()}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrends}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                <Area type="monotone" dataKey="sales" name="Gross Sales" stroke="#0284c7" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="collected" name="Collected Cash" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCollected)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booking Types Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Revenue by Product Type</h3>
            <p className="text-xs text-slate-500">Distribution across tours, flights, and visas</p>
          </div>

          <div className="h-56 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bookingTypes}
                  dataKey="total_val"
                  nameKey="booking_type"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  innerRadius={45}
                  paddingAngle={5}
                >
                  {bookingTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`$${val}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {bookingTypes.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span>{item.booking_type?.replace(/_/g, ' ')}</span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-white">${item.total_val?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Staff Performance Leaderboard & Best Selling Packages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Staff Leaderboard */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Top Performing Agents</h3>
            <Link to="/hr/staff" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Manage Staff <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {staffLeaderboard.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No sales records yet.</p>
            ) : (
              staffLeaderboard.map((agent, i) => (
                <div key={agent.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs">
                      #{i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{agent.first_name} {agent.last_name || agent.username}</p>
                      <p className="text-xs text-slate-400">{agent.sales_count} Bookings Handled</p>
                    </div>
                  </div>
                  <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    ${agent.total_sales?.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Best-Selling Tour Packages */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Best Selling Packages</h3>
            <Link to="/packages" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {topPackages.map((pkg) => (
              <div key={pkg.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{pkg.title}</p>
                  <p className="text-xs text-slate-400">Destination: {pkg.destination}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">${pkg.revenue?.toLocaleString() || pkg.base_price}</span>
                  <p className="text-[11px] text-slate-400">{pkg.booking_count} booked</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Live Security Audit Logs (Owner Exclusive) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Security & Activity Audit Trail</h3>
          </div>
          <Link to="/audit-logs" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Full Audit Logs <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                <th className="pb-3">User</th>
                <th className="pb-3">Action</th>
                <th className="pb-3">Module</th>
                <th className="pb-3">Description</th>
                <th className="pb-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                    {log.user__first_name ? `${log.user__first_name} ${log.user__last_name || ''}` : log.user__username || 'System'}
                  </td>
                  <td className="py-3">
                    <Badge status={log.action} />
                  </td>
                  <td className="py-3 font-medium text-slate-600 dark:text-slate-400">{log.module}</td>
                  <td className="py-3 text-slate-500 dark:text-slate-400 max-w-md truncate">{log.description}</td>
                  <td className="py-3 text-slate-400">{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
