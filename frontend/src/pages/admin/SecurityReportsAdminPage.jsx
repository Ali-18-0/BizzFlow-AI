import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export function SecurityReportsAdminPage() {
  const { addToast } = useToast();
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('RESOLVED');
  const [note, setNote] = useState('');

  const load = async () => {
    try {
      setReports(await adminService.listSecurityReports());
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleResolve = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateSecurityReport(selected.id, {
        status,
        admin_resolution_note: note,
      });
      addToast('Security report updated', 'success');
      setSelected(null);
      setNote('');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Security Reports Review</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Triage and resolve security incidents reported by sellers
        </p>
      </div>

      <DataTable
        columns={[
          {
            key: 'title',
            label: 'Incident',
            render: (r) => (
              <div>
                <p className="font-semibold text-zinc-900 text-xs">{r.title}</p>
                <p className="text-[11px] text-zinc-500">{r.business_name || 'Platform'} • {r.category}</p>
              </div>
            ),
          },
          { key: 'severity', label: 'Severity' },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'created_at',
            label: 'Reported',
            render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
          },
          {
            key: 'action',
            label: '',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  setSelected(r);
                  setStatus(r.status === 'OPEN' ? 'UNDER_REVIEW' : 'RESOLVED');
                  setNote(r.admin_resolution_note || '');
                }}
              >
                Update
              </Button>
            ),
          },
        ]}
        rows={reports}
        emptyTitle="No security reports"
        emptyDescription="Seller-submitted security reports will appear here."
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Review Security Report'}
      >
        {selected && (
          <form onSubmit={handleResolve} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs text-zinc-700">
              {selected.description}
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              >
                <option value="OPEN">Open</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="RESOLVED">Resolved</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Resolution Note</label>
              <textarea
                required
                minLength={3}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
              <Button type="submit">Save Review</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
