import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  CalendarCheck,
  Search,
  Plus,
  Filter,
  DollarSign,
  Printer,
  CreditCard,
  CheckCircle,
  FileText,
  User,
  Calendar,
  Building,
  Plane,
  X
} from 'lucide-react';

export const BookingsList = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Payment Form
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Create Booking Form
  const [formData, setFormData] = useState({
    customer: '',
    booking_type: 'TOUR_PACKAGE',
    tour_package: '',
    travel_date: '',
    return_date: '',
    number_of_passengers: 1,
    total_amount: '',
    discount_amount: '0',
    paid_amount: '0',
    destination: '',
    flight_pnr: '',
    notes: '',
  });

  useEffect(() => {
    fetchBookings();
    if (user?.role !== 'CUSTOMER') {
      fetchDropdowns();
    }
  }, [search, statusFilter, typeFilter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      let url = '/api/bookings/bookings/?';
      if (search) url += `search=${search}&`;
      if (statusFilter) url += `status=${statusFilter}&`;
      if (typeFilter) url += `booking_type=${typeFilter}&`;
      const res = await api.get(url);
      setBookings(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching bookings", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        api.get('/api/crm/customers/'),
        api.get('/api/packages/packages/'),
      ]);
      setCustomers(cRes.data.results || cRes.data);
      setPackages(pRes.data.results || pRes.data);
    } catch (err) {
      console.error("Error fetching dropdowns", err);
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/bookings/bookings/', formData);
      setIsAddModalOpen(false);
      fetchBookings();
    } catch (err) {
      console.error("Error creating booking", err);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    try {
      await api.post(`/api/bookings/bookings/${selectedBooking.id}/add_payment/`, {
        amount: paymentAmount,
        payment_method: paymentMethod,
        notes: paymentNotes,
      });
      setIsPaymentModalOpen(false);
      setPaymentAmount('');
      setPaymentNotes('');
      fetchBookings();
    } catch (err) {
      console.error("Error adding payment", err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const canCreateBooking = user?.role !== 'CUSTOMER';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Unified Bookings & Invoicing</h1>
          <p className="text-sm text-slate-500">Manage flights, hotel accommodations, holiday packages, and customer payments</p>
        </div>

        {canCreateBooking && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Create New Booking
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search booking ref, client, PNR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Types</option>
            <option value="TOUR_PACKAGE">Tour Package</option>
            <option value="FLIGHT">Flight Booking</option>
            <option value="HOTEL">Hotel Booking</option>
            <option value="VISA_SERVICE">Visa Service</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-4">Booking Ref</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Product / Trip</th>
                <th className="py-3.5 px-4">Travel Date</th>
                <th className="py-3.5 px-4">Total / Due</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-slate-400">Loading bookings...</td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-slate-400">No bookings found.</td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      {b.booking_reference}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {b.customer_name}
                      <p className="text-slate-400 text-[11px] font-normal">{b.customer_phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{b.destination || b.tour_package_title || b.booking_type_display}</p>
                      <Badge status={b.booking_type} className="mt-0.5" />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {b.travel_date || 'TBD'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-slate-900 dark:text-white">${parseFloat(b.net_amount).toLocaleString()}</span>
                      {parseFloat(b.due_amount) > 0 && (
                        <p className="text-rose-600 text-[11px] font-bold">Due: ${parseFloat(b.due_amount).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={b.booking_status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={b.payment_status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canCreateBooking && parseFloat(b.due_amount) > 0 && (
                          <button
                            onClick={() => {
                              setSelectedBooking(b);
                              setPaymentAmount(b.due_amount);
                              setIsPaymentModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs transition-colors flex items-center gap-1"
                            title="Collect Payment"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Pay
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedBooking(b);
                            setIsInvoiceModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors flex items-center gap-1"
                          title="Print / View Invoice"
                        >
                          <Printer className="w-3.5 h-3.5" /> Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Booking Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New Travel Booking" maxWidth="max-w-3xl">
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Select Customer *</label>
              <select
                required
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Booking Product Type *</label>
              <select
                value={formData.booking_type}
                onChange={(e) => setFormData({ ...formData, booking_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="TOUR_PACKAGE">Tour Package</option>
                <option value="FLIGHT">Flight Booking</option>
                <option value="HOTEL">Hotel Booking</option>
                <option value="VISA_SERVICE">Visa Service</option>
                <option value="CUSTOM_COMBO">Custom Combo Package</option>
              </select>
            </div>

            {formData.booking_type === 'TOUR_PACKAGE' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Select Tour Package</label>
                <select
                  value={formData.tour_package}
                  onChange={(e) => {
                    const pkg = packages.find((p) => String(p.id) === e.target.value);
                    setFormData({
                      ...formData,
                      tour_package: e.target.value,
                      destination: pkg ? pkg.destination : '',
                      total_amount: pkg ? pkg.base_price : formData.total_amount,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">-- Choose Package --</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (${p.base_price})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Destination / Routing *</label>
              <input
                type="text"
                required
                placeholder="e.g. Dubai, UAE or DAC-LHR"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Travel Date *</label>
              <input
                type="date"
                required
                value={formData.travel_date}
                onChange={(e) => setFormData({ ...formData, travel_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Return Date</label>
              <input
                type="date"
                value={formData.return_date}
                onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Number of Passengers *</label>
              <input
                type="number"
                required
                min="1"
                value={formData.number_of_passengers}
                onChange={(e) => setFormData({ ...formData, number_of_passengers: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Total Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={formData.total_amount}
                onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Advance Paid Amount ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.paid_amount}
                onChange={(e) => setFormData({ ...formData, paid_amount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Flight PNR (If applicable)</label>
              <input
                type="text"
                placeholder="e.g. EK87X2"
                value={formData.flight_pnr}
                onChange={(e) => setFormData({ ...formData, flight_pnr: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Booking Notes</label>
            <textarea
              rows="2"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Special requests, meal requirements, hotel room type..."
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
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm"
            >
              Create Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Collect Payment Modal */}
      {selectedBooking && (
        <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title={`Collect Payment: ${selectedBooking.booking_reference}`}>
          <form onSubmit={handleAddPayment} className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Customer:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedBooking.customer_name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Total Net Amount:</span>
                <span className="font-bold text-slate-900 dark:text-white">${selectedBooking.net_amount}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Already Paid:</span>
                <span className="font-bold text-emerald-600">${selectedBooking.paid_amount}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-slate-200 dark:border-slate-700 mt-1 pt-1 font-bold">
                <span className="text-rose-600">Outstanding Due:</span>
                <span className="text-rose-600">${selectedBooking.due_amount}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Payment Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                max={selectedBooking.due_amount}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CREDIT_CARD">Credit Card / POS</option>
                <option value="MOBILE_BANKING">bKash / Nagad / Rocket</option>
                <option value="CHEQUE">Bank Cheque</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Notes / Transaction Reference</label>
              <input
                type="text"
                placeholder="Bank deposit slip # or transaction ID..."
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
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
                Record Payment
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Printable Invoice Modal */}
      {selectedBooking && (
        <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Travel Invoice & Receipt" maxWidth="max-w-3xl">
          <div id="printable-invoice" className="bg-white text-slate-900 p-8 rounded-xl space-y-6">
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b pb-6 border-slate-200">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900">TRAVEL<span className="text-sky-600">ERP</span></h2>
                <p className="text-xs text-slate-500 mt-1">Enterprise Travel & Tour Operations</p>
                <p className="text-xs text-slate-500">Gulshan-2, Dhaka-1212, Bangladesh</p>
                <p className="text-xs text-slate-500">Phone: +880 2 9883344 | info@travelopia.com</p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Official Invoice</span>
                <p className="text-xl font-mono font-black text-slate-900 mt-0.5">
                  {selectedBooking.invoice?.invoice_number || `INV-${selectedBooking.booking_reference}`}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Date: {new Date(selectedBooking.created_at).toLocaleDateString()}
                </p>
                <p className="text-xs font-semibold text-slate-700">Booking Ref: {selectedBooking.booking_reference}</p>
              </div>
            </div>

            {/* Bill To Info */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-bold text-slate-400 uppercase tracking-wider mb-1">Billed To:</p>
                <p className="text-sm font-bold text-slate-900">{selectedBooking.customer_name}</p>
                <p className="text-slate-600">Phone: {selectedBooking.customer_phone}</p>
                <p className="text-slate-600">Email: {selectedBooking.customer_email || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-400 uppercase tracking-wider mb-1">Trip Details:</p>
                <p className="text-sm font-bold text-slate-900">{selectedBooking.destination || selectedBooking.tour_package_title}</p>
                <p className="text-slate-600">Travel Date: {selectedBooking.travel_date || 'TBD'}</p>
                <p className="text-slate-600">Passengers: {selectedBooking.number_of_passengers} Pax</p>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b-2 border-slate-900 text-slate-700 uppercase font-bold">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-center">Pax</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3">
                    <p className="font-bold text-slate-900">{selectedBooking.destination || selectedBooking.tour_package_title}</p>
                    <p className="text-slate-500 text-[11px]">{selectedBooking.booking_type_display} (Air/Hotel/Tour Package)</p>
                  </td>
                  <td className="py-3 text-center">{selectedBooking.number_of_passengers}</td>
                  <td className="py-3 text-right">${parseFloat(selectedBooking.total_amount).toLocaleString()}</td>
                  <td className="py-3 text-right font-bold">${parseFloat(selectedBooking.total_amount).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>

            {/* Summary Totals */}
            <div className="flex justify-end pt-4 border-t border-slate-200">
              <div className="w-64 space-y-1.5 text-xs text-right">
                <div className="flex justify-between py-1 text-slate-600">
                  <span>Subtotal:</span>
                  <span>${parseFloat(selectedBooking.total_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>Discount:</span>
                  <span>-${parseFloat(selectedBooking.discount_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 border-t border-slate-900 font-extrabold text-sm text-slate-900">
                  <span>Grand Total:</span>
                  <span>${parseFloat(selectedBooking.net_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 text-emerald-600 font-bold">
                  <span>Paid to Date:</span>
                  <span>${parseFloat(selectedBooking.paid_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1 text-rose-600 font-bold border-t">
                  <span>Balance Due:</span>
                  <span>${parseFloat(selectedBooking.due_amount).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Payment Receipts History */}
            {selectedBooking.payments && selectedBooking.payments.length > 0 && (
              <div className="pt-4 border-t border-slate-200 text-xs">
                <p className="font-bold text-slate-500 mb-2">Payment Receipts Applied:</p>
                <div className="space-y-1">
                  {selectedBooking.payments.map((p) => (
                    <div key={p.id} className="flex justify-between text-slate-600 bg-slate-50 p-2 rounded">
                      <span>Receipt #{p.receipt_number} ({p.payment_method})</span>
                      <span className="font-bold text-emerald-700">${parseFloat(p.amount).toLocaleString()} on {p.payment_date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer / Signature */}
            <div className="pt-10 flex justify-between items-end text-xs text-slate-500 border-t border-slate-200">
              <div>
                <p className="font-bold text-slate-700">Terms & Conditions</p>
                <p>1. All tickets and holiday packages are subject to airline & hotel cancellation rules.</p>
                <p>2. Visa issuance is solely at the discretion of the respective embassy.</p>
              </div>

              <div className="text-center">
                <div className="w-40 border-b border-slate-400 mb-1"></div>
                <p className="font-bold text-slate-700">Authorized Signature</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 no-print">
            <button
              onClick={() => setIsInvoiceModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print / Save as PDF
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
