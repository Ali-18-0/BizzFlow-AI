import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';

export function BusinessesPage() {
  const { addToast } = useToast();
  const [businesses, setBusinesses] = useState([]);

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

  const handleToggle = async (biz) => {
    try {
      await adminService.toggleBusinessActive(biz.id);
      addToast(`Updated active state for ${biz.name}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Registered Businesses</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          All seller tenants created through dynamic onboarding (no hardcoded sellers)
        </p>
      </div>

      <DataTable
        columns={[
          {
            key: 'name',
            label: 'Business',
            render: (r) => (
              <div>
                <p className="font-semibold text-zinc-900 text-sm">{r.name}</p>
                <p className="text-xs text-zinc-500">{r.category} • {r.currency}</p>
              </div>
            ),
          },
          {
            key: 'verification_status',
            label: 'Verification',
            render: (r) => <StatusBadge status={r.verification_status} />,
          },
          {
            key: 'is_active',
            label: 'State',
            render: (r) => <StatusBadge status={r.is_active ? 'LIVE' : 'DISABLED'} label={r.is_active ? 'Active' : 'Suspended'} />,
          },
          {
            key: 'created_at',
            label: 'Created',
            render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
          },
          {
            key: 'action',
            label: '',
            align: 'right',
            render: (r) => (
              <Button variant="secondary" size="xs" onClick={() => handleToggle(r)}>
                {r.is_active ? 'Suspend' : 'Activate'}
              </Button>
            ),
          },
        ]}
        rows={businesses}
        emptyTitle="No businesses registered yet"
        emptyDescription="When sellers sign up and complete onboarding, they will appear here."
      />
    </div>
  );
}
