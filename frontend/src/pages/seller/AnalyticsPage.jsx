import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { businessService } from '../../services/businessService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { MOCK_ANALYTICS } from '../../services/mockData';
import { formatCurrency, formatShortDate } from '../../utils/formatters';

export function AnalyticsPage() {
  const { business } = useBusinessContext();
  const [data, setData] = useState(null);

  useEffect(() => {
    businessService
      .getAnalytics()
      .then(setData)
      .catch(() => setData(MOCK_ANALYTICS));
  }, []);

  const currency = business?.currency || 'PKR';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Analytics</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Revenue velocity, order volume, and operational funnel metrics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle">
          <h3 className="text-sm font-semibold text-zinc-900">Daily Revenue ({currency})</h3>
          <p className="text-xs text-zinc-500 mb-4">Confirmed & fulfilled revenue over the past 7 days</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.daily_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => formatCurrency(v, currency)}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E4E4E7', borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#18181B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle">
          <h3 className="text-sm font-semibold text-zinc-900">Daily Order Count</h3>
          <p className="text-xs text-zinc-500 mb-4">All created orders including drafts</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.daily_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E4E4E7', borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="orders" fill="#52525B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
