import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { aiCopilot, orders } from '../services/api';
import { formatCOP } from '../utils/currencyFormatter';
import AppIcon from './AppIcon';

const ROLE_QUICK_CHIPS = {
  ADMINISTRADOR: [
    '¿En qué se está yendo la plata?',
    'Puntos críticos y estado de planta hoy',
    'Genera un reporte general para gerencia descargable',
    'Lista de lotes próximos a vencer (FEFO)',
    'Consolidar pedidos pendientes por zona',
  ],
  SUPERVISOR_LOGISTICO: [
    'Puntos críticos y estado de planta hoy',
    'Genera un reporte logístico descargable',
    'Consolidar pedidos pendientes por zona',
    'Resumen de efectivo en calle y rutas de hoy',
    'Lista de lotes próximos a vencer (FEFO)',
  ],
  SUPERVISOR_PRODUCCION: [
    'Puntos críticos y estado de planta hoy',
    'Genera un reporte de mermas descargable',
    'Calcular insumos para 80 kg de Chorizo Artesanal',
    'Lista de lotes próximos a vencer (FEFO)',
    'Informe de mermas y tandas recientes',
  ],
  CONTADOR: [
    '¿En qué se está yendo la plata?',
    'Genera un reporte financiero descargable',
    'Puntos críticos y estado de planta hoy',
    'Resumen de efectivo en calle y conciliación',
    'Lista de lotes próximos a vencer (FEFO)',
  ],
};

const AGENT_BADGES = {
  centro_mando: 'bg-[#E5EFEA] text-[#042E2A] border-[#B8CEC4]',
  planta_fefo: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  logistica_rutas: 'bg-sky-50 text-sky-800 border-sky-200',
  finanzas_caja: 'bg-amber-50 text-amber-800 border-amber-200',
  comercial_b2b: 'bg-plum-50 text-plum-700 border-plum-200',
  orchestrator: 'bg-[#EFECE4] text-[#042E2A] border-[#D2CBBF]',
};

const SEVERITY_STYLES = {
  critical: {
    card: 'border-rose-200 bg-rose-50/75',
    badge: 'bg-rose-600 text-white',
    label: 'Crítico',
  },
  high: {
    card: 'border-amber-200 bg-amber-50/70',
    badge: 'bg-amber-600 text-white',
    label: 'Alta',
  },
  medium: {
    card: 'border-[#D2CBBF] bg-[#FAF8F4]',
    badge: 'bg-[#3A5A5C] text-white',
    label: 'Media',
  },
};

function resolveContextModule(pathname) {
  if (pathname.startsWith('/stock')) return 'inventory_stock';
  if (pathname.startsWith('/cost')) return 'recipes_production';
  if (pathname.startsWith('/orders') || pathname.startsWith('/delivery')) return 'orders_delivery';
  if (pathname.startsWith('/reports')) return 'reports_simulations';
  return 'inicio';
}

function extractErrMessage(err) {
  const d = err?.response?.data;
  if (d?.message) return d.message;
  return 'No fue posible consultar el copiloto operativo. Verifica tu sesión y conexión.';
}

