import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Button } from '../common/Button';

export function AiDisabledBanner({ reason }) {
  return (
    <div className="bg-white border border-zinc-200/90 rounded-2xl p-4 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center text-zinc-700 shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-zinc-900">AI Agent Service Disabled</p>
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
              DISABLED
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            {reason || 'The shared Groq AI agent is not enabled by System Admin. Manual orders and human chat replies remain fully active.'}
          </p>
        </div>
      </div>
      <Link to="/app/orders" className="shrink-0">
        <Button variant="secondary" size="sm">
          Manual Order Entry
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </Link>
    </div>
  );
}
