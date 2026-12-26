import React from 'react';
import { getStatusStyle } from '../../utils/statusColors';
import { humanizeStatus } from '../../utils/formatters';

export function StatusBadge({ status, label }) {
  const style = getStatusStyle(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {label || humanizeStatus(status)}
    </span>
  );
}