function sanitizeCsvCell(raw) {
  let str = raw === null || raw === undefined ? '' : String(raw);
  str = str.replace(/\r?\n/g, ' ').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(';') || str.includes('"')) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsvReport(reportPayload, fallbackTable, subAgentId) {
  const source = reportPayload || (fallbackTable
    ? {
        filename: `micromaster_${subAgentId || 'reporte'}.csv`,
        title: fallbackTable.title || 'Reporte MicroMaster',
        headers: fallbackTable.headers || [],
        rows: fallbackTable.rows || [],
      }
    : null);

  if (!source || !Array.isArray(source.headers) || !Array.isArray(source.rows)) {
    return;
  }

  const csvLines = [];
  if (source.title) {
    csvLines.push(sanitizeCsvCell(source.title));
  }
  if (source.generated_at) {
    csvLines.push(`${sanitizeCsvCell('Generado')};${sanitizeCsvCell(source.generated_at)}`);
  }
  csvLines.push(source.headers.map(sanitizeCsvCell).join(';'));
  for (const row of source.rows) {
    const cells = Array.isArray(row) ? row : Object.values(row || {});
    csvLines.push(cells.map(sanitizeCsvCell).join(';'));
  }

  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = source.filename || `micromaster_${subAgentId || 'reporte'}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AiCopilotDrawer({ isOpen, onClose, user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || 'ADMINISTRADOR';
  const chips = ROLE_QUICK_CHIPS[role] || ROLE_QUICK_CHIPS.ADMINISTRADOR;

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [briefing, setBriefing] = useState(null);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingError, setBriefingError] = useState('');
  const [activeAgentLabel, setActiveAgentLabel] = useState('Centro de Mando Integral');
  const [activeSubId, setActiveSubId] = useState('centro_mando');
  const [roleScope, setRoleScope] = useState('');
  const [actionStatus, setActionStatus] = useState({});
  const [executingId, setExecutingId] = useState(null);
  const [messages, setMessages] = useState([]);

  const endRef = useRef(null);
  const hasLoadedBriefingRef = useRef(false);
  const lastRoleRef = useRef(role);
  const contextModule = useMemo(() => resolveContextModule(location.pathname), [location.pathname]);

  const fetchBriefing = useCallback(async () => {
    setBriefingLoading(true);
    setBriefingError('');
    try {
      const res = await aiCopilot.briefing();
      const data = res.data || {};
      setBriefing(data);
      setActiveAgentLabel(data.agent || 'Centro de Mando Integral');
      setActiveSubId(data.sub_agent_id || 'centro_mando');
      if (data.role_scope) setRoleScope(data.role_scope);
      hasLoadedBriefingRef.current = true;
    } catch (err) {
      setBriefingError(extractErrMessage(err));
    } finally {
      setBriefingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (lastRoleRef.current !== role) {
      lastRoleRef.current = role;
      hasLoadedBriefingRef.current = false;
      setBriefing(null);
      setMessages([]);
    }
  }, [role]);

  useEffect(() => {
    if (!isOpen) return;
    if (!hasLoadedBriefingRef.current && !briefingLoading) {
      fetchBriefing();
    }
  }, [isOpen, briefingLoading, fetchBriefing]);

  useEffect(() => {
    if (!isOpen || messages.length === 0) return;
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
      const nextAgent = payload.agent || 'Centro de Mando Integral';
      const nextSubId = payload.sub_agent_id || 'centro_mando';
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
      setActiveAgentLabel('Orquestador General');
      setActiveSubId('orchestrator');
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
        fetchBriefing();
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

  const moneyPillars = briefing?.money_overview?.visible ? (briefing.money_overview.pillars || []) : [];
  const criticalPoints = briefing?.critical_points || [];

  return (
    <div className="fixed inset-0 z-50 bg-[#042E2A]/60 backdrop-blur-[1px] flex justify-end">
      <div className="w-full max-w-2xl h-dvh bg-[#F4F1EA] text-[#172322] border-l border-[#E4DFD5] shadow-2xl flex flex-col">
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
                  {sending ? 'Analizando MySQL...' : activeAgentLabel}
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate mt-0.5">
                {user?.name || 'Operador'} · {user?.role_label || role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={fetchBriefing}
              disabled={briefingLoading}
              title="Actualizar diagnóstico en tiempo real"
              className="btn-press px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <AppIcon
                name="arrow-clockwise"
                size={13}
                className={briefingLoading ? 'animate-spin' : ''}
              />
              <span className="hidden sm:inline">Actualizar diagnóstico</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar Copiloto Operativo"
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white shrink-0"
            >
              <AppIcon name="x-lg" size={15} />
            </button>
          </div>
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

        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Bloque Automático al Abrir: Estado de Planta y Radiografía del Dinero */}
          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E4DFD5] p-3.5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${AGENT_BADGES.centro_mando}`}>
                  Estado de Planta y Dinero
                </span>
                {briefing?.generated_at && (
                  <span className="text-[10px] text-[#5F716F] font-semibold num-clean">
                    Corte {briefing.generated_at}
                  </span>
                )}
              </div>
              {briefing?.money_overview?.scope_label && (
                <span className="text-[10px] font-bold text-[#3A5A5C]">
                  {briefing.money_overview.scope_label}
                </span>
              )}
            </div>

            {briefingLoading && !briefing && (
              <div className="py-4 flex items-center gap-2 text-xs text-[#5F716F]">
                <AppIcon name="arrow-repeat" size={14} className="animate-spin text-plum-600" />
                <span>Leyendo inventario FEFO, tandas WIP, rutas y flujo de dinero en MySQL...</span>
              </div>
            )}

            {briefingError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center justify-between gap-2">
                <span>{briefingError}</span>
                <button
                  type="button"
                  onClick={fetchBriefing}
                  className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-[11px] font-bold shrink-0"
                >
                  Reintentar
                </button>
              </div>
            )}

            {briefing && (
              <>
                <p className="text-xs sm:text-[13px] text-[#172322] leading-relaxed">
                  {briefing.summary}
                </p>

                {moneyPillars.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#042E2A]">
                        Radiografía del Dinero (COP)
                      </h3>
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => sendMessage('¿En qué se está yendo la plata?')}
                        className="text-[11px] font-bold text-plum-700 hover:underline disabled:opacity-50"
                      >
                        Ver desglose y exportar CSV →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {moneyPillars.map((pillar, idx) => {
                        const accentClass =
                          idx === 0
                            ? 'border-emerald-200/80 bg-[#F4F8F6]'
                            : idx === 1
                            ? 'border-[#D2CBBF] bg-[#F4F1EA]'
                            : 'border-rose-200/80 bg-rose-50/45';
                        const totalTextClass =
                          idx === 0
                            ? 'text-emerald-900'
                            : idx === 1
                            ? 'text-[#042E2A]'
                            : 'text-rose-900';

                        return (
                          <div
                            key={pillar.title}
                            className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${accentClass}`}
                          >
                            <div>
                              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#5F716F]">
                                {pillar.title}
                              </span>
                              <span className={`block text-sm font-extrabold num-clean mt-0.5 ${totalTextClass}`}>
                                {formatCOP(pillar.total, true)}
                              </span>
                              <span className="block text-[10px] text-[#5F716F]">
                                {pillar.total_label}
                              </span>
                            </div>
                            <ul className="space-y-1 border-t border-black/5 pt-1.5">
                              {(pillar.items || []).map((it) => (
                                <li
                                  key={it.label}
                                  className="flex items-center justify-between gap-2 text-[10px] text-[#354847]"
                                >
                                  <span className="truncate">{it.label}</span>
                                  <span className="font-bold num-clean shrink-0 text-[#172322]">
                                    {formatCOP(it.amount)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#042E2A]">
                      Puntos Críticos de Operación ({criticalPoints.length})
                    </h3>
                    {criticalPoints.length > 0 && (
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => sendMessage('Puntos críticos y estado de planta hoy')}
                        className="text-[11px] font-bold text-plum-700 hover:underline disabled:opacity-50"
                      >
                        Abrir tabla / CSV →
                      </button>
                    )}
                  </div>

                  {criticalPoints.length === 0 ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] font-semibold text-emerald-900 flex items-center gap-2">
                      <AppIcon name="check-circle-fill" size={14} className="text-emerald-700" />
                      <span>Sin quiebres de stock, lotes bloqueados ni alertas S.O.S. abiertas.</span>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {criticalPoints.slice(0, 5).map((pt) => {
                        const style = SEVERITY_STYLES[pt.severity] || SEVERITY_STYLES.medium;
                        return (
                          <div
                            key={pt.id}
                            className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2.5 ${style.card}`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${style.badge}`}>
                                  {style.label}
                                </span>
                                <span className="text-[10px] font-bold text-[#5F716F]">
                                  {pt.category}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-[#172322] leading-snug">
                                {pt.title}
                              </p>
                              <p className="text-[11px] text-[#354847] leading-snug">
                                {pt.detail}
                              </p>
                            </div>
                            {pt.to && (
                              <button
                                type="button"
                                onClick={() => goToModule(pt.to)}
                                className="btn-press px-2.5 py-1 rounded-lg border border-[#D2CBBF] bg-white hover:bg-[#EFECE4] text-[10px] font-extrabold text-[#042E2A] shrink-0 mt-0.5"
                              >
                                {pt.action_label || 'Revisar'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const kpis = msg.insights?.kpis || [];
            const table = msg.insights?.table;
            const downloadable = msg.insights?.downloadable_report;
            const links = msg.insights?.links || [];
            const action = msg.proposedAction;
            const actState = actionStatus[msg.id];
            const canDownload = !isUser && (Boolean(downloadable) || (table && Array.isArray(table.rows) && table.rows.length > 0));

            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    isUser
                      ? 'max-w-[85%] self-end mr-1 break-words bg-plum-600 text-white rounded-br-sm font-medium shadow-xs'
                      : msg.isError
                      ? 'w-full max-w-[96%] bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm'
                      : 'w-full max-w-[96%] bg-[#FAF8F4] border border-[#E4DFD5] text-[#172322] rounded-bl-sm'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${
                          AGENT_BADGES[msg.subAgentId] || AGENT_BADGES.orchestrator
                        }`}
                      >
                        {msg.agent}
                      </span>
                      <div className="flex items-center gap-2">
                        {msg.provider && (
                          <span className="text-[10px] text-[#5F716F] font-semibold">
                            Datos reales MySQL
                          </span>
                        )}
                        {canDownload && (
                          <button
                            type="button"
                            onClick={() => downloadCsvReport(downloadable, table, msg.subAgentId)}
                            className="btn-press px-2.5 py-1 rounded-lg bg-plum-600 hover:bg-plum-700 text-white text-[10px] font-extrabold inline-flex items-center gap-1"
                          >
                            <AppIcon name="download" size={11} />
                            <span>Descargar Reporte (.csv)</span>
                          </button>
                        )}
                      </div>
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
                    <div className="mt-3 border border-[#E4DFD5] rounded-xl overflow-hidden bg-white/80">
                      {table.title && (
                        <div className="px-3 py-2 bg-[#EFECE4] border-b border-[#E4DFD5] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-[#042E2A]">
                            {table.title}
                          </span>
                          <span className="text-[10px] font-semibold text-[#5F716F] num-clean shrink-0">
                            {table.rows.length} fila(s)
                          </span>
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[480px] text-left border-collapse text-[11px]">
                          <thead className="bg-[#FAF8F4] border-b border-[#E4DFD5] text-[#5F716F]">
                            <tr>
                              {table.headers.map((h) => (
                                <th key={h} className="py-2 px-3 font-bold whitespace-nowrap">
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
                                    className="py-2 px-3 text-[#172322] num-clean font-medium whitespace-nowrap"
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
                <span>Analizando modelos Eloquent en MySQL...</span>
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
            placeholder="Pregunta en qué se va el dinero, puntos críticos, reportes o FEFO..."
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
