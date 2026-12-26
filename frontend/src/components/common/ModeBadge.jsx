import React from 'react';
import { getStatusStyle } from '../../utils/statusColors';

export function ModeBadge({ mode = 'DISABLED', prefix }) {
  const normalized = String(mode || 'DISABLED').toUpperCase();
  const style = getStatusStyle(normalized);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {prefix ? `${prefix}: ` : ''}
      {normalized}
    </span>
  );
}
