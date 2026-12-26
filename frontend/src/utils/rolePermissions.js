export const ROLE_PERMISSIONS = {
  OWNER: ['dashboard', 'products', 'inventory', 'customers', 'orders', 'conversations', 'invoices', 'analytics', 'settings', 'security'],
  SALES_STAFF: ['dashboard', 'products', 'customers', 'orders', 'conversations', 'invoices', 'security'],
  INVENTORY_STAFF: ['dashboard', 'products', 'inventory', 'orders', 'security'],
  DELIVERY_STAFF: ['dashboard', 'orders', 'invoices', 'security'],
  SYSTEM_ADMIN: ['admin_dashboard', 'businesses', 'whatsapp', 'ai_control', 'verifications', 'security_reports', 'audit_logs'],
};

export function hasPermission(role, feature) {
  if (!role) return false;
  const list = ROLE_PERMISSIONS[role] || [];
  return list.includes(feature);
}
