import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Cpu,
  MessageCircle,
  BadgeCheck,
  ShieldAlert,
  ScrollText,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Platform Overview', icon: LayoutDashboard },
  { to: '/admin/businesses', label: 'Businesses', icon: Building2 },
  { to: '/admin/ai-control', label: 'AI Control (Groq)', icon: Cpu },
  { to: '/admin/whatsapp', label: 'WhatsApp Mappings', icon: MessageCircle },
  { to: '/admin/verifications', label: 'Seller Verification', icon: BadgeCheck },
  { to: '/admin/security-reports', label: 'Security Reports', icon: ShieldAlert },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav = ADMIN_NAV.find((n) => n.to === location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      <Sidebar
        brandTitle="BizFlow Admin"
        brandSubtitle="System Governance"
        navItems={ADMIN_NAV}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
        layoutId="admin-nav-pill"
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          title={currentNav?.label || 'Admin Portal'}
          user={user}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
