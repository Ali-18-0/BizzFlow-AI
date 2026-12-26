import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShoppingBag,
  Clock,
  AlertTriangle,
  Users,
  Plus,
  MessageSquare,
  ArrowUpRight,
} from 'lucide-react';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { businessService } from '../../services/businessService';
import { MOCK_ANALYTICS } from '../../services/mockData';
import { formatCurrency, formatShortDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { CardSkeletonGrid } from '../../components/common/Skeleton';
import { AiDisabledBanner } from '../../components/ai/AiDisabledBanner';
import { StatusBadge } from '../../components/common/StatusBadge';

export function DashboardPage() {
  const { business, aiStatus } = useBusinessContext();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offlineFallback, setOfflineFallback] = useState(false);

  useEffect(() => {
    businessService
      .getAnalytics()
      .then((data) => {
        setAnalytics(data);
        setOfflineFallback(false);
      })
      .catch(() => {
        setAnalytics(MOCK_ANALYTICS);
        setOfflineFallback(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const currency = business?.currency || 'PKR';

  const kpis = analytics
    ? [
        {
          label: 'Confirmed Revenue',
          value: formatCurrency(analytics.total_revenue, currency),
          sub: `${analytics.delivered_orders} delivered orders`,
          icon: ShoppingBag,
        },
        {
          label: 'Pending Approvals',
          value: String(analytics.pending_approvals),
          sub: 'Draft & customer-confirmed',
          icon: Clock,
        },
        {
          label: 'Low Stock Alerts',
          value: String(analytics.low_stock_count),
          sub: 'Variants at or below threshold',
          icon: AlertTriangle,
        },
        {
          label: 'Active Customers',
          value: String(analytics.active_customers),
          sub: `${analytics.total_orders} total orders`,
          icon: Users,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">
              {business?.name || 'Seller Overview'}
            </h2>
            {business?.verification_status && (
              <StatusBadge status={business.verification_status} />
            )}
            {offlineFallback && (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                SIMULATED FALLBACK
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            {business?.category || 'Business'} workspace • Strict tenant-isolated data
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/app/conversations">
            <Button variant="secondary" size="sm">
              <MessageSquare className="w-3.5 h-3.5" />
              Simulated Chat
            </Button>
          </Link>
          <Link to="/app/orders">
            <Button size="sm">
              <Plus className="w-3.5 h-3.5" />
              New Order
            </Button>
          </Link>
        </div>
      </div>

      {/* AI Disabled Banner when Admin has not enabled Groq */}
      {!aiStatus?.ai_available && <AiDisabledBanner reason={aiStatus?.reason} />}

      {/* KPI Bento Cards */}
      {loading ? (
        <CardSkeletonGrid count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.05 }}
                className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500">{kpi.label}</span>
                  <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-zinc-700">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold tracking-tight text-zinc-900 mt-3 tabular-nums">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1">{kpi.sub}</p>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Revenue Chart + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">7-Day Order Revenue</h3>
              <p className="text-xs text-zinc-500">Excludes drafts and cancelled orders</p>
            </div>
            <Link
              to="/app/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.daily_trend || []}>
                <defs>
                  <linearGradient id="neutralArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#18181B" stopOpacity={0.14} />
                    <stop offset="100%" stopColor="#18181B" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatShortDate}
                  tick={{ fontSize: 11, fill: '#71717A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#71717A' }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E4E4E7',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#18181B"
                  strokeWidth={2}
                  fill="url(#neutralArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Order Status Mix</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Live pipeline across all orders</p>
            <div className="mt-5 space-y-2.5">
              {(analytics?.status_breakdown || []).length === 0 ? (
                <p className="text-xs text-zinc-400 py-6 text-center">No orders recorded yet.</p>
              ) : (
                analytics.status_breakdown.map((row) => (
                  <div
                    key={row.status}
                    className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0"
                  >
                    <StatusBadge status={row.status} />
                    <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                      {row.count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-200/70">
            <Link to="/app/inventory" className="block">
              <Button variant="subtle" className="w-full" size="sm">
                Inspect Stock Ledger
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
