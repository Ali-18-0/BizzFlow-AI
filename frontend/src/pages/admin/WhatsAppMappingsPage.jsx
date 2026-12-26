import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { WHATSAPP_MODES } from '../../utils/constants';
import { DataTable } from '../../components/common/DataTable';
import { ModeBadge } from '../../components/common/ModeBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export function WhatsAppMappingsPage() {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [mappings, setMappings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    phone_number_id: '',
    display_phone: '',
    mode: 'DISABLED',
    webhook_active: false,
  });

  const load = async () => {
    try {
      const [s, m] = await Promise.all([
        adminService.getStats(),
        adminService.listWhatsAppMappings(),
      ]);
      setStats(s);
      setMappings(m);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleGlobalModeChange = async (mode) => {
    try {
      await adminService.updateGlobalWhatsAppMode({
        whatsapp_global_mode: mode,
        whatsapp_live_enabled: mode === 'LIVE',
      });
      addToast(`Global WhatsApp mode set to ${mode}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveMapping = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateWhatsAppMapping(editing.business_id, form);
      addToast(`Updated WhatsApp mapping for ${editing.business_name}`, 'success');
      setEditing(null);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">WhatsApp Mappings & Webhook Mode</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Live webhooks are OFF by default. Phone Number IDs are always masked and raw secrets are never shown.
        </p>
      </div>

      {stats && (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-zinc-900">Global Platform Mode</p>
              <ModeBadge mode={stats.whatsapp_global_mode} />
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Select the permitted WhatsApp mode across the platform
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {WHATSAPP_MODES.map((m) => (
              <Button
                key={m}
                size="xs"
                variant={stats.whatsapp_global_mode === m ? 'primary' : 'secondary'}
                onClick={() => handleGlobalModeChange(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        </div>
      )}

      <DataTable
        columns={[
          { key: 'business_name', label: 'Business' },
          {
            key: 'display_phone',
            label: 'Display Phone',
            render: (r) => <span className="text-xs text-zinc-600">{r.display_phone || 'Not mapped'}</span>,
          },
          {
            key: 'phone_number_id_masked',
            label: 'Phone ID (Masked)',
            render: (r) => <span className="text-xs font-mono text-zinc-500">{r.phone_number_id_masked || '—'}</span>,
          },
          { key: 'mode', label: 'Mode', render: (r) => <ModeBadge mode={r.mode} /> },
          {
            key: 'action',
            label: '',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  setEditing(r);
                  setForm({
                    phone_number_id: '',
                    display_phone: r.display_phone || '',
                    mode: r.mode || 'DISABLED',
                    webhook_active: r.webhook_active || false,
                  });
                }}
              >
                Configure
              </Button>
            ),
          },
        ]}
        rows={mappings}
        emptyTitle="No businesses to map"
        emptyDescription="Registered businesses will appear here for WhatsApp mode configuration."
      />

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`WhatsApp Mapping — ${editing?.business_name || ''}`}
      >
        <form onSubmit={handleSaveMapping} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Mode</label>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              {WHATSAPP_MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Display Phone Number</label>
            <input
              value={form.display_phone}
              onChange={(e) => setForm({ ...form, display_phone: e.target.value })}
              placeholder="+92 300 1234567"
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              WhatsApp Phone Number ID (Stored masked)
            </label>
            <input
              value={form.phone_number_id}
              onChange={(e) => setForm({ ...form, phone_number_id: e.target.value })}
              placeholder="Leave blank to keep existing"
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={form.webhook_active}
              onChange={(e) => setForm({ ...form, webhook_active: e.target.checked })}
            />
            Activate live webhook for this seller (requires LIVE mode)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit">Save Mapping</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
