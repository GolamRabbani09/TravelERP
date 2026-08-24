import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  Truck,
  Search,
  Plus,
  Phone,
  Mail,
  Building2,
  DollarSign,
  Wallet
} from 'lucide-react';

export const SuppliersList = () => {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Supplier Form
  const [formData, setFormData] = useState({
    name: '',
    supplier_type: 'HOTEL_CHAIN',
    contact_person: '',
    email: '',
    phone: '',
    country: 'Bangladesh',
    credit_limit: '100000.00',
    payment_terms: 'Net 15 Days',
  });

  // Voucher Form
  const [voucherAmount, setVoucherAmount] = useState('');
  const [voucherMethod, setVoucherMethod] = useState('BANK_TRANSFER');
  const [voucherNotes, setVoucherNotes] = useState('');

  useEffect(() => {
    fetchSuppliers();
  }, [search]);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      let url = '/api/suppliers/vendors/?';
      if (search) url += `search=${search}&`;
      const res = await api.get(url);
      setSuppliers(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching suppliers", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/suppliers/vendors/', formData);
      setIsAddModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      console.error("Error creating supplier", err);
    }
  };

  const handleDisbursePayment = async (e) => {
    e.preventDefault();
    if (!selectedSupplier) return;
    try {
      await api.post('/api/suppliers/vouchers/', {
        supplier: selectedSupplier.id,
        amount: voucherAmount,
        payment_method: voucherMethod,
        notes: voucherNotes,
      });
      setIsPaymentModalOpen(false);
      setVoucherAmount('');
      setVoucherNotes('');
      fetchSuppliers();
    } catch (err) {
      console.error("Error disbursing supplier payment", err);
    }
  };

  const canManageSuppliers = user?.role !== 'CUSTOMER';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Suppliers & Vendor DMCs</h1>
          <p className="text-sm text-slate-500">Manage airline GSAs, hotel chains, transport operators, visa agents, and payment vouchers</p>
        </div>

        {canManageSuppliers && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Add Supplier Partner
          </button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search supplier, contact, country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          {suppliers.length} Vendor partners
        </span>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-4">Supplier / Partner Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Payment Terms</th>
                <th className="py-3.5 px-4">Payable Balance</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">Loading suppliers...</td>
                </tr>
              ) : suppliers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">No suppliers found.</td>
                </tr>
              ) : (
                suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{s.name}</p>
                      <p className="text-slate-400 text-[11px]">{s.contact_person} • {s.country}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={s.supplier_type} />
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" /> {s.phone}
                      </p>
                      {s.email && (
                        <p className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3 text-slate-400" /> {s.email}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600 dark:text-slate-300">
                      {s.payment_terms}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-sm text-rose-600">
                      ${parseFloat(s.payable_balance).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {canManageSuppliers && (
                        <button
                          onClick={() => {
                            setSelectedSupplier(s);
                            setVoucherAmount(s.payable_balance);
                            setIsPaymentModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs transition-colors flex items-center gap-1 ml-auto"
                        >
                          <Wallet className="w-3.5 h-3.5" /> Disburse Bill
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Supplier Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Supplier / Vendor Partner">
        <form onSubmit={handleCreateSupplier} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Supplier Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Emirates GSA or Hilton Dubai"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Supplier Type *</label>
              <select
                value={formData.supplier_type}
                onChange={(e) => setFormData({ ...formData, supplier_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="AIRLINE">Airline Partner</option>
                <option value="HOTEL_CHAIN">Hotel & Resort Partner</option>
                <option value="TRANSPORT_COMPANY">Transport & Coach Provider</option>
                <option value="VISA_AGENT">Visa Processing Partner / DMC</option>
                <option value="LOCAL_DMC">Destination Management Company (DMC)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Contact Person</label>
              <input
                type="text"
                placeholder="Sales Manager name..."
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone Number *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Payment Terms</label>
              <input
                type="text"
                placeholder="e.g. Net 15 Days, BSP Weekly"
                value={formData.payment_terms}
                onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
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
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm"
            >
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>

      {/* Disburse Payment Modal */}
      {selectedSupplier && (
        <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title={`Disburse Payment: ${selectedSupplier.name}`}>
          <form onSubmit={handleDisbursePayment} className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Supplier:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedSupplier.name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Total Payable Balance:</span>
                <span className="font-bold text-rose-600">${selectedSupplier.payable_balance}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Disbursement Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={voucherAmount}
                onChange={(e) => setVoucherAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Payment Method</label>
              <select
                value={voucherMethod}
                onChange={(e) => setVoucherMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="BANK_TRANSFER">Bank Wire Transfer</option>
                <option value="CASH">Cash</option>
                <option value="CHEQUE">Bank Cheque</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Notes / Voucher Reference</label>
              <input
                type="text"
                placeholder="Bank transfer transaction ID or invoice reference..."
                value={voucherNotes}
                onChange={(e) => setVoucherNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
              >
                Issue Payment Voucher
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
