import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, AlertCircle, HelpCircle, Package } from 'lucide-react';
import { Button } from '../common/Button';
import { formatCurrency } from '../../utils/formatters';

export function DraftProposalCard({
  draft,
  validationErrors = [],
  currency = 'PKR',
  onCreateDraft,
  onAskClarification,
  creating = false,
}) {
  if (!draft) return null;

  const chips = [
    { label: 'Product', value: draft.product_name || 'Unmatched' },
    { label: 'Variant', value: draft.variant_label || 'Not specified' },
    { label: 'Quantity', value: String(draft.quantity || 1) },
    { label: 'Payment', value: draft.payment_method || 'COD' },
    { label: 'Address', value: draft.delivery_address || 'Needs confirmation' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-subtle space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center text-zinc-800">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-zinc-900">AI Draft Proposal</h4>
            <p className="text-[11px] text-zinc-500">
              Stock is NOT deducted until customer confirms & seller approves
            </p>
          </div>
        </div>
        {draft.verified ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50/70 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" /> DB Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50/70 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3 h-3" /> Needs Review
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <div
            key={chip.label}
            className="px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-zinc-200/80 text-xs"
          >
            <span className="text-zinc-400 mr-1.5">{chip.label}:</span>
            <span className="font-medium text-zinc-900">{chip.value}</span>
          </div>
        ))}
      </div>

      {draft.estimated_total != null && (
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F4F5] text-xs">
          <span className="text-zinc-600 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" />
            Catalog Price Snapshot ({draft.available_stock ?? '—'} in stock)
          </span>
          <span className="font-bold text-zinc-900 tabular-nums">
            {formatCurrency(draft.estimated_total, currency)}
          </span>
        </div>
      )}

      {validationErrors.length > 0 && (
        <div className="rounded-xl bg-rose-50/60 border border-rose-200/80 p-3 space-y-1">
          {validationErrors.map((err, i) => (
            <p key={i} className="text-xs text-rose-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {err}
            </p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          size="sm"
          disabled={!draft.variant_id || !draft.verified || creating}
          onClick={() => onCreateDraft(draft)}
        >
          {creating ? 'Creating Draft...' : 'Validate & Create Draft'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            onAskClarification(
              draft.clarification_question ||
                'Could you please confirm the exact item variant, quantity, and delivery address?'
            )
          }
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Ask Clarification
        </Button>
      </div>
    </motion.div>
  );
}
