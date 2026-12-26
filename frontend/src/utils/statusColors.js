/**
 * Ultra-clean neutral status palette with subtle semantic indicator dots.
 * Avoids heavy saturated backgrounds or blue washes.
 */
export const STATUS_STYLES = {
  DRAFT: { dot: 'bg-zinc-400', pill: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
  CUSTOMER_CONFIRMED: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  CONFIRMED: { dot: 'bg-zinc-900', pill: 'bg-zinc-100 text-zinc-900 border-zinc-300' },
  PACKED: { dot: 'bg-zinc-700', pill: 'bg-zinc-100 text-zinc-800 border-zinc-200' },
  DISPATCHED: { dot: 'bg-zinc-700', pill: 'bg-zinc-100 text-zinc-800 border-zinc-200' },
  OUT_FOR_DELIVERY: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  DELIVERED: { dot: 'bg-emerald-500', pill: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80' },
  CANCELLED: { dot: 'bg-rose-500', pill: 'bg-rose-50/70 text-rose-800 border-rose-200/80' },
  EXCEPTION: { dot: 'bg-rose-500', pill: 'bg-rose-50/70 text-rose-800 border-rose-200/80' },

  PAID: { dot: 'bg-emerald-500', pill: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80' },
  UNPAID: { dot: 'bg-zinc-400', pill: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
  PENDING: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  REFUNDED: { dot: 'bg-zinc-500', pill: 'bg-zinc-100 text-zinc-700 border-zinc-200' },

  APPROVED: { dot: 'bg-emerald-500', pill: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80' },
  REJECTED: { dot: 'bg-rose-500', pill: 'bg-rose-50/70 text-rose-800 border-rose-200/80' },
  MORE_INFO_REQUESTED: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },

  NORMAL: { dot: 'bg-emerald-500', pill: 'bg-zinc-50 text-zinc-700 border-zinc-200' },
  ELEVATED: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  REVIEW_REQUIRED: { dot: 'bg-rose-500', pill: 'bg-rose-50/70 text-rose-800 border-rose-200/80' },

  OPEN: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  UNDER_REVIEW: { dot: 'bg-zinc-700', pill: 'bg-zinc-100 text-zinc-800 border-zinc-200' },
  RESOLVED: { dot: 'bg-emerald-500', pill: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80' },
  DISMISSED: { dot: 'bg-zinc-400', pill: 'bg-zinc-100 text-zinc-600 border-zinc-200' },

  DISABLED: { dot: 'bg-zinc-400', pill: 'bg-zinc-100 text-zinc-600 border-zinc-200' },
  SIMULATED: { dot: 'bg-amber-500', pill: 'bg-amber-50/70 text-amber-800 border-amber-200/80' },
  TEST: { dot: 'bg-zinc-700', pill: 'bg-zinc-100 text-zinc-800 border-zinc-300' },
  LIVE: { dot: 'bg-emerald-500', pill: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/80' },
};

export function getStatusStyle(status) {
  return (
    STATUS_STYLES[status] || {
      dot: 'bg-zinc-400',
      pill: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    }
  );
}
