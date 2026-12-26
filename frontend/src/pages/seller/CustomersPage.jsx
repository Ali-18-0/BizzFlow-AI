import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { useToast } from '../../hooks/useToast';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export function CustomersPage() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    default_address: '',
    notes: '',
  });

  const load = async () => {
    try {
      setCustomers(await customerService.list());
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await customerService.create(form);
      addToast('Customer added', 'success');
      setOpen(false);
      setForm({ full_name: '', phone: '', email: '', default_address: '', notes: '' });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Customers</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Business-scoped directory with factual, transaction-based risk signals
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" /> Add Customer
        </Button>
      </div>

      <DataTable
        columns={[
          {
            key: 'full_name',
            label: 'Customer',
            render: (r) => (
              <div>
                <p className="font-semibold text-zinc-900 text-sm">{r.full_name}</p>
                <p className="text-xs text-zinc-500">{r.phone}</p>
              </div>
            ),
          },
          {
            key: 'default_address',
            label: 'Address',
            render: (r) => <span className="text-xs text-zinc-600">{r.default_address || '—'}</span>,
          },
          {
            key: 'total_orders',
            label: 'Orders',
            align: 'right',
            render: (r) => (
              <span className="tabular-nums text-xs font-medium">
                {r.total_orders} ({r.cancelled_orders} cancelled)
              </span>
            ),
          },
          {
            key: 'risk_level',
            label: 'Transaction Signal',
            render: (r) => (
              <div>
                <StatusBadge status={r.risk_level} />
                {r.risk_reason && (
                  <p className="text-[11px] text-zinc-500 mt-1 max-w-xs">{r.risk_reason}</p>
                )}
              </div>
            ),
          },
        ]}
        rows={customers}
        emptyTitle="No customers yet"
        emptyDescription="Add customers to pre-fill order addresses and track order history."
        emptyAction={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Customer
          </Button>
        }
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Add Customer">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Phone</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 0000000"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Email (Optional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Default Delivery Address</label>
            <textarea
              rows={2}
              value={form.default_address}
              onChange={(e) => setForm({ ...form, default_address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Customer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
