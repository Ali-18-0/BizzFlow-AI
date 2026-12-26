export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const BUSINESS_CATEGORIES = [
  { id: 'Clothing', label: 'Clothing & Apparel', hint: 'Size & color variants, seasonal drops' },
  { id: 'Food', label: 'Food & Bakery', hint: 'Portions, spice levels, fast local delivery' },
  { id: 'Grocery', label: 'Grocery & Essentials', hint: 'Weight packs, high-turnover stock' },
  { id: 'Electronics', label: 'Electronics & Gadgets', hint: 'SKU tracking, serial warranties' },
  { id: 'Custom', label: 'Custom Category', hint: 'Enter your own industry or niche' },
];

export const ORDER_STATUS_FLOW = [
  'DRAFT',
  'CUSTOMER_CONFIRMED',
  'CONFIRMED',
  'PACKED',
  'DISPATCHED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export const WHATSAPP_MODES = ['DISABLED', 'SIMULATED', 'TEST', 'LIVE'];

export const STAFF_ROLES = [
  { value: 'SALES_STAFF', label: 'Sales Staff' },
  { value: 'INVENTORY_STAFF', label: 'Inventory Staff' },
  { value: 'DELIVERY_STAFF', label: 'Delivery Staff' },
];
