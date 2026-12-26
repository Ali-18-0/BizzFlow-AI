import React, { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';

export function InvoicesPage() {
  const { business } = useBusinessContext();
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    orderService
      .list('ALL')
      .then(setOrders)
      .catch((err) => addToast(err.message, 'error'));
  }, []);

  const currency = business?.currency || 'PKR';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Invoices</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Download ReportLab PDF invoices with locked order price snapshots
        </p>
      </div>

      <DataTable
        columns={[
          { key: 'order_number', label: 'Invoice / Order #' },
          { key: 'customer_name', label: 'Customer' },
          {
            key: 'created_at',
            label: 'Issued',
            render: (r) => <span className="text-xs text-zinc-500">{formatDateTime(r.created_at)}</span>,
          },
          { key: 'payment_status', label: 'Payment', render: (r) => <StatusBadge status={r.payment_status} /> },
          {
            key: 'total_amount',
            label: 'Amount',
            align: 'right',
            render: (r) => (
              <span className="font-semibold tabular-nums">{formatCurrency(r.total_amount, currency)}</span>
            ),
          },
          {
            key: 'pdf',
            label: '',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="xs"
                onClick={() => orderService.downloadInvoicePdf(r.id, r.order_number)}
              >
                <FileDown className="w-3.5 h-3.5" /> PDF
              </Button>
            ),
          },
        ]}
        rows={orders}
        emptyTitle="No invoices available"
        emptyDescription="Create an order to generate a downloadable PDF invoice."
      />
    </div>
  );
}
