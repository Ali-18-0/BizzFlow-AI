/**
 * Clean fallback mock data used ONLY when backend is offline and mock mode is toggled on.
 */
export const MOCK_ANALYTICS = {
  total_revenue: 84500,
  total_orders: 19,
  pending_approvals: 3,
  low_stock_count: 2,
  active_customers: 12,
  delivered_orders: 11,
  daily_trend: [
    { date: '2026-12-20', revenue: 8200, orders: 2 },
    { date: '2026-12-21', revenue: 12400, orders: 3 },
    { date: '2026-12-22', revenue: 9500, orders: 2 },
    { date: '2026-12-23', revenue: 15800, orders: 4 },
    { date: '2026-12-24', revenue: 11200, orders: 3 },
    { date: '2026-12-25', revenue: 14900, orders: 3 },
    { date: '2026-12-26', revenue: 12500, orders: 2 },
  ],
  status_breakdown: [
    { status: 'DRAFT', count: 2 },
    { status: 'CUSTOMER_CONFIRMED', count: 1 },
    { status: 'CONFIRMED', count: 3 },
    { status: 'DISPATCHED', count: 2 },
    { status: 'DELIVERED', count: 11 },
  ],
};

export const MOCK_AI_STATUS = {
  ai_enabled: false,
  ai_configured: false,
  ai_available: false,
  model_name: 'llama-3.3-70b-versatile',
  whatsapp_mode: 'DISABLED',
  whatsapp_live_enabled: false,
  reason: 'Backend offline (Simulated fallback mode).',
};
