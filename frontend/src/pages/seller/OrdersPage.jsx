import React, { useEffect, useState } from 'react';
import { Plus, FileDown, CheckCircle2 } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { inventoryService } from '../../services/inventoryService';
import { customerService } from '../../services/customerService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { formatCurrency, formatDateTime, humanizeStatus } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Drawer } from '../../components/common/Drawer';

const NEXT_ACTIONS = {
  DRAFT: ['CUSTOMER_CONFIRMED', 'CANCELLED'],
  CUSTOMER_CONFIRMED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED', 'EXCEPTION'],
  PACKED: ['DISPATCHED', 'EXCEPTION'],
  DISPATCHED: ['OUT_FOR_DELIVERY', 'DELIVERED', 'EXCEPTION'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'EXCEPTION'],
  EXCEPTION: ['CONFIRMED', 'CANCELLED'],
};

export function OrdersPage() {
  const { business } = useBusinessContext();
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [variants, setVariants] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [form, setForm] = useState({
    customer_id: '',
    customer_name: '',
    customer_phone: '',
    delivery_address: '',
    payment_method: 'COD',
    delivery_fee: '0',
    variant_id: '',
    quantity: '1',
    initial_status: 'DRAFT',
    notes: '',
  });

  const load = async () => {
    try {
      const [ord, inv, cust] = await Promise.all([
        orderService.list(statusFilter),
        inventoryService.list(),
        customerService.list(),
      ]);
      setOrders(ord);
      setVariants(inv);
      setCustomers(cust);
      if (selectedOrder) {
        const refreshed = ord.find((o) => o.id === selectedOrder.id);
        if (refreshed) setSelectedOrder(refreshed);
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const created = await orderService.create({
        customer_id: form.customer_id ? Number(form.customer_id) : null,
        customer_name: form.customer_name || null,
        customer_phone: form.customer_phone || null,
        delivery_address: form.delivery_address || null,
        payment_method: form.payment_method,
        delivery_fee: Number(form.delivery_fee || 0),
        notes: form.notes || null,
        source: 'MANUAL',
        initial_status: form.initial_status,
        items: [{ variant_id: Number(form.variant_id), quantity: Number(form.quantity || 1) }],
      });
      addToast(`Order ${created.order_number} created (stock not deducted yet)`, 'success');
      setCreateOpen(false);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTransition = async (order, targetStatus) => {
    try {
      const updated = await orderService.transition(order.id, { target_status: targetStatus });
      setSelectedOrder(updated);
      addToast(
        targetStatus === 'CONFIRMED'
          ? 'Order approved & stock committed transactionally'
          : `Order moved to ${humanizeStatus(targetStatus)}`,
        'success'
      );
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handlePaymentUpdate = async (order, payment_status) => {
    try {
      const updated = await orderService.updatePayment(order.id, { payment_status });
      setSelectedOrder(updated);
      addToast(`Payment marked ${payment_status}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const currency = business?.currency || 'PKR';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Orders & Fulfillment</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Drafts do not deduct stock. Approving a Customer Confirmed order commits inventory atomically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="CUSTOMER_CONFIRMED">Customer Confirmed</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PACKED">Packed</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" /> Manual Order
          </Button>
        </div>
      </div>

      <DataTable
        onRowClick={(row) => setSelectedOrder(row)}
        columns={[
          {
            key: 'order_number',
            label: 'Order #',
            render: (r) => (
              <div>
                <p className="font-semibold text-zinc-900 text-xs tabular-nums">{r.order_number}</p>
                <p className="text-[11px] text-zinc-400">{r.source}</p>
              </div>
            ),
          },
          {
            key: 'customer_name',
            label: 'Customer',
            render: (r) => (
              <div>
                <p className="text-xs font-medium text-zinc-900">{r.customer_name || 'Walk-in'}</p>
                <p className="text-[11px] text-zinc-500">{r.customer_phone || '—'}</p>
              </div>
            ),
          },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'payment_status',
            label: 'Payment',
            render: (r) => <StatusBadge status={r.payment_status} />,
          },
          {
            key: 'total_amount',
            label: 'Total',
            align: 'right',
            render: (r) => (
              <span className="font-semibold tabular-nums">
                {formatCurrency(r.total_amount, currency)}
              </span>
            ),
          },
        ]}
        rows={orders}
        emptyTitle="No orders found"
        emptyDescription="Create a manual order or approve a draft from Simulated Chat."
        emptyAction={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" /> Create Manual Order
          </Button>
        }
      />

      {/* Order Slide-Over Detail Drawer */}
      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder?.order_number || 'Order Details'}
        subtitle={selectedOrder ? `Created ${formatDateTime(selectedOrder.created_at)}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-200/70">
              <div className="flex items-center gap-2">
                <StatusBadge status={selectedOrder.status} />
                <StatusBadge status={selectedOrder.payment_status} />
                {selectedOrder.stock_committed && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-zinc-100 text-zinc-700 border border-zinc-200">
                    <CheckCircle2 className="w-3 h-3" /> Stock Committed
                  </span>
                )}
              </div>
              <Button
                variant="secondary"
                size="xs"
                onClick={() =>
                  orderService.downloadInvoicePdf(selectedOrder.id, selectedOrder.order_number)
                }
              >
                <FileDown className="w-3.5 h-3.5" /> PDF Invoice
              </Button>
            </div>

            {/* Transition Actions */}
            {(NEXT_ACTIONS[selectedOrder.status] || []).length > 0 && (
              <div className="bg-[#FAFAFA] border border-zinc-200/80 rounded-2xl p-4 space-y-2.5">
                <p className="text-xs font-semibold text-zinc-900">Next Workflow Action</p>
                <div className="flex flex-wrap gap-2">
                  {NEXT_ACTIONS[selectedOrder.status].map((nextSt) => (
                    <Button
                      key={nextSt}
                      size="xs"
                      variant={nextSt === 'CANCELLED' || nextSt === 'EXCEPTION' ? 'danger' : 'primary'}
                      onClick={() => handleTransition(selectedOrder, nextSt)}
                    >
                      {nextSt === 'CONFIRMED'
                        ? 'Approve & Commit Stock'
                        : `Mark ${humanizeStatus(nextSt)}`}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Payment State */}
            <div className="flex items-center justify-between bg-white border border-zinc-200/80 rounded-xl p-3.5">
              <div>
                <p className="text-xs font-semibold text-zinc-900">Payment ({selectedOrder.payment_method})</p>
                <p className="text-[11px] text-zinc-500">Update COD or transfer settlement</p>
              </div>
              <select
                value={selectedOrder.payment_status}
                onChange={(e) => handlePaymentUpdate(selectedOrder, e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-xs font-medium"
              >
                <option value="UNPAID">Unpaid</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>

            {/* Line Items */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Price-Locked Line Items
              </h4>
              <div className="border border-zinc-200/80 rounded-xl divide-y divide-zinc-200/60">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-zinc-900">{item.product_name_snapshot}</p>
                      <p className="text-zinc-500">
                        {item.variant_label_snapshot} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-zinc-900">
                      {formatCurrency(item.line_total, currency)}
                    </span>
                  </div>
                ))}
                <div className="p-3 bg-[#FAFAFA] flex items-center justify-between text-sm font-bold text-zinc-900">
                  <span>Grand Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(selectedOrder.total_amount, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Timeline */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Order Event Timeline
              </h4>
              <div className="space-y-2.5">
                {selectedOrder.events?.map((ev) => (
                  <div key={ev.id} className="flex items-start gap-2.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 mt-1.5 shrink-0" />
                    <div>
                      <p className="font-medium text-zinc-900">
                        {humanizeStatus(ev.event_type)}
                        {ev.to_status ? ` → ${humanizeStatus(ev.to_status)}` : ''}
                      </p>
                      {ev.note && <p className="text-zinc-500 text-[11px]">{ev.note}</p>}
                      <p className="text-zinc-400 text-[10px]">{formatDateTime(ev.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create Manual Order Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Manual Order">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Select Product Variant</label>
            <select
              required
              value={form.variant_id}
              onChange={(e) => setForm({ ...form, variant_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              <option value="">Choose variant...</option>
              {variants.map((v) => (
                <option key={v.variant_id} value={v.variant_id}>
                  {v.product_name} ({v.variant_label}) — {formatCurrency(v.price, currency)} [{v.stock_quantity} left]
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Quantity</label>
              <input
                required
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Initial Stage</label>
              <select
                value={form.initial_status}
                onChange={(e) => setForm({ ...form, initial_status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              >
                <option value="DRAFT">Draft</option>
                <option value="CUSTOMER_CONFIRMED">Customer Confirmed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Existing Customer (Optional)</label>
            <select
              value={form.customer_id}
              onChange={(e) => {
                const c = customers.find((x) => String(x.id) === e.target.value);
                setForm({
                  ...form,
                  customer_id: e.target.value,
                  customer_name: c?.full_name || form.customer_name,
                  customer_phone: c?.phone || form.customer_phone,
                  delivery_address: c?.default_address || form.delivery_address,
                });
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            >
              <option value="">Walk-in / Enter manually</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Customer Name</label>
              <input
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Phone</label>
              <input
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Delivery Address</label>
            <input
              value={form.delivery_address}
              onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Order</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
