import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  FileCheck2,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  Send,
  Building,
  CheckSquare,
  Square,
  AlertCircle,
  FileText
} from 'lucide-react';

const STAGES = [
  'DOCUMENTS_PENDING',
  'DOCUMENTS_VERIFIED',
  'APPOINTMENT_SCHEDULED',
  'SUBMITTED_TO_EMBASSY',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'DELIVERED'
];

export const VisaTracker = () => {
  const { user } = useAuth();
  const [visas, setVisas] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [selectedVisa, setSelectedVisa] = useState(null);

  // Stage Update Form
  const [newStatus, setNewStatus] = useState('');
  const [stageComment, setStageComment] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');

  // Create Visa Form
  const [formData, setFormData] = useState({
    customer: '',
    destination_country: '',
    visa_type: 'TOURIST',
    service_fee: '40.00',
    embassy_fee: '100.00',
    notes: '',
  });

  useEffect(() => {
    fetchVisas();
    if (user?.role !== 'CUSTOMER') {
      fetchCustomers();
    }
  }, [search, selectedStatus]);

  const fetchVisas = async () => {
    try {
      setLoading(true);
      let url = '/api/visa/applications/?';
      if (search) url += `search=${search}&`;
      if (selectedStatus) url += `status=${selectedStatus}&`;
      const res = await api.get(url);
      setVisas(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching visas", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/api/crm/customers/');
      setCustomers(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching customers", err);
    }
  };

  const handleCreateVisa = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/visa/applications/', formData);
      setIsAddModalOpen(false);
      fetchVisas();
    } catch (err) {
      console.error("Error creating visa", err);
    }
  };

  const handleUpdateStage = async (e) => {
    e.preventDefault();
    if (!selectedVisa) return;
    try {
      await api.post(`/api/visa/applications/${selectedVisa.id}/update_stage/`, {
        status: newStatus,
        comment: stageComment,
        appointment_date: appointmentDate || undefined,
      });
      setIsStageModalOpen(false);
      setStageComment('');
      setAppointmentDate('');
      fetchVisas();
    } catch (err) {
      console.error("Error updating visa stage", err);
    }
  };

  const handleToggleChecklist = async (checklistItemId, currentStatus) => {
    try {
      await api.patch(`/api/visa/checklists/${checklistItemId}/`, {
        is_submitted: !currentStatus,
        is_verified: !currentStatus,
      });
      // Refresh current visa in modal
      const res = await api.get(`/api/visa/applications/${selectedVisa.id}/`);
      setSelectedVisa(res.data);
      fetchVisas();
    } catch (err) {
      console.error("Error toggling checklist item", err);
    }
  };

  const canManageVisa = user?.role !== 'CUSTOMER';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Visa Processing Hub</h1>
          <p className="text-sm text-slate-500">Track documentation checklist, embassy appointments, and live immigration decisions</p>
        </div>

        {canManageVisa && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> New Visa Application
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search country, customer, app ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Processing Stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Visas Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-slate-400">Loading visa applications...</div>
        ) : visas.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-slate-400">No visa applications found.</div>
        ) : (
          visas.map((v) => (
            <div
              key={v.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs text-brand-600 dark:text-brand-400 font-bold">{v.application_id}</span>
                  <Badge status={v.status} />
                </div>

                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {v.destination_country}
                </h3>
                <p className="text-xs text-slate-500">{v.visa_type_display}</p>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <p className="text-slate-700 dark:text-slate-300">
                    Applicant: <strong>{v.customer_name}</strong>
                  </p>
                  <p className="text-slate-500">
                    Phone: {v.customer_phone}
                  </p>
                  {v.embassy_appointment_date && (
                    <p className="text-purple-600 dark:text-purple-400 font-semibold">
                      Appointment: {v.embassy_appointment_date}
                    </p>
                  )}
                </div>
              </div>

              {/* Progress items checklist summary */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs flex justify-between items-center">
                <span className="text-slate-500">Documents Checklist:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {v.checklist_items ? v.checklist_items.filter((i) => i.is_verified).length : 0} / {v.checklist_items ? v.checklist_items.length : 0} Verified
                </span>
              </div>

              {/* Action */}
              <button
                onClick={() => {
                  setSelectedVisa(v);
                  setNewStatus(v.status);
                  setAppointmentDate(v.embassy_appointment_date || '');
                  setIsStageModalOpen(true);
                }}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors"
              >
                Manage File & Checklist
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Visa Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Open New Visa File">
        <form onSubmit={handleCreateVisa} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Select Customer *</label>
            <select
              required
              value={formData.customer}
              onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">-- Choose Applicant --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.phone}) - Passport: {c.passport_number || 'None'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Destination Country *</label>
              <input
                type="text"
                required
                placeholder="e.g. United States, United Kingdom, Canada, Saudi Arabia"
                value={formData.destination_country}
                onChange={(e) => setFormData({ ...formData, destination_country: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Visa Category *</label>
              <select
                value={formData.visa_type}
                onChange={(e) => setFormData({ ...formData, visa_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="TOURIST">Tourist Visa</option>
                <option value="BUSINESS">Business Visa</option>
                <option value="STUDENT">Student Visa</option>
                <option value="WORK_PERMIT">Work Permit / Employment</option>
                <option value="UMRAH_HAJJ">Umrah / Hajj Visa</option>
                <option value="TRANSIT">Transit Visa</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Agency Service Fee ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.service_fee}
                onChange={(e) => setFormData({ ...formData, service_fee: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Embassy / Govt Fee ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.embassy_fee}
                onChange={(e) => setFormData({ ...formData, embassy_fee: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Application Notes</label>
            <textarea
              rows="2"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Special notes or urgent submission requirements..."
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
              Open Visa File
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Visa File & Checklist Modal */}
      {selectedVisa && (
        <Modal
          isOpen={isStageModalOpen}
          onClose={() => setIsStageModalOpen(false)}
          title={`Visa File: ${selectedVisa.application_id} (${selectedVisa.destination_country})`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            {/* Header info */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs">
              <div>
                <p className="text-slate-500">Applicant:</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedVisa.customer_name}</p>
                <p className="text-slate-400">{selectedVisa.customer_phone}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Current Status:</p>
                <Badge status={selectedVisa.status} className="mt-1" />
              </div>
            </div>

            {/* Document Checklist verification */}
            <div>
              <h5 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-emerald-600" /> Required Document Checklist
              </h5>
              <div className="space-y-2">
                {selectedVisa.checklist_items && selectedVisa.checklist_items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => canManageVisa && handleToggleChecklist(item.id, item.is_verified)}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-all ${
                      item.is_verified
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.is_verified ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                      <span className={item.is_verified ? 'font-semibold' : ''}>{item.document_name}</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.is_verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Update Stage Form (for staff) */}
            {canManageVisa && (
              <form onSubmit={handleUpdateStage} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <h5 className="font-bold text-sm text-slate-900 dark:text-white">Transition Processing Stage</h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">New Stage *</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Embassy Appointment Date (Optional)</label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Status Note / Comment</label>
                  <input
                    type="text"
                    placeholder="e.g. Biometrics submitted at VFS Global, passport forwarded..."
                    value={stageComment}
                    onChange={(e) => setStageComment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Update Stage & Log
                  </button>
                </div>
              </form>
            )}

            {/* Status History Logs */}
            {selectedVisa.status_logs && selectedVisa.status_logs.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h6 className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-2">Stage Change History Log</h6>
                <div className="space-y-2">
                  {selectedVisa.status_logs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-xs flex justify-between items-start">
                      <div>
                        <Badge status={log.status} />
                        <p className="text-slate-600 dark:text-slate-400 mt-1">{log.comment}</p>
                      </div>
                      <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
