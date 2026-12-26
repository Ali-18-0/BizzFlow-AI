import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { businessService } from '../../services/businessService';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';

export function SecurityReportPage() {
  const { addToast } = useToast();
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({
    category: 'SUSPICIOUS_ACTIVITY',
    severity: 'MEDIUM',
    title: '',
    description: '',
  });

  const load = async () => {
    try {
      setReports(await businessService.listMySecurityReports());
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await businessService.submitSecurityReport(form);
      addToast('Security report submitted to System Admin', 'success');
      setForm({ category: 'SUSPICIOUS_ACTIVITY', severity: 'MEDIUM', title: '', description: '' });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Security & Trust Reports</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Report suspicious activity or access concerns. Never include passwords, OTPs, or API tokens.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
          <ShieldAlert className="w-4 h-4" /> Submit Incident Report
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
              <option value="UNAUTHORIZED_ACCESS">Unauthorized Access</option>
              <option value="DATA_CONCERN">Data Concern</option>
              <option value="ABUSE_REPORT">Abuse Report</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Severity</label>
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Summary Title</label>
          <input
            required
            minLength={4}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Brief description of the issue"
            className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Details (No secrets or passwords)</label>
          <textarea
            required
            minLength={10}
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what happened, relevant order IDs, and timestamps..."
            className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm">Submit Report</Button>
        </div>
      </form>

      <DataTable
        columns={[
          { key: 'title', label: 'Report' },
          { key: 'severity', label: 'Severity' },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'admin_resolution_note',
            label: 'Admin Note',
            render: (r) => <span className="text-xs text-zinc-500">{r.admin_resolution_note || 'Pending review'}</span>,
          },
          {
            key: 'created_at',
            label: 'Submitted',
            render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
          },
        ]}
        rows={reports}
        emptyTitle="No reports submitted"
        emptyDescription="Your submitted security reports will be tracked here."
      />
    </div>
  );
}
