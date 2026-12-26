import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, BadgeCheck, ShoppingBag, ShieldAlert, Cpu, MessageCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { CardSkeletonGrid } from '../../components/common/Skeleton';
import { ModeBadge } from '../../components/common/ModeBadge';
import { Button } from '../../components/common/Button';

export function AdminDashboardPage() {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getStats()
      .then(setStats)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: 'Total Businesses', value: stats.total_businesses, sub: `${stats.active_businesses} active`, icon: Building2 },
        { label: 'Pending Verifications', value: stats.pending_verifications, sub: 'Awaiting admin review', icon: BadgeCheck },
        { label: 'Platform Orders', value: stats.total_orders, sub: 'Across all tenants', icon: ShoppingBag },
        { label: 'Open Security Reports', value: stats.open_security_reports, sub: 'Open & under review', icon: ShieldAlert },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Platform Governance Overview</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Monitor tenants, global Groq AI state, WhatsApp webhook safety, and compliance queues
        </p>
      </div>

      {loading ? (
        <CardSkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, idx) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.05 }}
                className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500">{c.label}</span>
                  <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-zinc-700">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-zinc-900 mt-3 tabular-nums">{c.value}</p>
                <p className="text-[11px] text-zinc-500 mt-1">{c.sub}</p>
              </motion.div>
            );
          })}
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-zinc-800">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">Shared Groq AI Agent</h3>
                  <p className="text-xs text-zinc-500">
                    Key status: {stats.groq_configured ? 'Configured (Masked)' : 'Not configured'}
                  </p>
                </div>
              </div>
              <ModeBadge mode={stats.ai_enabled ? 'LIVE' : 'DISABLED'} />
            </div>
            <Link to="/admin/ai-control">
              <Button variant="secondary" size="sm">Manage Groq AI Control</Button>
            </Link>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-zinc-800">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">WhatsApp Webhook Control</h3>
                  <p className="text-xs text-zinc-500">
                    Live webhook: {stats.whatsapp_live_enabled ? 'Enabled' : 'OFF by default'}
                  </p>
                </div>
              </div>
              <ModeBadge mode={stats.whatsapp_global_mode} />
            </div>
            <Link to="/admin/whatsapp">
              <Button variant="secondary" size="sm">Configure WhatsApp Mappings</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
