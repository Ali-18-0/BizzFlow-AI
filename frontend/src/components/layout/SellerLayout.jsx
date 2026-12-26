import React, { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Users,
  ShoppingBag,
  MessageSquare,
  FileText,
  BarChart3,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useRole } from '../../hooks/useRole';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const ALL_SELLER_NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' },
  { to: '/app/orders', label: 'Orders', icon: ShoppingBag, perm: 'orders' },
  { to: '/app/conversations', label: 'AI Chat & Handover', icon: MessageSquare, perm: 'conversations' },
  { to: '/app/products', label: 'Products', icon: Package, perm: 'products' },
  { to: '/app/inventory', label: 'Inventory', icon: Boxes, perm: 'inventory' },
  { to: '/app/customers', label: 'Customers', icon: Users, perm: 'customers' },
  { to: '/app/invoices', label: 'Invoices', icon: FileText, perm: 'invoices' },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3, perm: 'analytics' },
  { to: '/app/settings', label: 'Business Settings', icon: Settings, perm: 'settings' },
  { to: '/app/security-report', label: 'Security Report', icon: ShieldAlert, perm: 'security' },
];

export function SellerLayout() {
  const { user, logout } = useAuth();
  const { can } = useRole();
  const { business, aiStatus } = useBusinessContext();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = useMemo(
    () => ALL_SELLER_NAV.filter((item) => can(item.perm)),
    [can]
  );

  const currentNav = navItems.find((n) => n.to === location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      <Sidebar
        brandTitle="BizFlow AI"
        brandSubtitle={business?.name || user?.business_name || 'Seller Workspace'}
        navItems={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
        layoutId="seller-nav-pill"
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          title={currentNav?.label || 'Seller Workspace'}
          user={user}
          aiMode={aiStatus?.ai_available ? 'LIVE' : 'DISABLED'}
          whatsappMode={aiStatus?.whatsapp_mode || 'DISABLED'}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
