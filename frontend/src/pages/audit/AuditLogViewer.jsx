import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import {
  ShieldAlert,
  Search,
  Filter,
  Activity,
  User,
  Clock,
  Globe
} from 'lucide-react';

export const AuditLogViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, [moduleFilter, actionFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      let url = '/api/accounts/audit-logs/?';
      if (moduleFilter) url += `module=${moduleFilter}&`;
      if (actionFilter) url += `action=${actionFilter}&`;
      const res = await api.get(url);
      setLogs(res.data.results || res.data);
    } catch (err) {
      console.error("Error fetching audit logs", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Security & Audit Logs</h1>
          </div>
          <p className="text-sm text-slate-500">Immutable chronological record of administrative actions, status transitions, logins, and permission changes</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Action Types</option>
            <option value="LOGIN">Login Events</option>
            <option value="CREATE">Create Operations</option>
            <option value="UPDATE">Update Operations</option>
            <option value="STATUS_CHANGE">Status Changes</option>
            <option value="DELETE">Delete Operations</option>
          </select>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Modules</option>
            <option value="Authentication">Authentication</option>
            <option value="Bookings">Bookings</option>
            <option value="Visa Management">Visa Management</option>
            <option value="CRM">CRM</option>
            <option value="Payments">Payments</option>
            <option value="Permission Management">Permissions</option>
            <option value="User Management">User Management</option>
          </select>
        </div>

        <span className="text-xs text-slate-400 font-medium">
          {logs.length} Recorded audit events
        </span>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Module / Target</th>
                <th className="py-3.5 px-4">Event Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">Loading audit trail...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">No audit events found.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      {log.user_name || 'System Auto'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={log.user_role} />
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={log.action} />
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{log.module}</span>
                      {log.target_id && (
                        <span className="ml-1.5 font-mono text-[11px] text-slate-400">({log.target_id})</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {log.description}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
