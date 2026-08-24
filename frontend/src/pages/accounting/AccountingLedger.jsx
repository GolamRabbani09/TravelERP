import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { StatCard } from '../../components/common/StatCard';
import {
  Receipt,
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  PiggyBank,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export const AccountingLedger = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [plReport, setPlReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Tab: 'ledger' | 'pl_report'
  const [activeTab, setActiveTab] = useState('ledger');

  // Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    transaction_type: 'OFFICE_EXPENSE',
    category: 'EXPENSE',
    amount: '',
    payment_method: 'CASH',
    account_head: '',
    party_name: '',
    transaction_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [search, categoryFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      let url = '/api/accounting/transactions/?';
      if (search) url += `search=${search}&`;
      if (categoryFilter) url += `category=${categoryFilter}&`;

      const [tRes, sRes, plRes] = await Promise.all([
        api.get(url),
        api.get('/api/accounting/summary/'),
        api.get('/api/accounting/reports/profit-loss/'),
      ]);

      setTransactions(tRes.data.results || tRes.data);
      setSummary(sRes.data);
      setPlReport(plRes.data);
    } catch (err) {
      console.error("Error fetching accounting data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/accounting/transactions/', formData);
      setIsAddModalOpen(false);
      setFormData({
        transaction_type: 'OFFICE_EXPENSE',
        category: 'EXPENSE',
        amount: '',
        payment_method: 'CASH',
        account_head: '',
        party_name: '',
        transaction_date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      fetchData();
    } catch (err) {
      console.error("Error recording transaction", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Accounting & P&L Ledger</h1>
          <p className="text-sm text-slate-500">Double-entry cash flow journal, customer receivables, supplier payables, and P&L reports</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-semibold text-white text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Record Transaction
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Collected Income"
            value={`$${summary.total_collected?.toLocaleString()}`}
            icon={ArrowDownLeft}
            color="green"
          />
          <StatCard
            title="Total Disbursed"
            value={`$${summary.total_disbursed?.toLocaleString()}`}
            icon={ArrowUpRight}
            color="rose"
          />
          <StatCard
            title="Net Cash Balance"
            value={`$${summary.net_cash_balance?.toLocaleString()}`}
            icon={PiggyBank}
            color="blue"
          />
          <StatCard
            title="Customer Dues"
            value={`$${summary.total_receivable_dues?.toLocaleString()}`}
            icon={DollarSign}
            color="amber"
          />
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('ledger')}
          className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'ledger'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          General Ledger Journal
        </button>
        <button
          onClick={() => setActiveTab('pl_report')}
          className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'pl_report'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Profit & Loss Statement (P&L)
        </button>
      </div>

      {activeTab === 'ledger' ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search voucher #, account head, party..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Categories (+ / -)</option>
              <option value="INCOME">Income Only (+)</option>
              <option value="EXPENSE">Expense Only (-)</option>
            </select>
          </div>

          {/* Ledger Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                    <th className="py-3.5 px-4">Voucher No</th>
                    <th className="py-3.5 px-4">Account Head</th>
                    <th className="py-3.5 px-4">Party / Source</th>
                    <th className="py-3.5 px-4">Transaction Type</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center py-8 text-slate-400">Loading ledger entries...</td>
                    </tr>
                  ) : transactions.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-8 text-slate-400">No transactions found.</td>
                    </tr>
                  ) : (
                    transactions.map((trx) => {
                      const isIncome = trx.category === 'INCOME';
                      return (
                        <tr key={trx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                            {trx.voucher_number}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                            {trx.account_head}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                            {trx.party_name || 'N/A'}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700 dark:text-slate-300">
                              {trx.transaction_type_display}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge status={trx.payment_method} />
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {trx.transaction_date}
                          </td>
                          <td className={`py-3.5 px-4 text-right font-extrabold text-sm ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {isIncome ? '+' : '-'}${parseFloat(trx.amount).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* P&L Report Tab */
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">Annual Profit & Loss Analysis</h3>
            <p className="text-xs text-slate-500 mb-6">Monthly revenue vs operational overhead expenses</p>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plReport?.monthly_trends || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip formatter={(val) => [`$${val}`, 'Amount']} />
                  <Legend />
                  <Bar dataKey="income" name="Income (+)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expense (-)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit" name="Net Margin" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Record Transaction Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Record Ledger Transaction">
        <form onSubmit={handleCreateTransaction} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="EXPENSE">Expense (- Outflow)</option>
                <option value="INCOME">Income (+ Inflow)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Transaction Type *</label>
              <select
                value={formData.transaction_type}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="OFFICE_EXPENSE">General Office Expense</option>
                <option value="SUPPLIER_PAYMENT">Supplier / Vendor Payment</option>
                <option value="VISA_FEE_EXPENSE">Embassy Visa Fee</option>
                <option value="SALARY_PAYOUT">Staff Salary Payout</option>
                <option value="CUSTOMER_PAYMENT">Customer Booking Payment</option>
                <option value="OTHER_INCOME">Other Miscellaneous Income</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Payment Method *</label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CREDIT_CARD">Credit Card / POS</option>
                <option value="MOBILE_BANKING">bKash / Nagad</option>
                <option value="CHEQUE">Bank Cheque</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Account Head *</label>
              <input
                type="text"
                required
                placeholder="e.g. Office Rent, Facebook Ads, Visa Fee"
                value={formData.account_head}
                onChange={(e) => setFormData({ ...formData, account_head: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Party / Payee Name</label>
              <input
                type="text"
                placeholder="Vendor or Customer name..."
                value={formData.party_name}
                onChange={(e) => setFormData({ ...formData, party_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Transaction Notes</label>
            <textarea
              rows="2"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
            >
              Save Transaction
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
