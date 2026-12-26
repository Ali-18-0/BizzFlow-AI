import React from 'react';
import { EmptyState } from './EmptyState';

export function DataTable({ columns, rows, emptyTitle, emptyDescription, emptyAction, onRowClick }) {
  if (!rows || rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No records yet'}
        description={emptyDescription || 'Records will appear here once created.'}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-subtle overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200/80 bg-[#FAFAFA]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/60">
            {rows.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-zinc-50/90' : 'hover:bg-zinc-50/50'}`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-sm text-zinc-800 ${col.align === 'right' ? 'text-right tabular-nums' : ''} ${col.className || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
