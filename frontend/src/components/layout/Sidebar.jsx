import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react';

export function Sidebar({
  brandTitle = 'BizFlow AI',
  brandSubtitle,
  navItems,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
  layoutId = 'active-nav-pill',
}) {
  const location = useLocation();

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-zinc-200/80">
      <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-200/70">
        {!collapsed && (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
                B
              </span>
              <span className="text-sm font-bold tracking-tight text-zinc-900 truncate">
                {brandTitle}
              </span>
            </div>
            {brandSubtitle && (
              <p className="text-[11px] text-zinc-500 truncate mt-0.5 pl-8">{brandSubtitle}</p>
            )}
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
              }`}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-[#F4F4F5] border border-zinc-200/80 rounded-xl -z-0"
                />
              )}
              <Icon className="w-4 h-4 shrink-0 relative z-10" />
              {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-200/70">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100/80 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[70px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-zinc-900/20 backdrop-blur-[2px]" onClick={onCloseMobile} />
          <div className="relative w-64 max-w-[82vw] h-full shadow-elevated">{content}</div>
        </div>
      )}
    </>
  );
}
