import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export function SellerVerificationPage() {
  const { addToast } = useToast();
  const [businesses, setBusinesses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('APPROVED');
  const [note, setNote] = useState('');

  const load = async () => {
    try {
      setBusinesses(await adminService.listBusinesses());
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDecision = async (e) => {
    e.preventDefault();
    try {
      await adminService.decideVerification(selected.id, { status, note });
      addToast(`Verification updated for ${selected.name}`, 'success');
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
        <h2 className="text-xl font-bold text-zinc-900">Seller Verification Queue</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Approve, reject, or request more info with a mandatory audit reason
        </p>
      </div>

      <DataTable
        columns={[
          { key: 'name', label: 'Business' },
          { key: 'category', label: 'Category' },
          { key: 'verification_status', label: 'Status', render: (r) => <StatusBadge status={r.verification_status} /> },
          {
            key: 'verification_note',
            label: 'Last Decision Note',
            render: (r) => <span className="text-xs text-zinc-500">{r.verification_note || '—'}</span>,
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
                  setStatus('APPROVED');
                  setNote('');
                }}
              >
                Review
              </Button>
            ),
          },
        ]}
        rows={businesses}
        emptyTitle="No sellers in queue"
        emptyDescription="Newly onboarded businesses will appear here for verification."
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Verify Seller — ${selected?.name || ''}`}
      >
        <form onSubmit={handleDecision} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Decision</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              <option value="APPROVED">Approve Seller</option>
              <option value="MORE_INFO_REQUESTED">Request More Info</option>
              <option value="REJECTED">Reject</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Reason / Audit Note</label>
            <textarea
              required
              minLength={3}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Document verification details or missing items..."
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button type="submit">Record Decision</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
