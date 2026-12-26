import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { inventoryService } from '../../services/inventoryService';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export function InventoryPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [adjustItem, setAdjustItem] = useState(null);
  const [changeAmount, setChangeAmount] = useState('');
  const [reason, setReason] = useState('');

  const load = async () => {
    try {
      const [inv, txs] = await Promise.all([
        inventoryService.list(),
        inventoryService.transactions(),
      ]);
      setItems(inv);
      setTransactions(txs);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await inventoryService.adjust({
        variant_id: adjustItem.variant_id,
        change_amount: Number(changeAmount),
        reason,
      });
      addToast('Stock adjusted and logged in ledger', 'success');
      setAdjustItem(null);
      setChangeAmount('');
      setReason('');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const lowStockCount = items.filter((i) => i.is_low_stock).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Inventory & Stock Ledger</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Every stock adjustment requires a mandatory audit reason. Draft orders never deduct stock.
          </p>
        </div>
        {lowStockCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs font-medium text-rose-800">
            <AlertTriangle className="w-3.5 h-3.5" />
            {lowStockCount} variant{lowStockCount > 1 ? 's' : ''} at or below low-stock threshold
          </div>
        )}
      </div>

      <DataTable
        columns={[
          { key: 'product_name', label: 'Product' },
          { key: 'variant_label', label: 'Variant' },
          {
            key: 'stock_quantity',
            label: 'Stock',
            align: 'right',
            render: (r) => (
              <span
                className={`font-semibold tabular-nums ${
                  r.is_low_stock ? 'text-rose-700' : 'text-zinc-900'
                }`}
              >
                {r.stock_quantity}
              </span>
            ),
          },
          { key: 'low_stock_threshold', label: 'Alert At', align: 'right' },
          {
            key: 'actions',
            label: '',
            align: 'right',
            render: (r) => (
              <Button variant="secondary" size="xs" onClick={() => setAdjustItem(r)}>
                <SlidersHorizontal className="w-3.5 h-3.5" /> Adjust
              </Button>
            ),
          },
        ]}
        rows={items}
        emptyTitle="No inventory variants"
        emptyDescription="Create products with variants first to track stock levels."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-900">Recent Inventory Transactions</h3>
        <DataTable
          columns={[
            {
              key: 'created_at',
              label: 'Timestamp',
              render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
            },
            {
              key: 'product_name',
              label: 'Item',
              render: (r) => (
                <div>
                  <p className="text-xs font-semibold text-zinc-900">{r.product_name}</p>
                  <p className="text-[11px] text-zinc-500">{r.variant_label}</p>
                </div>
              ),
            },
            {
              key: 'change_amount',
              label: 'Delta',
              align: 'right',
              render: (r) => (
                <span
                  className={`font-semibold tabular-nums ${
                    r.change_amount > 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {r.change_amount > 0 ? `+${r.change_amount}` : r.change_amount}
                </span>
              ),
            },
            {
              key: 'new_quantity',
              label: 'New Qty',
              align: 'right',
              render: (r) => <span className="tabular-nums font-medium">{r.new_quantity}</span>,
            },
            { key: 'reason', label: 'Mandatory Reason' },
          ]}
          rows={transactions}
          emptyTitle="No stock movements yet"
          emptyDescription="Manual stock adjustments and confirmed order deductions will appear here."
        />
      </div>

      <Modal
        open={Boolean(adjustItem)}
        onClose={() => setAdjustItem(null)}
        title={`Adjust Stock — ${adjustItem?.product_name || ''}`}
        subtitle={`Current stock: ${adjustItem?.stock_quantity ?? 0} (${adjustItem?.variant_label || ''})`}
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Quantity Change (positive to add, negative to deduct)
            </label>
            <input
              required
              type="number"
              value={changeAmount}
              onChange={(e) => setChangeAmount(e.target.value)}
              placeholder="e.g. +15 or -3"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Mandatory Reason
            </label>
            <textarea
              required
              minLength={3}
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Supplier restock batch #42, or Damaged item write-off"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAdjustItem(null)}>Cancel</Button>
            <Button type="submit">Commit Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
