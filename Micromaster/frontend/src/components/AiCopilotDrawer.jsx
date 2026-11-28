import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { aiCopilot, orders } from '../services/api';
import { formatCOP } from '../utils/currencyFormatter';
import AppIcon from './AppIcon';

const ROLE_QUICK_CHIPS = {
  ADMINISTRADOR: [
    'Lista de lotes próximos a vencer (FEFO)',
    'Calcular insumos para 80 kg de Chorizo Artesanal',
    'Resumen de efectivo en calle y rutas de hoy',
    'Consolidar pedidos pendientes por zona',
    'Informe de mermas y novedades abiertas',
  ],
  SUPERVISOR_LOGISTICO: [
    'Resumen de efectivo en calle y rutas de hoy',
    'Consolidar pedidos pendientes por zona',
    'Lista de lotes próximos a vencer (FEFO)',
    'Estado de quiebres y stock mínimo',
  ],
  SUPERVISOR_PRODUCCION: [
    'Calcular insumos para 80 kg de Chorizo Artesanal',
    'Lista de lotes próximos a vencer (FEFO)',
    'Informe de mermas y tandas recientes',
    'Estado de quiebres y stock mínimo',
  ],
  CONTADOR: [
    'Resumen de efectivo en calle y conciliación',
    'Informe de mermas e impacto económico',
    'Valorización de inventario apto y cuarentena',
    'Lista de lotes próximos a vencer (FEFO)',
  ],
};

const AGENT_BADGES = {
  planta_fefo: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  logistica_rutas: 'bg-sky-50 text-sky-800 border-sky-200',
  finanzas_caja: 'bg-amber-50 text-amber-800 border-amber-200',
  comercial_b2b: 'bg-plum-50 text-plum-700 border-plum-200',
  orchestrator: 'bg-[#EFECE4] text-[#042E2A] border-[#D2CBBF]',
};

function resolveContextModule(pathname) {
  if (pathname.startsWith('/stock')) return 'inventory_stock';
  if (pathname.startsWith('/cost')) return 'recipes_production';
  if (pathname.startsWith('/orders') || pathname.startsWith('/delivery')) return 'orders_delivery';
  if (pathname.startsWith('/reports')) return 'reports_simulations';
  return 'dashboard';
}

function extractErrMessage(err) {
  const d = err?.response?.data;
  if (d?.message) return d.message;
  return 'No fue posible consultar el copiloto operativo. Verifica tu sesión y conexión.';
}

