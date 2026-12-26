import React, { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { businessService } from '../../services/businessService';
import { authService } from '../../services/authService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { STAFF_ROLES } from '../../utils/constants';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';

export function SettingsPage() {
  const { business, refreshBusiness } = useBusinessContext();
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', category: '', phone: '', address: '', currency: 'PKR' });
  const [staff, setStaff] = useState([]);
  const [staffForm, setStaffForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'SALES_STAFF',
  });

  useEffect(() => {
    if (business) {
      setForm({
        name: business.name || '',
        category: business.category || '',
        phone: business.phone || '',
        address: business.address || '',
        currency: business.currency || 'PKR',
      });
    }
    authService.listStaff().then(setStaff).catch(() => {});
  }, [business]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await businessService.updateMe(form);
      await refreshBusiness();
      addToast('Business profile updated', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await authService.addStaff(staffForm);
      addToast('Staff account created', 'success');
      setStaffForm({ full_name: '', email: '', password: '', role: 'SALES_STAFF' });
      setStaff(await authService.listStaff());
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Business Settings & Team</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Update your business profile and manage scoped RBAC staff accounts
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900">Business Profile</h3>
          {business?.verification_status && <StatusBadge status={business.verification_status} />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Business Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Category</label>
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Currency</label>
            <input
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm">Save Changes</Button>
        </div>
      </form>

      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">Team Members (RBAC)</h3>
          <p className="text-xs text-zinc-500">Add Sales, Inventory, or Delivery staff scoped to your business</p>
        </div>

        <div className="divide-y divide-zinc-200/60 border border-zinc-200/80 rounded-xl">
          {staff.map((m) => (
            <div key={m.id} className="px-4 py-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-zinc-900">{m.full_name}</p>
                <p className="text-zinc-500">{m.email}</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F4F4F5] border border-zinc-200 text-[11px] font-medium text-zinc-700">
                {m.role}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            required
            placeholder="Full Name"
            value={staffForm.full_name}
            onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs"
          />
          <input
            required
            type="email"
            placeholder="Staff Email"
            value={staffForm.email}
            onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Temp Password"
            value={staffForm.password}
            onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs"
          />
          <div className="flex gap-2">
            <select
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              className="flex-1 px-2.5 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs"
            >
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <Button type="submit" size="xs">
              <UserPlus className="w-3.5 h-3.5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
