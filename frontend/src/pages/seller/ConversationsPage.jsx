import React, { useEffect, useState } from 'react';
import { Plus, Send, Hand, Bot, PauseCircle } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { orderService } from '../../services/orderService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';
import { ModeBadge } from '../../components/common/ModeBadge';
import { AiDisabledBanner } from '../../components/ai/AiDisabledBanner';
import { ChatBubble } from '../../components/ai/ChatBubble';
import { DraftProposalCard } from '../../components/ai/DraftProposalCard';

export function ConversationsPage() {
  const { business, aiStatus, refreshBusiness } = useBusinessContext();
  const { addToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [customerInput, setCustomerInput] = useState('');
  const [humanInput, setHumanInput] = useState('');
  const [sending, setSending] = useState(false);
  const [creatingDraft, setCreatingDraft] = useState(false);
  const [latestDraft, setLatestDraft] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);

  const activeConvo = conversations.find((c) => c.id === activeId) || null;

  const load = async () => {
    try {
      const list = await aiService.listConversations();
      setConversations(list);
      if (!activeId && list.length > 0) {
        setActiveId(list[0].id);
        if (list[0].last_draft_json) {
          try {
            setLatestDraft(JSON.parse(list[0].last_draft_json));
          } catch {
            setLatestDraft(null);
          }
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    refreshBusiness();
    load();
  }, []);

  const handleNewChat = async () => {
    try {
      const created = await aiService.createConversation({
        customer_name: `Customer #${conversations.length + 1}`,
        customer_phone: `+92-300-${String(1000000 + conversations.length).slice(-7)}`,
        channel: 'SIMULATED',
      });
      setConversations((prev) => [created, ...prev]);
      setActiveId(created.id);
      setLatestDraft(null);
      setValidationErrors([]);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSimulateCustomer = async (e) => {
    e.preventDefault();
    if (!activeConvo || !customerInput.trim()) return;
    setSending(true);
    try {
      const res = await aiService.simulateMessage(activeConvo.id, customerInput.trim());
      setConversations((prev) =>
        prev.map((c) => (c.id === res.conversation.id ? res.conversation : c))
      );
      setLatestDraft(res.draft_proposal);
      setValidationErrors(res.validation_errors || []);
      setCustomerInput('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const handleHumanReply = async (e) => {
    e.preventDefault();
    if (!activeConvo || !humanInput.trim()) return;
    try {
      const updated = await aiService.sendHumanReply(activeConvo.id, humanInput.trim());
      setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setHumanInput('');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleHandover = async () => {
    if (!activeConvo) return;
    try {
      const updated = await aiService.toggleHandover(activeConvo.id, !activeConvo.ai_paused);
      setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      addToast(
        updated.ai_paused ? 'Human Takeover active — AI replies paused' : 'Returned conversation to AI',
        'success'
      );
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateDraftOrder = async (draft) => {
    if (!activeConvo || !draft?.variant_id) return;
    setCreatingDraft(true);
    try {
      const created = await orderService.create({
        customer_name: activeConvo.customer_name,
        customer_phone: activeConvo.customer_phone,
        delivery_address: draft.delivery_address || 'Pending confirmation',
        payment_method: draft.payment_method || 'COD',
        source: 'AI_SIMULATED',
        initial_status: 'DRAFT',
        notes: draft.customer_notes || 'Created from AI draft proposal',
        items: [{ variant_id: draft.variant_id, quantity: draft.quantity || 1 }],
      });
      addToast(`Draft order ${created.order_number} created! Stock not deducted yet.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setCreatingDraft(false);
    }
  };

  const handleAskClarification = async (question) => {
    if (!activeConvo) return;
    try {
      const updated = await aiService.sendHumanReply(activeConvo.id, question);
      setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      addToast('Clarification sent in chat', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-zinc-900">Simulated Chat & AI Order Extractor</h2>
            <ModeBadge mode="SIMULATED" />
            <ModeBadge prefix="WhatsApp" mode={aiStatus?.whatsapp_mode || 'DISABLED'} />
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Test incoming customer messages against the shared Groq AI agent and switch cleanly to Human Takeover.
          </p>
        </div>
        <Button size="sm" onClick={handleNewChat}>
          <Plus className="w-4 h-4" /> New Simulated Chat
        </Button>
      </div>

      {!aiStatus?.ai_available && <AiDisabledBanner reason={aiStatus?.reason} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Conversation List */}
        <div className="lg:col-span-3 bg-white border border-zinc-200/80 rounded-2xl p-3 shadow-subtle space-y-1.5 h-[560px] overflow-y-auto">
          <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Threads ({conversations.length})
          </p>
          {conversations.length === 0 ? (
            <p className="text-xs text-zinc-400 px-2 py-8 text-center">
              Click "New Simulated Chat" to test customer order messages.
            </p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setActiveId(c.id);
                  setValidationErrors([]);
                  try {
                    setLatestDraft(c.last_draft_json ? JSON.parse(c.last_draft_json) : null);
                  } catch {
                    setLatestDraft(null);
                  }
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors ${
                  c.id === activeId
                    ? 'bg-[#F4F4F5] border-zinc-300 text-zinc-900'
                    : 'bg-white border-transparent hover:bg-zinc-50 text-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold truncate">{c.customer_name}</span>
                  {c.ai_paused && (
                    <span className="text-[10px] font-semibold text-amber-700">HUMAN</span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-500 truncate mt-0.5">{c.customer_phone}</p>
              </button>
            ))
          )}
        </div>

        {/* Chat Stream */}
        <div className="lg:col-span-5 bg-white border border-zinc-200/80 rounded-2xl shadow-subtle flex flex-col h-[560px] overflow-hidden">
          {activeConvo ? (
            <>
              <div className="px-4 py-3 border-b border-zinc-200/80 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">{activeConvo.customer_name}</p>
                  <p className="text-[11px] text-zinc-500">{activeConvo.customer_phone}</p>
                </div>
                <Button
                  size="xs"
                  variant={activeConvo.ai_paused ? 'primary' : 'secondary'}
                  onClick={handleToggleHandover}
                >
                  {activeConvo.ai_paused ? (
                    <>
                      <Bot className="w-3.5 h-3.5" /> Return to AI
                    </>
                  ) : (
                    <>
                      <Hand className="w-3.5 h-3.5" /> Take Over (Human)
                    </>
                  )}
                </Button>
              </div>

              {activeConvo.ai_paused && (
                <div className="px-4 py-2 bg-[#F4F4F5] border-b border-zinc-200/80 flex items-center gap-2 text-xs text-zinc-700">
                  <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-medium">AI Replies Paused</span> — Human agent is handling this chat.
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAFA]">
                {activeConvo.messages?.length === 0 && (
                  <p className="text-xs text-zinc-400 text-center py-12">
                    Simulate a customer message below, e.g. "I want 2 Classic Cotton Kurta size M delivered to Gulberg Lahore, COD."
                  </p>
                )}
                {activeConvo.messages?.map((m) => (
                  <ChatBubble key={m.id} message={m} />
                ))}
              </div>

              <div className="p-3 border-t border-zinc-200/80 bg-white space-y-2">
                <form onSubmit={handleSimulateCustomer} className="flex gap-2">
                  <input
                    value={customerInput}
                    onChange={(e) => setCustomerInput(e.target.value)}
                    placeholder="Simulate incoming customer message..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-xs focus:outline-none focus:bg-white focus:border-zinc-900"
                  />
                  <Button type="submit" size="xs" disabled={sending}>
                    <Send className="w-3.5 h-3.5" /> Simulate
                  </Button>
                </form>
                <form onSubmit={handleHumanReply} className="flex gap-2">
                  <input
                    value={humanInput}
                    onChange={(e) => setHumanInput(e.target.value)}
                    placeholder="Send manual human agent reply..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs focus:outline-none focus:border-zinc-900"
                  />
                  <Button type="submit" variant="secondary" size="xs">
                    Reply
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-zinc-400 p-6">
              Select or create a simulated conversation to start.
            </div>
          )}
        </div>

        {/* AI Draft Proposal Panel */}
        <div className="lg:col-span-4 space-y-4">
          {latestDraft ? (
            <DraftProposalCard
              draft={latestDraft}
              validationErrors={validationErrors}
              currency={business?.currency || 'PKR'}
              onCreateDraft={handleCreateDraftOrder}
              onAskClarification={handleAskClarification}
              creating={creatingDraft}
            />
          ) : (
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 text-center shadow-subtle">
              <p className="text-sm font-semibold text-zinc-900">AI Draft Proposal Panel</p>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                When Groq AI is enabled by Admin and a customer sends an order request, extracted
                product, variant, quantity, payment, and DB validation chips will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
