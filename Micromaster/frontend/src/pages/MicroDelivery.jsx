import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { delivery, cashClosures as cashClosuresApi, orders as ordersApi } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import RouteFormModal from '../components/RouteFormModal';
import IncidentsPanel from '../components/IncidentsPanel';
import { hasModuleAccess, hasAbility, can } from '../constants/roles';
import { formatCOP } from '../utils/currencyFormatter';

const POLL_MS = 8000;

const DENOMINATIONS = [
  { key: 'bill_100k', label: 'Billetes $100.000', badge: '$100k', value: 100000, color: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
  { key: 'bill_50k', label: 'Billetes $50.000', badge: '$50k', value: 50000, color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  { key: 'bill_20k', label: 'Billetes $20.000', badge: '$20k', value: 20000, color: 'bg-sky-50 text-sky-700 border border-sky-200' },
  { key: 'bill_10k', label: 'Billetes $10.000', badge: '$10k', value: 10000, color: 'bg-rose-50 text-rose-700 border border-rose-200' },
  { key: 'bill_5k', label: 'Billetes $5.000', badge: '$5k', value: 5000, color: 'bg-mm-primary-soft text-mm-primary border border-mm-primary-border' },
  { key: 'bill_2k', label: 'Billetes $2.000', badge: '$2k', value: 2000, color: 'bg-teal-50 text-teal-700 border border-teal-200' },
];

const EMPTY_DENOM = {
  bill_100k: '',
  bill_50k: '',
  bill_20k: '',
  bill_10k: '',
  bill_5k: '',
  bill_2k: '',
  coins: '',
};

const PAYMENT_METHOD_LABELS = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  credit: 'Crédito',
  qr: 'QR',
};

const VIEW_META = {
  cobro: {
    title: 'Liquidación de Caja & Recaudos',
    desc: 'Arqueo de efectivo físico por conductor/ruta, separación de medios digitales/crédito y actas inmutables',
    badge: 'TESORERÍA · CIERRE CAJA',
    color: 'lime',
  },
  incidencias: {
    title: 'Novedades e Incidencias',
    desc: 'Alertas de conductores en ruta y registro S.O.S.',
    badge: 'INCIDENCIAS DE CAMPO',
    color: 'terracotta',
  },
};

export default function MicroDelivery({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const view = location.pathname.endsWith('/incidencias') ? 'incidencias' : 'cobro';
  const meta = VIEW_META[view];

  const isManager = role === 'ADMINISTRADOR' || role === 'SUPERVISOR_LOGISTICO';
  const canCash = view === 'cobro' && (hasAbility(user, 'cash.close') || hasAbility(user, 'cash.read') || ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'CONTADOR'].includes(role));
  const canAccess = view === 'incidencias' ? hasModuleAccess(role, 'orders_delivery') : (hasModuleAccess(role, 'orders_delivery') || canCash);
  const canUpdatePayment = can(role, 'update') && hasModuleAccess(role, 'orders_delivery');
  const canBypass = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'SUPERVISOR_PRODUCCION'].includes(role);
  const canCloseCash = hasAbility(user, 'cash.close') || ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'CONTADOR'].includes(role);

  const [routes, setRoutes] = useState([]);
  const [routeSummary, setRouteSummary] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [incSummary, setIncSummary] = useState(null);

  const [cobroOrders, setCobroOrders] = useState([]);
  const [orderSummary, setOrderSummary] = useState(null);
  const [pendingClosures, setPendingClosures] = useState([]);
  const [closureHistory, setClosureHistory] = useState([]);
  const [selectedClosureKey, setSelectedClosureKey] = useState('');
  const [denominations, setDenominations] = useState(EMPTY_DENOM);
  const [closureNotes, setClosureNotes] = useState('');
  const [savingClosure, setSavingClosure] = useState(false);

  const [pendingOrders, setPendingOrders] = useState([]);
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentMode, setPaymentMode] = useState('normal');
  const [contingencyReason, setContingencyReason] = useState('');

  const [toast, setToast] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const flash = useCallback((msg) => {
    setToast(msg);
    setErrorBanner('');
    setTimeout(() => setToast(''), 4000);
  }, []);

  const refreshCashData = useCallback(async () => {
    if (view !== 'cobro') return;
    const [oRes, pRes, hRes] = await Promise.allSettled([
      delivery.getOrders(),
      cashClosuresApi.pending(),
      cashClosuresApi.index(),
    ]);

    if (oRes.status === 'fulfilled') {
      setCobroOrders(oRes.value.data.orders || []);
      setOrderSummary(oRes.value.data.summary || null);
    }
    if (pRes.status === 'fulfilled') {
      const groups = pRes.value.data.pending_closures || [];
      setPendingClosures(groups);
      setSelectedClosureKey((prev) => {
        if (prev && groups.some((g) => g.key === prev)) return prev;
        return groups[0]?.key || '';
      });
    }
    if (hRes.status === 'fulfilled') {
      setClosureHistory(hRes.value.data.closures || []);
    }
  }, [view]);

  const refreshRoutes = useCallback(() => {
    if (!hasModuleAccess(role, 'orders_delivery')) return Promise.resolve();
    return delivery
      .getRoutes()
      .then((res) => {
        setRoutes(res.data.routes || []);
        setRouteSummary(res.data.summary || null);
      })
      .catch(() => {});
  }, [role]);

  const refreshIncidents = useCallback(() => {
    if (view !== 'incidencias' || !hasModuleAccess(role, 'orders_delivery')) return Promise.resolve();
    return delivery
      .getIncidents()
      .then((res) => {
        setIncidents(res.data.incidents || []);
        setIncSummary(res.data.summary || null);
      })
      .catch(() => {});
  }, [view, role]);

  useEffect(() => {
    if (!canAccess) return undefined;
    refreshCashData();
    refreshRoutes();
    refreshIncidents();

    if (isManager) {
      delivery.getDrivers().then((res) => setDrivers(res.data.drivers || [])).catch(() => {});
      ordersApi.list({ status: 'pending' }).then((res) => setPendingOrders(res.data.orders || [])).catch(() => {});
    }

    const id = setInterval(() => {
      refreshRoutes();
      refreshIncidents();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [canAccess, isManager, refreshCashData, refreshRoutes, refreshIncidents]);

  const activeGroup = useMemo(
    () => pendingClosures.find((g) => g.key === selectedClosureKey) || null,
    [pendingClosures, selectedClosureKey]
  );

  const totalPhysicalCash = useMemo(() => {
    const billsSum = DENOMINATIONS.reduce((acc, d) => {
      const count = parseInt(denominations[d.key], 10) || 0;
      return acc + Math.max(0, count) * d.value;
    }, 0);
    const coins = parseFloat(denominations.coins) || 0;
    return billsSum + Math.max(0, coins);
  }, [denominations]);

  const hasCashInputs = Object.values(denominations).some((v) => String(v).trim() !== '');
  const expectedCashForDriver = Number(activeGroup?.expected_cash || 0);
  const cashDifference = totalPhysicalCash - expectedCashForDriver;

  const handleSaveCashClosure = async () => {
    if (!activeGroup || !canCloseCash) return;
    setSavingClosure(true);
    setErrorBanner('');
    try {
      const res = await cashClosuresApi.store({
        driver_id: activeGroup.driver_id,
        route_id: activeGroup.route_id,
        denominations: {
          bill_100k: parseInt(denominations.bill_100k, 10) || 0,
          bill_50k: parseInt(denominations.bill_50k, 10) || 0,
          bill_20k: parseInt(denominations.bill_20k, 10) || 0,
          bill_10k: parseInt(denominations.bill_10k, 10) || 0,
          bill_5k: parseInt(denominations.bill_5k, 10) || 0,
          bill_2k: parseInt(denominations.bill_2k, 10) || 0,
          coins: parseFloat(denominations.coins) || 0,
        },
        notes: closureNotes.trim() || undefined,
      });

      flash(res.data.message || 'Acta de cierre de caja guardada exitosamente.');
      setDenominations(EMPTY_DENOM);
      setClosureNotes('');
      await refreshCashData();
    } catch (e) {
      setErrorBanner(e.response?.data?.message || 'Error al registrar el cierre de caja.');
    } finally {
      setSavingClosure(false);
    }
  };

  const handleCreateRoute = async (data) => {
    setCreatingRoute(true);
    try {
      const res = await delivery.createRoute(data);
      flash(res.data?.message || 'Ruta creada');
      await refreshRoutes();
    } finally {
      setCreatingRoute(false);
    }
  };

  const handleIncidentReport = async (data) => {
    try {
      const res = await delivery.createIncident(data);
      flash(res.data?.message || 'Novedad reportada');
      await refreshIncidents();
      await refreshRoutes();
    } catch (e) {
      setErrorBanner(e?.response?.data?.message || 'No se pudo reportar la novedad');
    }
  };

  const handleIncidentUpdate = async (id, data) => {
    try {
      const res = await delivery.updateIncident(id, data);
      flash(res.data?.message || 'Novedad actualizada');
      await refreshIncidents();
      await refreshRoutes();
    } catch (e) {
      setErrorBanner(e?.response?.data?.message || 'No se pudo actualizar la novedad');
    }
  };

  const openPayment = (order, mode) => {
    setSelectedOrder(order);
    setPaymentAmount(order?.amount != null ? String(order.amount) : '');
    setPaymentMethod(order?.payment_method || 'cash');
    setPaymentRef(order?.bank_reference || '');
    setPaymentMode(mode);
    setContingencyReason('');
    setShowPaymentModal(true);
  };

  const handleUpdatePayment = async (forcedMethod = null) => {
    if (!selectedOrder || !canUpdatePayment) return;
    if (paymentMode === 'contingency' && !contingencyReason.trim()) {
      setErrorBanner('Ingresa el motivo de contingencia');
      return;
    }
    const chosenMethod = typeof forcedMethod === 'string' ? forcedMethod : paymentMethod;
    setErrorBanner('');
    try {
      await delivery.updatePayment({
        order_id: selectedOrder.id,
        payment_method: chosenMethod,
        received_amount: parseFloat(paymentAmount) || Number(selectedOrder.amount || 0),
        reference: paymentRef.trim() || null,
        contingency: paymentMode === 'contingency',
        contingency_reason: paymentMode === 'contingency' ? contingencyReason.trim() : null,
      });
      flash(paymentMode === 'contingency' ? 'Pago registrado por contingencia' : 'Pago registrado correctamente');
      setShowPaymentModal(false);
      setSelectedOrder(null);
      setContingencyReason('');
      setPaymentRef('');
      setPaymentMode('normal');
      await refreshCashData();
    } catch (e) {
      setErrorBanner(e.response?.data?.message || 'Error al registrar pago');
    }
  };

  const reportableOrders = useMemo(() => {
    const seen = new Set();
    const acc = [];
    routes.forEach((r) =>
      (r.stops || []).forEach((s) => {
        if (s.order_id == null || seen.has(s.order_id)) return;
        seen.add(s.order_id);
        acc.push({ id: s.order_id, client_name: s.client_name, destination: s.destination, amount: s.amount });
      })
    );
    return acc;
  }, [routes]);

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center">
          <AppIcon name="lock-fill" className="text-6xl mb-4" aria-hidden="true" />
          <h2 className="text-xl font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-2">No tienes permisos para acceder a este módulo</p>
          <p className="text-xs text-mm-text-muted mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  if (view === 'incidencias') {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">{meta.title}</h1>
            <p className="text-xs text-mm-text-muted mt-0.5">{meta.desc}</p>
          </div>
          <div className="self-start sm:self-auto shrink-0">
            <TechBadge label={meta.badge} color="red" />
          </div>
        </div>

        {toast && <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">{toast}</div>}
        {errorBanner && <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{errorBanner}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <FreshCard title="Rutas Activas" value={routeSummary?.active ?? 0} subtitle="En curso" icon="signpost-2" color="plum" />
          <FreshCard title="Novedades Abiertas" value={incSummary?.open ?? 0} subtitle="Requieren gestión" icon="exclamation-octagon" color="terracotta" />
          <FreshCard title="Alertas S.O.S." value={routeSummary?.active_sos ?? 0} subtitle="Emergencias en ruta" icon="exclamation-triangle" color={(routeSummary?.active_sos ?? 0) > 0 ? 'terracotta' : 'slate'} />
          <FreshCard title="Rutas Cerradas" value={routeSummary?.completed ?? 0} subtitle="Despachos finalizados" icon="box-seam" color="cream" />
        </div>

        <IncidentsPanel
          incidents={incidents}
          summary={incSummary}
          canManage={isManager}
          drivers={drivers}
          routes={routes}
          reportableOrders={reportableOrders}
          onReport={handleIncidentReport}
          onUpdate={handleIncidentUpdate}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">{meta.title}</h1>
          <p className="text-xs text-mm-text-muted mt-0.5">{meta.desc}</p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={meta.badge} color="plum" />
        </div>
      </div>

      {toast && <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">{toast}</div>}
      {errorBanner && <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{errorBanner}</div>}

      <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-mm-border">
        <div className="p-3.5 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted block truncate">Efectivo Total</span>
          <p className="text-lg sm:text-xl font-bold num-clean text-mm-text mt-1 break-words">{formatCOP(orderSummary?.cash_total || 0, true)}</p>
          <span className="text-[11px] text-mm-text-muted">Base de arqueo físico</span>
        </div>
        <div className="p-3.5 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted block truncate">Transferencias / QR</span>
          <p className="text-lg sm:text-xl font-bold num-clean text-sky-700 mt-1 break-words">{formatCOP(orderSummary?.digital_total || 0, true)}</p>
          <span className="text-[11px] text-mm-text-muted">Conciliación bancaria</span>
        </div>
        <div className="p-3.5 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted block truncate">Créditos B2B</span>
          <p className="text-lg sm:text-xl font-bold num-clean text-mm-primary mt-1 break-words">{formatCOP(orderSummary?.credit_total || 0, true)}</p>
          <span className="text-[11px] text-mm-text-muted">Cartera comercial</span>
        </div>
        <div className="p-3.5 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted block truncate">Pedidos Activos</span>
          <p className="text-lg sm:text-xl font-bold num-clean text-mm-text mt-1">{orderSummary?.total || 0}</p>
          <span className="text-[11px] num-clean text-emerald-700 font-semibold">Cobrado: {formatCOP(orderSummary?.collected || 0, true)}</span>
        </div>
      </div>

      <div className="bg-mm-surface rounded-xl overflow-hidden border border-mm-border">
        <div className="px-4 md:px-6 py-3.5 bg-mm-dark-surface text-white flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-mm-primary-border shrink-0" />
            <span className="text-xs sm:text-sm uppercase tracking-[0.14em] text-white font-bold flex items-center gap-2 truncate">
              <AppIcon name="cash-stack" size={16} aria-hidden="true" /> Mesa de Arqueo & Cierre de Caja por Conductor
            </span>
          </div>
          {canBypass && canUpdatePayment && (
            <button
              type="button"
              onClick={() => openPayment(null, 'contingency')}
              className="bg-mm-primary hover:bg-mm-primary-hover text-white px-4 py-2 rounded-lg font-bold text-xs transition-colors flex items-center gap-2 shrink-0 btn-press"
            >
              <AppIcon name="shield-check" size={14} aria-hidden="true" /> Registrar Pago Manual (Contingencia)
            </button>
          )}
        </div>

        <div className="p-4 md:p-6 text-mm-text space-y-6">
          <div className="bg-mm-bg rounded-xl p-4 border border-mm-border space-y-3">
            <label className="text-xs uppercase tracking-wider text-mm-primary font-bold block">
              1. Seleccionar Conductor / Ruta Pendiente de Liquidación *
            </label>
            {pendingClosures.length === 0 ? (
              <div className="p-3 rounded-lg bg-mm-surface border border-mm-border text-xs text-mm-text-muted">
                No hay conductores con pedidos entregados o cobrados pendientes por cerrar en caja.
              </div>
            ) : (
              <select
                value={selectedClosureKey}
                onChange={(e) => {
                  setSelectedClosureKey(e.target.value);
                  setDenominations(EMPTY_DENOM);
                }}
                className="w-full px-4 py-2.5 rounded-lg bg-mm-surface border border-mm-border text-sm font-semibold text-mm-text outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
              >
                {pendingClosures.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.driver_name} · {g.route_code} (Zona {g.delivery_zone}) — Efectivo esperado: {formatCOP(g.expected_cash, true)} ({g.total_orders_count} pedidos)
                  </option>
                ))}
              </select>
            )}

            {activeGroup && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] uppercase tracking-wider text-emerald-700 font-bold block">
                    Efectivo Esperado en Mano
                  </span>
                  <span className="text-lg font-bold num-clean text-emerald-800 mt-0.5 block">
                    {formatCOP(activeGroup.expected_cash, true)}
                  </span>
                  <span className="text-[10px] text-emerald-700/80">{activeGroup.cash_orders_count} pedido(s) en efectivo</span>
                </div>
                <div className="p-3.5 rounded-lg bg-sky-50 border border-sky-200">
                  <span className="text-[10px] uppercase tracking-wider text-sky-700 font-bold block">
                    Transferencias / QR
                  </span>
                  <span className="text-lg font-bold num-clean text-sky-800 mt-0.5 block">
                    {formatCOP(activeGroup.digital_total, true)}
                  </span>
                  <span className="text-[10px] text-sky-700/80">Pasa a Conciliación Bancaria</span>
                </div>
                <div className="p-3.5 rounded-lg bg-mm-primary-soft border border-mm-primary-border">
                  <span className="text-[10px] uppercase tracking-wider text-mm-primary font-bold block">
                    Créditos Firmados
                  </span>
                  <span className="text-lg font-bold num-clean text-mm-primary-hover mt-0.5 block">
                    {formatCOP(activeGroup.credit_total, true)}
                  </span>
                  <span className="text-[10px] text-mm-primary/80">Pasa a Cartera B2B</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-mm-surface rounded-xl p-4 border border-mm-border">
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <h3 className="text-xs uppercase tracking-wider text-mm-text font-bold flex items-center gap-1.5">
                  <AppIcon name="table" size={14} className="text-mm-primary" aria-hidden="true" /> 2. Mesa de Conteo de Efectivo (COP)
                </h3>
                <span className="text-[11px] text-mm-text-muted">Cantidad de billetes por denominación</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-mm-border text-mm-text-muted uppercase tracking-wider text-[10px]">
                      <th className="pb-2 font-semibold">Denominación</th>
                      <th className="pb-2 font-semibold text-center">Cantidad</th>
                      <th className="pb-2 font-semibold text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mm-border/70">
                    {DENOMINATIONS.map((d) => {
                      const qty = parseInt(denominations[d.key], 10) || 0;
                      const sub = Math.max(0, qty) * d.value;
                      return (
                        <tr key={d.key}>
                          <td className="py-2 font-medium flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded num-clean text-[10px] font-bold ${d.color}`}>
                              {d.badge}
                            </span>
                            <span className="text-mm-text-secondary">{d.label}</span>
                          </td>
                          <td className="py-2 text-center">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={denominations[d.key]}
                              onChange={(e) => setDenominations((prev) => ({ ...prev, [d.key]: e.target.value }))}
                              className="w-20 sm:w-24 px-2.5 py-1.5 rounded-lg bg-mm-bg border border-mm-border text-center num-clean font-semibold text-mm-text text-xs outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                            />
                          </td>
                          <td className="py-2 text-right num-clean font-bold text-mm-text">
                            {formatCOP(sub, true)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td className="py-2 font-medium flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          Moneda
                        </span>
                        <span className="text-mm-text-secondary">Monedas / Sencillo (Valor $)</span>
                      </td>
                      <td className="py-2 text-center">
                        <input
                          type="number"
                          step="50"
                          min="0"
                          placeholder="0"
                          value={denominations.coins}
                          onChange={(e) => setDenominations((prev) => ({ ...prev, coins: e.target.value }))}
                          className="w-20 sm:w-24 px-2.5 py-1.5 rounded-lg bg-mm-bg border border-mm-border text-center num-clean font-semibold text-mm-text text-xs outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                        />
                      </td>
                      <td className="py-2 text-right num-clean font-bold text-mm-text">
                        {formatCOP(parseFloat(denominations.coins) || 0, true)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-mm-border font-bold">
                      <td colSpan={2} className="pt-3 text-mm-text-secondary uppercase tracking-wider text-[11px]">
                        Total Efectivo Contado en Mesa:
                      </td>
                      <td className="pt-3 text-right num-clean font-bold text-base text-mm-primary">
                        {formatCOP(totalPhysicalCash, true)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-mm-bg rounded-xl p-4 border border-mm-border space-y-3">
                <h3 className="text-xs uppercase tracking-wider text-mm-text-secondary font-bold">
                  3. Cruce y Acta de Cierre
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-mm-text-secondary">
                    <span>Efectivo Esperado ({activeGroup?.route_code || 'Sin selección'}):</span>
                    <span className="num-clean font-bold text-mm-text">{formatCOP(expectedCashForDriver, true)}</span>
                  </div>
                  <div className="flex justify-between items-center text-mm-text-secondary">
                    <span>Efectivo Físico Contado:</span>
                    <span className="num-clean font-bold text-mm-primary">{formatCOP(totalPhysicalCash, true)}</span>
                  </div>
                </div>

                <div>
                  {!activeGroup ? (
                    <div className="p-3 rounded-lg bg-mm-surface border border-mm-border text-mm-text-muted text-[11px]">
                      Selecciona un conductor/ruta pendiente para ejecutar el arqueo.
                    </div>
                  ) : !hasCashInputs && expectedCashForDriver > 0 ? (
                    <div className="p-3 rounded-lg bg-mm-surface border border-mm-border text-mm-text-muted text-[11px]">
                      Digita los billetes entregados por el conductor.
                    </div>
                  ) : cashDifference === 0 ? (
                    <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="check-circle-fill" className="text-emerald-600 text-base shrink-0" />
                      <div>
                        <p>¡Cuadre de Caja Exacto!</p>
                        <p className="text-[10px] text-emerald-700 font-normal num-clean">Diferencia $0 COP</p>
                      </div>
                    </div>
                  ) : cashDifference < 0 ? (
                    <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="exclamation-octagon-fill" className="text-rose-600 text-base shrink-0" />
                      <div>
                        <p className="num-clean font-bold">Faltante en Caja: -{formatCOP(Math.abs(cashDifference), true)}</p>
                        <p className="text-[10px] text-rose-700 font-normal">Se registrará novedad de diferencia en el acta.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="info-circle-fill" className="text-amber-600 text-base shrink-0" />
                      <div>
                        <p className="num-clean font-bold">Sobrante en Caja: +{formatCOP(cashDifference, true)}</p>
                        <p className="text-[10px] text-amber-800 font-normal">El físico supera el efectivo esperado.</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold block mb-1">
                    Observaciones del Acta (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={closureNotes}
                    onChange={(e) => setClosureNotes(e.target.value)}
                    placeholder="Notas de entrega, vales o novedades de efectivo..."
                    className="w-full px-3 py-2 rounded-lg bg-mm-surface border border-mm-border text-xs text-mm-text placeholder:text-mm-text-muted outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary resize-none"
                  />
                </div>

                {canCloseCash && (
                  <button
                    type="button"
                    disabled={!activeGroup || savingClosure}
                    onClick={handleSaveCashClosure}
                    className="w-full py-2.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover disabled:opacity-40 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors btn-press"
                  >
                    <AppIcon name="floppy-fill" size={14} />
                    <span>{savingClosure ? 'Guardando Acta...' : 'Guardar Acta de Cierre de Caja'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-mm-border space-y-3">
            <h3 className="text-xs uppercase tracking-wider text-mm-text-secondary font-bold">
              Pedidos y Recaudos Recientes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cobroOrders.map((order) => (
                <div key={order.id} className="p-3.5 rounded-xl bg-mm-bg border border-mm-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-mm-text-muted truncate">
                      <span className="font-mono font-semibold">#PED-{order.id}</span> ·{' '}
                      <span className="font-mono">{order.route?.route_code || 'Sin ruta'}</span>
                    </span>
                    <StatusBadge status={order.payment_status} />
                  </div>
                  <p className="text-xs font-bold text-mm-text truncate">
                    {order.client?.business_name || order.client_name || 'Cliente'}
                  </p>
                  <p className="text-[11px] text-mm-text-muted truncate">{order.destination}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-mm-text-secondary font-semibold">
                      {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
                      {order.cash_closure_id ? ' · Liquidado' : ''}
                    </span>
                    <span className="text-sm font-bold num-clean text-mm-text">
                      {formatCOP(order.amount, true)}
                    </span>
                  </div>
                  {order.payment_status === 'pending' && canUpdatePayment && (
                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => openPayment(order, 'normal')}
                        className="flex-1 bg-mm-primary hover:bg-mm-primary-hover text-white py-1.5 rounded-lg text-[11px] font-bold"
                      >
                        Registrar Pago
                      </button>
                      {canBypass && (
                        <button
                          type="button"
                          onClick={() => openPayment(order, 'contingency')}
                          className="bg-mm-surface hover:bg-mm-surface-hover border border-mm-border text-mm-text-secondary py-1.5 px-2.5 rounded-lg text-[11px] font-bold"
                          title="Pago por Contingencia"
                        >
                          <AppIcon name="shield-exclamation" size={13} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-mm-text">
            Historial de Cierres de Caja (Actas Inmutables)
          </h2>
          <span className="text-xs num-clean font-medium text-mm-text-muted">{closureHistory.length} actas</span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-mm-border">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-mm-border bg-mm-bg text-[10px] font-bold uppercase text-mm-text-muted">
                <th className="py-2.5 px-3">Acta #</th>
                <th className="py-2.5 px-3">Fecha Cierre</th>
                <th className="py-2.5 px-3">Conductor</th>
                <th className="py-2.5 px-3">Ruta / Zona</th>
                <th className="py-2.5 px-3 text-right">Esperado</th>
                <th className="py-2.5 px-3 text-right">Contado</th>
                <th className="py-2.5 px-3 text-right">Diferencia</th>
                <th className="py-2.5 px-3">Cerrado por</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mm-border/80">
              {closureHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-mm-text-muted">
                    Aún no se han guardado actas de cierre de caja.
                  </td>
                </tr>
              ) : (
                closureHistory.map((c) => {
                  const diff = Number(c.difference || 0);
                  return (
                    <tr key={c.id} className="hover:bg-mm-bg">
                      <td className="py-2.5 px-3 font-mono font-bold text-mm-text">AC-{c.id}</td>
                      <td className="py-2.5 px-3 num-clean font-medium text-mm-text-secondary">{String(c.closure_date).slice(0, 10)}</td>
                      <td className="py-2.5 px-3 font-semibold text-mm-text">{c.driver?.name || `Conductor #${c.driver_id}`}</td>
                      <td className="py-2.5 px-3">
                        <span className="font-mono font-bold text-mm-text-secondary">{c.route?.route_code || 'Directa'}</span>
                        {c.route?.delivery_zone && (
                          <span className="text-[10px] text-mm-text-muted ml-1">({c.route.delivery_zone})</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right num-clean font-medium">{formatCOP(c.expected_cash, true)}</td>
                      <td className="py-2.5 px-3 text-right num-clean font-bold">{formatCOP(c.counted_cash, true)}</td>
                      <td className={`py-2.5 px-3 text-right num-clean font-bold ${diff === 0 ? 'text-emerald-700' : diff < 0 ? 'text-rose-600' : 'text-amber-700'}`}>
                        {diff > 0 ? `+${formatCOP(diff, true)}` : formatCOP(diff, true)}
                      </td>
                      <td className="py-2.5 px-3 text-mm-text-secondary">{c.closed_by?.name || 'Tesorería'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RouteFormModal
        isOpen={showRouteForm}
        onClose={() => setShowRouteForm(false)}
        orders={pendingOrders}
        drivers={drivers}
        onSubmit={handleCreateRoute}
        creating={creatingRoute}
      />

      <Modal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedOrder(null);
          setContingencyReason('');
          setPaymentRef('');
          setPaymentMode('normal');
        }}
        title={paymentMode === 'contingency' ? 'Pago Manual (Contingencia)' : 'Registrar Pago en Caja'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => handleUpdatePayment()}
              className="px-4 py-2 rounded-lg text-sm bg-mm-primary text-white font-bold hover:bg-mm-primary-hover"
            >
              Confirmar Pago
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {!selectedOrder && (
            <div>
              <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Pedido a Cobrar</label>
              <select
                value={selectedOrder?.id || ''}
                onChange={(e) => {
                  const o = cobroOrders.find((x) => x.id === parseInt(e.target.value, 10));
                  setSelectedOrder(o || null);
                  setPaymentAmount(o?.amount != null ? String(o.amount) : '');
                  setPaymentMethod(o?.payment_method || 'cash');
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              >
                <option value="">Seleccionar pedido…</option>
                {cobroOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #PED-{o.id} · {o.client_name} · {formatCOP(o.amount, true)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedOrder && (
            <div className="bg-mm-bg border border-mm-border rounded-lg p-3">
              <p className="text-xs text-mm-text-muted">Pedido #PED-{selectedOrder.id}</p>
              <p className="text-lg font-bold num-clean text-mm-text">{formatCOP(selectedOrder.amount, true)}</p>
              <p className="text-xs text-mm-text-muted">{selectedOrder.destination}</p>
            </div>
          )}

          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Método de Pago</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            >
              <option value="cash">Efectivo</option>
              <option value="qr">QR</option>
              <option value="transfer">Transferencia Bancaria</option>
              <option value="credit">Crédito B2B</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Monto Recibido</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-mm-border text-sm num-clean font-semibold focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Referencia / Comprobante</label>
              <input
                type="text"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="Ej: REF-9981"
                className="w-full px-3.5 py-2 rounded-lg border border-mm-border text-sm font-mono focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
          </div>

          {selectedOrder && (
            <div className="bg-mm-primary-soft border border-mm-primary-border rounded-lg p-3">
              <p className="text-xs text-mm-text-secondary">Cambio / Devuelta:</p>
              <p className="text-lg font-bold num-clean text-mm-primary">
                {formatCOP(Math.max(0, (parseFloat(paymentAmount) || 0) - Number(selectedOrder.amount || 0)), true)}
              </p>
            </div>
          )}

          {paymentMode === 'contingency' && (
            <div>
              <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">
                Motivo de Contingencia (Obligatorio)
              </label>
              <textarea
                value={contingencyReason}
                onChange={(e) => setContingencyReason(e.target.value)}
                placeholder="Ej: Pago verificado manualmente en caja"
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none resize-none"
              />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
