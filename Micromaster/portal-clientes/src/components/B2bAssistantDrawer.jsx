import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquareText,
  Sparkles,
  Send,
  X,
  ShoppingCart,
  CheckCircle2,
  Loader2,
  Package,
  Truck,
} from 'lucide-react';
import { b2bPortal } from '../services/api';
import { PAYMENT_LABELS, formatCOP, formatQuantity } from '../utils/format';

const QUICK_PROMPTS = [
  '¿Qué embutidos tienen disponibles hoy?',
  'Cotízame 15 kg de Chorizo Artesanal y 10 paquetes de Chorizo Ahumado',
  'Consultar estado de mi último pedido',
];

function extractErrorMsg(err) {
  const d = err?.response?.data;
  if (d?.message) return d.message;
  return 'No pude conectarme con el asistente en este momento. Intenta de nuevo en unos segundos.';
}

export default function B2bAssistantDrawer({
  clientIdentifier,
  foundClient,
  onApplyOrderDraft,
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [appliedDraftIds, setAppliedDraftIds] = useState({});
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      agent: 'Asistente Comercial B2B',
      text: '¡Hola! Soy el asistente comercial de MicroMaster Popayán. Puedo consultar disponibilidad real en cava, cotizar pedidos de embutidos o revisar el estado de tu despacho.',
      data: null,
      proposedAction: null,
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const sendMessage = async (textOverride = null) => {
    const text = String(textOverride ?? input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    if (textOverride === null) setInput('');
    setSending(true);

    try {
      const effectiveIdentifier =
        foundClient?.tax_id || foundClient?.phone_whatsapp || clientIdentifier?.trim() || null;

      const res = await b2bPortal.assistantChat({
        message: text,
        client_identifier: effectiveIdentifier,
        history: historyPayload,
      });

      const payload = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          agent: payload.agent || 'Asistente Comercial B2B',
          text: payload.reply || 'Consulta procesada correctamente.',
          data: payload.data || null,
          proposedAction: payload.proposed_action || null,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          agent: 'Asistente Comercial B2B',
          text: extractErrorMsg(err),
          isError: true,
          data: null,
          proposedAction: null,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleLoadDraft = (msgId, action) => {
    if (!action?.payload || !onApplyOrderDraft) return;
    onApplyOrderDraft(action.payload);
    setAppliedDraftIds((prev) => ({ ...prev, [msgId]: true }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="no-print btn-press fixed bottom-4 right-4 z-40 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-plum-600 hover:bg-plum-700 text-white border border-petroleum-950/30 shadow-lg"
      >
        <span className="w-7 h-7 rounded-lg bg-petroleum-950/60 border border-white/15 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-plum-200" />
        </span>
        <div className="text-left leading-tight">
          <span className="block text-[10px] uppercase tracking-wider text-white/80 font-semibold">
            Ayuda en Vivo
          </span>
          <span className="block text-xs sm:text-sm font-extrabold">
            Asistente de Pedidos B2B
          </span>
        </div>
      </button>

      {open && (
        <div className="no-print fixed inset-0 z-50 bg-petroleum-950/50 backdrop-blur-[1px] flex justify-end">
          <div className="w-full max-w-md h-dvh bg-canvas border-l border-borderWarm shadow-2xl flex flex-col">
            <div className="header-petroleum text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <MessageSquareText className="w-4 h-4 text-plum-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold tracking-tight truncate">
                    Asistente Comercial B2B
                  </h3>
                  <p className="text-[11px] text-white/75 truncate">
                    {foundClient
                      ? `Cliente: ${foundClient.business_name}`
                      : 'Stock real FEFO · Precios vigentes COP'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar asistente"
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3.5 py-2.5 bg-surface border-b border-borderWarm shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1.5">
                Consultas rápidas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(prompt)}
                    className="btn-press text-left px-2.5 py-1.5 rounded-lg border border-borderWarm bg-canvas hover:bg-surfaceMuted hover:border-plum-500/50 text-[11px] font-semibold text-ink-700 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const draftPayload =
                  msg.proposedAction?.type === 'CREATE_B2B_ORDER_DRAFT'
                    ? msg.proposedAction.payload
                    : null;
                const isApplied = !!appliedDraftIds[msg.id];

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                        isUser
                          ? 'bg-plum-600 text-white rounded-br-sm font-medium'
                          : msg.isError
                          ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm'
                          : 'bg-surface border border-borderWarm text-ink-900 rounded-bl-sm'
                      }`}
                    >
                      {!isUser && (
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-plum-600 mb-1">
                          {msg.agent}
                        </span>
                      )}
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {!isUser && msg.data?.intent === 'catalog_availability' && Array.isArray(msg.data.products) && msg.data.products.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-borderWarm space-y-1.5">
                          {msg.data.products.slice(0, 7).map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-canvas border border-borderWarm text-[11px]"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-ink-900 truncate">{p.name}</p>
                                <p className="text-[10px] text-ink-500 num-clean">
                                  {p.sku} · Disp: {formatQuantity(p.available_stock, p.measurement_mode, p.unit)}
                                </p>
                              </div>
                              <span className="font-extrabold text-ink-900 num-clean shrink-0">
                                {formatCOP(p.unit_price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {!isUser && msg.data?.intent === 'order_status' && Array.isArray(msg.data.orders) && msg.data.orders.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-borderWarm space-y-1.5">
                          {msg.data.orders.map((ord) => (
                            <div
                              key={ord.id}
                              className="p-2.5 rounded-lg bg-canvas border border-borderWarm text-[11px] space-y-0.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-ink-900 num-clean inline-flex items-center gap-1">
                                  <Truck className="w-3.5 h-3.5 text-petroleum-800" />
                                  #{ord.order_code}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-plum-50 border border-plum-200 text-plum-700 font-bold text-[10px]">
                                  {ord.status_label}
                                </span>
                              </div>
                              <p className="text-ink-700 num-clean font-semibold">
                                {formatCOP(ord.amount)} · {PAYMENT_LABELS[ord.payment_method] || ord.payment_method}
                              </p>
                              <p className="text-[10px] text-ink-500">
                                Zona {ord.delivery_zone} {ord.route_code ? `· Ruta ${ord.route_code}` : '· Pendiente de ruta'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {draftPayload && Array.isArray(draftPayload.items) && (
                        <div className="mt-3 p-3 rounded-xl bg-canvas border border-plum-200 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-plum-700 inline-flex items-center gap-1">
                              <Package className="w-3.5 h-3.5" />
                              Borrador de Pedido
                            </span>
                            <span className="text-xs font-extrabold text-ink-900 num-clean">
                              {formatCOP(draftPayload.total_amount)}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {draftPayload.items.map((it) => (
                              <div
                                key={it.ingredient_id}
                                className="flex items-center justify-between gap-2 text-[11px] border-b last:border-b-0 border-borderWarm pb-1"
                              >
                                <div className="min-w-0">
                                  <p className="font-bold text-ink-900 truncate">{it.name}</p>
                                  <p className="text-[10px] text-ink-500 num-clean">
                                    {formatQuantity(it.quantity, it.measurement_mode, it.unit)} × {formatCOP(it.unit_price)}
                                  </p>
                                </div>
                                <span className="font-extrabold text-ink-900 num-clean shrink-0">
                                  {formatCOP(it.subtotal)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleLoadDraft(msg.id, msg.proposedAction)}
                            className={`btn-press w-full py-2 px-3 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                              isApplied
                                ? 'bg-emerald-700 text-white'
                                : 'bg-plum-600 hover:bg-plum-700 text-white'
                            }`}
                          >
                            {isApplied ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Borrador cargado al carrito</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3.5 h-3.5" />
                                <span>Cargar Borrador al Carrito</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-start">
                  <div className="bg-surface border border-borderWarm rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-ink-500 inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-plum-600" />
                    <span>Consultando inventario y precios reales en MySQL...</span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-surface border-t border-borderWarm flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pregunta precios, stock o cotiza un pedido..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-borderWarm bg-white/80 text-xs text-ink-900 placeholder:text-ink-500 focus:outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Enviar consulta"
                className="btn-press px-3.5 py-2 rounded-xl bg-plum-600 hover:bg-plum-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
