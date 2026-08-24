import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  Wallet,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  DollarSign,
  FileText,
  PlusCircle,
  PiggyBank
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AccountantDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccountantAnalytics();
  }, []);

  const fetchAccountantAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/analytics/accountant/');
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch accountant analytics", err);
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
  const recentTrx = data?.recent_transactions || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white p-6 md:p-8 relative overflow-hidden shadow-lg border border-emerald-900/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold mb-3">
              💰 Financial & Accounts Ledger
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Finance & Cash Flow Control
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Manage client due collections, disburse airline & hotel supplier payments, record office expenses, and reconcile ledger accounts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/accounting"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-semibold text-white text-sm shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Record Transaction
            </Link>
          </div>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Cash Inflow"
          value={`$${kpis.total_income?.toLocaleString()}`}
          subtitle="Collected payments"
          icon={ArrowDownLeft}
          color="green"
        />
        <StatCard
          title="Total Cash Outflow"
          value={`$${kpis.total_expense?.toLocaleString()}`}
          subtitle="Expenses & payouts"
          icon={ArrowUpRight}
          color="rose"
        />
        <StatCard
          title="Net Cash Position"
          value={`$${kpis.net_cash_flow?.toLocaleString()}`}
          subtitle="Available operating balance"
          icon={PiggyBank}
          color="blue"
        />
        <StatCard
          title="Customer Receivables"
          value={`$${kpis.customer_dues?.toLocaleString()}`}
          subtitle={`${kpis.unpaid_invoices_count} pending invoices`}
          icon={FileText}
          color="amber"
        />
      </div>

      {/* Recent Ledger Entries Table */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Recent Account Ledger Entries</h3>
            <p className="text-xs text-slate-500">Live journal of receipts and disbursements</p>
          </div>
          <Link to="/accounting" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            Open Full Ledger
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                <th className="pb-3">Voucher #</th>
                <th className="pb-3">Account Head</th>
                <th className="pb-3">Party Name</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentTrx.map((trx) => {
                const isIncome = trx.category === 'INCOME';
                return (
                  <tr key={trx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {trx.voucher_number}
                    </td>
                    <td className="py-3 font-medium text-slate-700 dark:text-slate-300">
                      {trx.account_head}
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-400">
                      {trx.party_name || 'N/A'}
                    </td>
                    <td className="py-3">
                      <Badge status={trx.payment_method} />
                    </td>
                    <td className="py-3 text-slate-400">{trx.transaction_date}</td>
                    <td className={`py-3 text-right font-extrabold text-sm ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isIncome ? '+' : '-'}${parseFloat(trx.amount).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
