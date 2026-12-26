import React from 'react';
import { Menu } from 'lucide-react';
import { ModeBadge } from '../common/ModeBadge';

export function Topbar({ title, user, aiMode, whatsappMode, onOpenMobile, actions }) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-zinc-200/80 px-4 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base font-semibold text-zinc-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {aiMode && (
          <div className="hidden sm:flex items-center gap-2">
            <ModeBadge prefix="AI" mode={aiMode} />
            {whatsappMode && <ModeBadge prefix="WhatsApp" mode={whatsappMode} />}
          </div>
        )}
        {actions}
        {user && (
          <div className="hidden md:flex items-center gap-2.5 pl-2.5 ml-1 border-l border-zinc-200/80">
            <div className="w-8 h-8 rounded-full bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center text-xs font-semibold text-zinc-800">
              {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-zinc-900">{user.full_name}</p>
              <p className="text-[11px] text-zinc-500">{user.role?.replace(/_/g, ' ')}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
