import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';

export function AuditLogsPage() {
  const { addToast } = useToast();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    adminService
      .listAuditLogs()
      .then(setLogs)
      .catch((err) => addToast(err.message, 'error'));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Audit Logs</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Immutable log of AI config updates, WhatsApp mode toggles, verifications, and account actions
        </p>
      </div>

      <DataTable
        columns={[
          {
            key: 'created_at',
            label: 'Timestamp',
            render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
          },
          {
            key: 'action',
            label: 'Action',
            render: (r) => (
              <span className="px-2 py-0.5 rounded-md bg-[#F4F4F5] border border-zinc-200 text-[11px] font-mono text-zinc-800">
                {r.action}
              </span>
            ),
          },
          {
            key: 'actor_email',
            label: 'Actor',
            render: (r) => <span className="text-xs text-zinc-700">{r.actor_email || 'System'}</span>,
          },
          {
            key: 'details',
            label: 'Details',
            render: (r) => <span className="text-xs text-zinc-600">{r.details || '—'}</span>,
          },
        ]}
        rows={logs}
        emptyTitle="No audit events yet"
        emptyDescription="Administrative and security-sensitive actions will be logged here."
      />
    </div>
  );
}
