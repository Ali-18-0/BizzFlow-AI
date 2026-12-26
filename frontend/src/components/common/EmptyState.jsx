import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="bg-white border border-zinc-200/80 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-xl bg-[#F4F4F5] border border-zinc-200/70 flex items-center justify-center text-zinc-500 mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-zinc-900">{title}</h4>
      {description && <p className="text-xs text-zinc-500 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