export default function AiCopilotDrawer({ isOpen, onClose, user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'ADMINISTRADOR';
  const chips = ROLE_QUICK_CHIPS[role] || ROLE_QUICK_CHIPS.ADMINISTRADOR;

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [activeAgentLabel, setActiveAgentLabel] = useState('Orquestador General');
  const [activeSubId, setActiveSubId] = useState('orchestrator');
  const [roleScope, setRoleScope] = useState('');
  const [actionStatus, setActionStatus] = useState({});
  const [executingId, setExecutingId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      agent: 'Orquestador General',
      subAgentId: 'orchestrator',
      text: 'Soy el Copiloto Operativo de MicroMaster. Consulto datos reales de MySQL según tu rol RBAC y te presento indicadores FEFO, BOM, rutas, mermas y arqueos de caja listos para decidir.',
      insights: null,
      proposedAction: null,
    },
  ]);

  const endRef = useRef(null);
  const contextModule = useMemo(() => resolveContextModule(location.pathname), [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sendMessage = async (textOverride = null) => {
    const text = String(textOverride ?? input).trim();
    if (!text || sending) return;

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.text,
      }));

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text },
    ]);
    if (textOverride === null) setInput('');
    setSending(true);

    try {
      const res = await aiCopilot.chat({
        message: text,
        context_module: contextModule,
        history: historyPayload,
      });

      const payload = res.data || {};
      const nextAgent = payload.agent || 'Orquestador General';
      const nextSubId = payload.sub_agent_id || 'orchestrator';
      setActiveAgentLabel(nextAgent);
      setActiveSubId(nextSubId);
      if (payload.role_scope) setRoleScope(payload.role_scope);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          agent: nextAgent,
          subAgentId: nextSubId,
          provider: payload.provider,
          text: payload.reply || 'Consulta ejecutada correctamente.',
          insights: payload.insights || null,
          proposedAction: payload.proposed_action || null,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          agent: 'Orquestador General',
          subAgentId: 'orchestrator',
          text: extractErrMessage(err),
          isError: true,
          insights: null,
          proposedAction: null,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleConfirmAction = async (msgId, action) => {
    if (!action) return;

    if (!action.can_execute) {
      navigate(action.fallback_route || '/orders');
      onClose();
      return;
    }

    if (action.type === 'CONSOLIDATE_ZONE_ORDERS') {
      const p = action.payload || {};
      if (!p.order_ids?.length || !p.route_id) return;

      setExecutingId(msgId);
      setActionStatus((prev) => ({ ...prev, [msgId]: { state: 'loading', message: '' } }));
      try {
        const res = await orders.bulkRelease({
          order_ids: p.order_ids,
          route_id: p.route_id,
        });
        setActionStatus((prev) => ({
          ...prev,
          [msgId]: {
            state: 'done',
            message: res.data?.message || `Consolidación aplicada sobre ${p.route_code}.`,
          },
        }));
      } catch (err) {
        setActionStatus((prev) => ({
          ...prev,
          [msgId]: {
            state: 'error',
            message: err?.response?.data?.message || 'No se pudo completar la consolidación.',
          },
        }));
      } finally {
        setExecutingId(null);
      }
    }
  };

  const goToModule = (to) => {
    navigate(to);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#042E2A]/60 backdrop-blur-[1px] flex justify-end">
      <div className="w-full max-w-xl h-dvh bg-[#F4F1EA] text-[#172322] border-l border-[#E4DFD5] shadow-2xl flex flex-col">
        <div
          style={{ background: 'linear-gradient(135deg, #042E2A 0%, #154341 55%, #3A5A5C 100%)' }}
          className="text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0 border-b border-white/10"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <AppIcon name="sparkles" size={17} className="text-plum-200" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-extrabold tracking-tight truncate">
                  Copiloto Operativo Multi-Agente
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-plum-600 text-white text-[10px] font-bold shrink-0">
                  {activeAgentLabel}
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate mt-0.5">
                {user?.name || 'Operador'} · {user?.role_label || role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Copiloto Operativo"
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white shrink-0"
          >
            <AppIcon name="x-lg" size={15} />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-[#FAF8F4] border-b border-[#E4DFD5] shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5F716F]">
              Consultas rápidas para {user?.role_label || role}
            </span>
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${AGENT_BADGES[activeSubId] || AGENT_BADGES.orchestrator}`}>
              Agente activo: {activeAgentLabel}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(chip)}
                className="btn-press px-2.5 py-1.5 rounded-lg border border-[#E4DFD5] bg-[#F4F1EA] hover:bg-[#EFECE4] hover:border-plum-500/60 text-[11px] font-semibold text-[#354847] disabled:opacity-50 text-left"
              >
                {chip}
              </button>
            ))}
          </div>
          {roleScope && (
            <p className="text-[10px] text-[#5F716F] leading-tight">
              Alcance autorizado: {roleScope}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const kpis = msg.insights?.kpis || [];
            const table = msg.insights?.table;
            const links = msg.insights?.links || [];
            const action = msg.proposedAction;
            const actState = actionStatus[msg.id];

            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[95%] rounded-2xl px-3.5 py-3 text-xs sm:text-[13px] leading-relaxed ${
                    isUser
                      ? 'bg-plum-600 text-white rounded-br-sm font-medium'
                      : msg.isError
                      ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm'
                      : 'bg-[#FAF8F4] border border-[#E4DFD5] text-[#172322] rounded-bl-sm'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${
                          AGENT_BADGES[msg.subAgentId] || AGENT_BADGES.orchestrator
                        }`}
                      >
                        {msg.agent}
                      </span>
                      {msg.provider && (
                        <span className="text-[10px] text-[#5F716F] font-semibold">
                          Datos reales MySQL
                        </span>
                      )}
                    </div>
                  )}

                  <p className="whitespace-pre-line">{msg.text}</p>

                  {!isUser && kpis.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {kpis.map((kpi, idx) => (
                        <div
                          key={`${kpi.label}-${idx}`}
                          className="p-2.5 rounded-lg bg-[#F4F1EA] border border-[#E4DFD5]"
                        >
                          <span className="block text-[10px] uppercase tracking-wider text-[#5F716F] font-bold">
                            {kpi.label}
                          </span>
                          <span className="block text-xs sm:text-sm font-extrabold text-[#042E2A] num-clean mt-0.5">
                            {kpi.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isUser && table && Array.isArray(table.rows) && table.rows.length > 0 && (
                    <div className="mt-3 border border-[#E4DFD5] rounded-xl overflow-hidden bg-white/70">
                      {table.title && (
                        <div className="px-3 py-2 bg-[#EFECE4] border-b border-[#E4DFD5] text-[11px] font-extrabold text-[#042E2A]">
                          {table.title}
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead className="bg-[#FAF8F4] border-b border-[#E4DFD5] text-[#5F716F]">
                            <tr>
                              {table.headers.map((h) => (
                                <th key={h} className="py-1.5 px-2.5 font-bold whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E4DFD5]">
                            {table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-[#F4F1EA]/70">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="py-1.5 px-2.5 text-[#172322] num-clean font-medium whitespace-nowrap"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {!isUser && action && (
                    <div className="mt-3 p-3 rounded-xl bg-[#F4F1EA] border border-plum-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-plum-700 uppercase tracking-wider">
                          Acción guiada propuesta
                        </span>
                        {action.payload?.total_amount !== undefined && (
                          <span className="text-xs font-extrabold text-[#042E2A] num-clean">
                            {formatCOP(action.payload.total_amount, true)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#172322]">{action.title}</p>
                      <p className="text-[11px] text-[#354847]">{action.description}</p>

                      {actState?.state === 'done' ? (
                        <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-bold flex items-center justify-between gap-2">
                          <span>{actState.message}</span>
                          <button
                            type="button"
                            onClick={() => goToModule('/orders')}
                            className="px-2 py-1 rounded bg-emerald-700 text-white text-[10px] font-bold shrink-0"
                          >
                            Ver Pedidos B2B
                          </button>
                        </div>
                      ) : (
                        <>
                          {actState?.state === 'error' && (
                            <p className="text-[11px] text-rose-700 font-semibold">{actState.message}</p>
                          )}
                          <button
                            type="button"
                            disabled={executingId === msg.id}
                            onClick={() => handleConfirmAction(msg.id, action)}
                            className="btn-press w-full py-2 px-3 rounded-lg bg-plum-600 hover:bg-plum-700 disabled:opacity-50 text-white text-xs font-extrabold"
                          >
                            {executingId === msg.id ? 'Ejecutando confirmación...' : action.label}
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {!isUser && links.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-[#E4DFD5] flex flex-wrap gap-1.5">
                      {links.map((lk) => (
                        <button
                          key={lk.to}
                          type="button"
                          onClick={() => goToModule(lk.to)}
                          className="btn-press px-2.5 py-1 rounded-md border border-[#D2CBBF] bg-[#F4F1EA] hover:bg-[#EFECE4] text-[11px] font-bold text-[#042E2A] inline-flex items-center gap-1"
                        >
                          <span>{lk.label}</span>
                          <AppIcon name="arrow-right" size={11} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start">
              <div className="bg-[#FAF8F4] border border-[#E4DFD5] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-[#5F716F] inline-flex items-center gap-2">
                <AppIcon name="arrow-repeat" size={14} className="animate-spin text-plum-600" />
                <span>Orquestador consultando modelos Eloquent en MySQL...</span>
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
          className="p-3 bg-[#FAF8F4] border-t border-[#E4DFD5] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Consulta FEFO, insumos BOM, rutas, mermas o caja..."
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#D2CBBF] bg-white text-xs text-[#172322] placeholder:text-[#5F716F] focus:outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-press px-4 py-2 rounded-xl bg-plum-600 hover:bg-plum-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
          >
            <AppIcon name="sparkles" size={13} />
            <span>Consultar</span>
          </button>
        </form>
      </div>
    </div>
  );
}
