import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  UserCog,
  Search,
  Plus,
  ShieldCheck,
  ClipboardList,
  BadgePercent,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Send,
  Clock,
  Building,
  UserCheck
} from 'lucide-react';

export const StaffManagement = () => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('staff'); // 'staff' | 'tasks' | 'commissions'
  const [search, setSearch] = useState('');

  // Modals
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Permission State for Owner
  const [permissionsState, setPermissionsState] = useState({});

  // Add Staff Form
  const [staffForm, setStaffForm] = useState({
    username: '',
    email: '',
    password: 'password123',
    first_name: '',
    last_name: '',
    role: 'EMPLOYEE',
    phone: '',
    branch: 'Gulshan Branch',
    manager: '',
  });

  // Task Form
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assigned_to: '',
    priority: 'MEDIUM',
    due_date: '',
  });

  useEffect(() => {
    fetchStaffData();
  }, [search]);

  const fetchStaffData = async () => {
    try {
      setLoading(true);
      let url = '/api/accounts/users/?';
      if (search) url += `search=${search}&`;

      const [uRes, tRes, cRes] = await Promise.all([
        api.get(url),
        api.get('/api/hr/tasks/'),
        api.get('/api/hr/commissions/'),
      ]);

      setStaff(uRes.data.results || uRes.data);
      setTasks(tRes.data.results || tRes.data);
      setCommissions(cRes.data.results || cRes.data);
    } catch (err) {
      console.error("Error fetching HR data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/accounts/users/', staffForm);
      setIsAddStaffModalOpen(false);
      fetchStaffData();
    } catch (err) {
      console.error("Error creating staff", err);
    }
  };

  const handleOpenPermissions = (staffMember) => {
    setSelectedStaff(staffMember);
    setPermissionsState(staffMember.permissions || {
      can_view_financials: false,
      can_manage_bookings: true,
      can_delete_records: false,
      can_manage_staff: false,
      can_manage_packages: false,
      can_manage_visa: true,
      can_export_reports: false,
      can_manage_settings: false,
    });
    setIsPermissionModalOpen(true);
  };

  const handleSavePermissions = async () => {
    if (!selectedStaff) return;
    try {
      await api.patch(`/api/accounts/permissions/${selectedStaff.id}/`, permissionsState);
      setIsPermissionModalOpen(false);
      fetchStaffData();
    } catch (err) {
      console.error("Error saving permissions", err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/hr/tasks/', taskForm);
      setIsTaskModalOpen(false);
      setTaskForm({
        title: '',
        description: '',
        assigned_to: '',
        priority: 'MEDIUM',
        due_date: '',
      });
      fetchStaffData();
    } catch (err) {
      console.error("Error assigning task", err);
    }
  };

  const handleMarkCommissionPaid = async (commId) => {
    try {
      await api.post(`/api/hr/commissions/${commId}/mark_paid/`);
      fetchStaffData();
    } catch (err) {
      console.error("Error updating commission", err);
    }
  };

  const isOwner = user?.role === 'OWNER' || user?.is_superuser;
  const isManager = user?.role === 'MANAGER' || isOwner;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">HR & Permission Management</h1>
          <p className="text-sm text-slate-500">Employee directory, role-based access control (RBAC), task assignments, and commissions</p>
        </div>

        <div className="flex items-center gap-3">
          {isManager && (
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm shadow-sm transition-all"
            >
              <ClipboardList className="w-4 h-4" /> Delegate Task
            </button>
          )}

          {isOwner && (
            <button
              onClick={() => setIsAddStaffModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-white text-sm shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" /> Appoint Employee
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('staff')}
          className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'staff'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Staff Directory & Roles
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'tasks'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Operational Tasks Board
        </button>
        <button
          onClick={() => setActiveTab('commissions')}
          className={`pb-3 px-2 font-bold text-sm border-b-2 transition-colors ${
            activeTab === 'commissions'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          Commission Payouts Ledger
        </button>
      </div>

      {activeTab === 'staff' && (
        <div className="space-y-4">
          {/* Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                    <th className="py-3.5 px-4">Staff Member</th>
                    <th className="py-3.5 px-4">System Role</th>
                    <th className="py-3.5 px-4">Branch</th>
                    <th className="py-3.5 px-4">Reporting Manager</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4 text-right">Access Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {staff.filter(u => u.role !== 'CUSTOMER').map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-xs">
                            {s.first_name ? s.first_name[0] : s.username[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-900 dark:text-white">
                              {s.first_name} {s.last_name || ''}
                            </p>
                            <p className="text-slate-400 font-mono text-[11px]">@{s.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge status={s.role} />
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {s.branch || 'Main HQ'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {s.manager_name ? (
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-blue-500" /> {s.manager_name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Direct to Owner</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {s.phone || s.email}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isOwner && s.role !== 'OWNER' ? (
                          <button
                            onClick={() => handleOpenPermissions(s)}
                            className="px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Granular Permissions
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs">Default Level</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((t) => (
              <div key={t.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge status={t.priority} />
                    <Badge status={t.status} />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{t.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1 text-slate-500">
                  <p>Assigned to: <strong className="text-slate-800 dark:text-slate-200">{t.assigned_to_name}</strong></p>
                  {t.due_date && <p>Due Date: <strong className="text-rose-600">{t.due_date}</strong></p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'commissions' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3.5 px-4">Agent Name</th>
                  <th className="py-3.5 px-4">Booking Ref</th>
                  <th className="py-3.5 px-4">Rate (%)</th>
                  <th className="py-3.5 px-4">Commission Amount</th>
                  <th className="py-3.5 px-4">Payout Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {commissions.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{c.employee_name}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">{c.booking_reference}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-600">{c.rate_percentage}%</td>
                    <td className="py-3.5 px-4 font-extrabold text-sm text-emerald-600">${c.amount}</td>
                    <td className="py-3.5 px-4">
                      <Badge status={c.is_paid ? 'PAID' : 'PENDING'} label={c.is_paid ? 'Disbursed' : 'Unpaid'} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isOwner && !c.is_paid && (
                        <button
                          onClick={() => handleMarkCommissionPaid(c.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs"
                        >
                          Disburse Payout
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Appoint Employee Modal */}
      <Modal isOpen={isAddStaffModalOpen} onClose={() => setIsAddStaffModalOpen(false)} title="Appoint New Agency Employee">
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Username *</label>
              <input
                type="text"
                required
                placeholder="e.g. rahim.agent"
                value={staffForm.username}
                onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email Address *</label>
              <input
                type="email"
                required
                placeholder="e.g. rahim@travelopia.com"
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">First Name *</label>
              <input
                type="text"
                required
                value={staffForm.first_name}
                onChange={(e) => setStaffForm({ ...staffForm, first_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Last Name</label>
              <input
                type="text"
                value={staffForm.last_name}
                onChange={(e) => setStaffForm({ ...staffForm, last_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Assigned Role *</label>
              <select
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="MANAGER">Operations Manager</option>
                <option value="EMPLOYEE">Travel Consultant / Staff</option>
                <option value="ACCOUNTANT">Accountant / Finance</option>
                <option value="VISA_OFFICER">Visa Officer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Branch *</label>
              <input
                type="text"
                required
                value={staffForm.branch}
                onChange={(e) => setStaffForm({ ...staffForm, branch: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddStaffModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* 👑 Owner Granular Permission Manager Modal */}
      {selectedStaff && (
        <Modal
          isOpen={isPermissionModalOpen}
          onClose={() => setIsPermissionModalOpen(false)}
          title={`Granular Permissions: ${selectedStaff.first_name} ${selectedStaff.last_name || selectedStaff.username}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-200 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-purple-600 shrink-0" />
              <span>
                As <strong>Owner</strong>, you have full authority to override and fine-tune individual privileges for this user.
              </span>
            </div>

            <div className="space-y-3">
              {[
                { key: 'can_view_financials', label: 'View Executive Financial Reports & P&L', desc: 'Allows access to monthly revenue, profit margins, and expense ledger.' },
                { key: 'can_manage_bookings', label: 'Manage & Modify Bookings', desc: 'Allows creating bookings, updating itineraries, and adding payments.' },
                { key: 'can_manage_packages', label: 'Create & Edit Tour Packages', desc: 'Allows publishing new tour packages, pricing tiers, and inventories.' },
                { key: 'can_manage_visa', label: 'Manage Visa Applications & Checklists', desc: 'Allows verifying documents and submitting embassy status transitions.' },
                { key: 'can_manage_staff', label: 'Appoint & Manage Subordinate Staff', desc: 'Allows delegating tasks and overseeing branch employees.' },
                { key: 'can_export_reports', label: 'Export Data & Analytical Reports', desc: 'Allows downloading CSV/PDF customer directories and transactions.' },
                { key: 'can_delete_records', label: 'Delete Records Permanently', desc: 'Allows deleting customers, bookings, or transaction entries.' },
                { key: 'can_manage_settings', label: 'Manage Global Agency Settings', desc: 'Allows changing agency configuration and branch parameters.' },
              ].map((perm) => {
                const isChecked = !!permissionsState[perm.key];
                return (
                  <div
                    key={perm.key}
                    onClick={() => setPermissionsState({ ...permissionsState, [perm.key]: !isChecked })}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div>
                      <p className="font-bold text-xs text-slate-900 dark:text-white">{perm.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{perm.desc}</p>
                    </div>
                    <div className="text-2xl ml-4">
                      {isChecked ? (
                        <span className="text-emerald-600 font-extrabold text-sm bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">GRANTED</span>
                      ) : (
                        <span className="text-slate-400 font-semibold text-sm bg-slate-200 dark:bg-slate-700 px-2.5 py-1 rounded-lg">DENIED</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsPermissionModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold shadow-sm"
              >
                Save Granular Permissions
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delegate Task Modal */}
      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title="Delegate Operational Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Task Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Review Dubai Visa Documents for Dr. Kamal"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Assign To *</label>
              <select
                required
                value={taskForm.assigned_to}
                onChange={(e) => setTaskForm({ ...taskForm, assigned_to: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Choose Employee --</option>
                {staff.filter(u => u.role !== 'CUSTOMER').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.first_name} {s.last_name || s.username} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Priority Level *</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
              <input
                type="date"
                value={taskForm.due_date}
                onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Instructions / Description</label>
            <textarea
              rows="3"
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Provide exact instructions, required document specifications, or client notes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold shadow-sm"
            >
              Assign Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
