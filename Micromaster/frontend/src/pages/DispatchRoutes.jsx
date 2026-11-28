import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AppIcon from '../components/AppIcon';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import RouteFormModal from '../components/RouteFormModal';
import DriverAvatar from '../components/DriverAvatar';
import { delivery, orders as ordersApi, warehouse } from '../services/api';
import { formatCOP } from '../utils/currencyFormatter';
import { hasModuleAccess } from '../constants/roles';

const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];
const POLL_MS = 10000;

export default function DispatchRoutes({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canAccess = hasModuleAccess(role, 'orders_delivery');
  const isManager = role === 'ADMINISTRADOR' || role === 'SUPERVISOR_LOGISTICO';

  const [routes, setRoutes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [approvedPickingMap, setApprovedPickingMap] = useState({});
  const [loading, setLoading] = useState(true);

  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('master'); // 'master' | 'table'
  const [search, setSearch] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState(null);

  const [showRouteForm, setShowRouteForm] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);

  const [pickingOrderId, setPickingOrderId] = useState(null);
  const [batchOverrides, setBatchOverrides] = useState({});

  const [closeModalRoute, setCloseModalRoute] = useState(null);
  const [outcomesState, setOutcomesState] = useState({});
  const [closingRoute, setClosingRoute] = useState(false);

  const [returnOrderModal, setReturnOrderModal] = useState(null);
  const [returnType, setReturnType] = useState('partial');
  const [returnReason, setReturnReason] = useState('');
  const [returnDisposition, setReturnDisposition] = useState('quarantine');
  const [returnQuantities, setReturnQuantities] = useState({});
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async (silent = false) => {
    if (!canAccess) return;
    if (!silent) setLoading(true);
    try {
      const routeParams = {};
      if (zoneFilter !== 'all') routeParams.delivery_zone = zoneFilter;
      if (statusFilter !== 'all') routeParams.status = statusFilter;
      if (search.trim()) routeParams.search = search.trim();

      const requests = [delivery.getRoutes(routeParams)];
      if (isManager) {
        requests.push(
          delivery.getDrivers(),
          ordersApi.list({ status: 'pending' }),
          warehouse.approvedOrders()
        );
      }

      const [rRes, dRes, oRes, aRes] = await Promise.allSettled(requests);

      if (rRes.status === 'fulfilled') {
        setRoutes(rRes.value.data.routes || []);
        setSummary(rRes.value.data.summary || null);
      }
      if (dRes?.status === 'fulfilled') {
        setDrivers(dRes.value.data.drivers || []);
      }
      if (oRes?.status === 'fulfilled') {
        const list = oRes.value.data.orders || [];
        setPendingOrders(list.filter((o) => !o.route_id && o.status === 'pending'));
      }
      if (aRes?.status === 'fulfilled') {
        const map = {};
        (aRes.value.data.orders || []).forEach((ord) => {
          map[ord.id] = ord;
        });
        setApprovedPickingMap(map);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [canAccess, isManager, zoneFilter, statusFilter, search]);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => loadData(true), POLL_MS);
    return () => clearInterval(timer);
  }, [loadData]);

  useEffect(() => {
    if (routes.length === 0) {
      setSelectedRouteId(null);
      return;
    }
    const stillPresent = routes.some((r) => r.id === selectedRouteId);
    if (!stillPresent) {
      setSelectedRouteId(routes[0].id);
    }
  }, [routes, selectedRouteId]);

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) || routes[0] || null,
    [routes, selectedRouteId]
  );

  const handleCreateRoute = async (payload) => {
    setCreatingRoute(true);
    setFeedback(null);
    try {
      const res = await delivery.createRoute(payload);
      setFeedback({ type: 'success', message: res.data.message || 'Ruta de despacho creada.' });
      await loadData(true);
    } finally {
      setCreatingRoute(false);
    }
  };

  const handleCompletePicking = async (orderId) => {
    setPickingOrderId(orderId);
    setFeedback(null);
    try {
      const approvedOrd = approvedPickingMap[orderId];
      const overridesForOrder = {};
      if (approvedOrd?.items) {
        approvedOrd.items.forEach((it) => {
          const chosen = batchOverrides[`${orderId}-${it.id}`];
          if (chosen) {
            overridesForOrder[it.id] = Number(chosen);
          }
        });
      }

      const res = await warehouse.completeOrderPicking({
        order_id: orderId,
        batch_overrides: Object.keys(overridesForOrder).length > 0 ? overridesForOrder : undefined,
      });

      setFeedback({
        type: 'success',
        message: res.data.message || `Pedido #PED-${orderId} alistado por FEFO correctamente.`,
      });
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || `No se pudo confirmar el alistamiento del pedido #PED-${orderId}.`,
      });
    } finally {
      setPickingOrderId(null);
    }
  };

  const openCloseRouteModal = (route) => {
    const init = {};
    (route.stops || []).forEach((stop) => {
      if (stop.status === 'cancelled') return;
      const itemQtyMap = {};
      (stop.items || []).forEach((it) => {
        const base = Number(it.quantity_dispatched || it.quantity_ordered || 0);
        itemQtyMap[it.id] = base > 0 ? String(base) : '0';
      });
      init[stop.order_id] = {
        outcome: stop.status === 'delivered' ? 'delivered_full' : 'delivered_full',
        reason: '',
        disposition: 'quarantine',
        returnQty: itemQtyMap,
      };
    });
    setOutcomesState(init);
    setCloseModalRoute(route);
  };

  const handleSubmitCloseRoute = async () => {
    if (!closeModalRoute) return;
    setClosingRoute(true);
    setFeedback(null);
    try {
      const outcomes = (closeModalRoute.stops || [])
        .filter((s) => s.status !== 'cancelled')
        .map((stop) => {
          const cfg = outcomesState[stop.order_id] || { outcome: 'delivered_full' };
          const payload = {
            order_id: stop.order_id,
            outcome: cfg.outcome,
          };

          if (cfg.outcome === 'partial_return') {
            payload.reason = cfg.reason || 'Devolución parcial en cierre de ruta';
            payload.disposition = cfg.disposition || 'quarantine';
            payload.items = (stop.items || [])
              .map((it) => ({
                order_item_id: it.id,
                quantity_returned: Number(cfg.returnQty?.[it.id] || 0),
              }))
              .filter((x) => x.quantity_returned > 0);
          } else if (cfg.outcome === 'full_reject') {
            payload.reason = cfg.reason || 'Rechazo total del cliente en cierre de ruta';
            payload.disposition = cfg.disposition || 'quarantine';
          }

          return payload;
        });

      const res = await delivery.closeRoute(closeModalRoute.id, { outcomes });
      setFeedback({
        type: 'success',
        message: res.data.message || `Ruta ${closeModalRoute.route_code} cerrada correctamente.`,
      });
      setCloseModalRoute(null);
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || 'Error al cerrar la ruta.',
      });
    } finally {
      setClosingRoute(false);
    }
  };

  const openSingleReturnModal = (stop) => {
    const qtyMap = {};
    (stop.items || []).forEach((it) => {
      qtyMap[it.id] = '';
    });
    setReturnType('partial');
    setReturnReason('');
    setReturnDisposition('quarantine');
    setReturnQuantities(qtyMap);
    setReturnOrderModal(stop);
  };

  const handleSubmitSingleReturn = async () => {
    if (!returnOrderModal) return;
    setSubmittingReturn(true);
    setFeedback(null);
    try {
      const payload = {
        return_type: returnType,
        reason: returnReason.trim() || (returnType === 'full_reject' ? 'Rechazo total en punto de entrega' : 'Devolución parcial en ruta'),
        disposition: returnDisposition,
      };

      if (returnType === 'partial') {
        payload.items = (returnOrderModal.items || [])
          .map((it) => ({
            order_item_id: it.id,
            quantity_returned: Number(returnQuantities[it.id] || 0),
          }))
          .filter((x) => x.quantity_returned > 0);
      }

      const res = await delivery.recordReturn(returnOrderModal.order_id, payload);
      setFeedback({
        type: 'success',
        message: res.data.message || `Devolución registrada en #PED-${returnOrderModal.order_id}.`,
      });
      setReturnOrderModal(null);
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || 'No se pudo registrar la devolución.',
      });
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AppIcon name="lock-fill" size={40} className="text-mm-text-muted mb-3" />
          <h2 className="text-lg font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-1">No tienes permisos para Despachos y Rutas por Zona.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">Despachos & Rutas por Zona</h1>
            <TechBadge label="DESPACHOS POR ZONA" color="plum" size="sm" />
          </div>
          <p className="text-xs text-mm-text-muted mt-0.5">
            Planificación geográfica en Popayán, alistamiento FEFO en bodega, cierre de ruta y devoluciones a cuarentena.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {isManager && (
            <button
              type="button"
              onClick={() => setShowRouteForm(true)}
              className="px-4 py-2 rounded-lg text-xs font-extrabold bg-mm-primary text-white hover:bg-mm-primary-hover transition-colors flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nueva Ruta ({pendingOrders.length} pend.)</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs border flex items-center justify-between gap-2 ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AppIcon name={feedback.type === 'error' ? 'exclamation-octagon' : 'check2-circle'} size={16} className="shrink-0" />
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold opacity-75 hover:opacity-100 shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Tira unificada KPI sin cartas infladas */}
      <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-mm-border">
        <div className="p-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Total Rutas</span>
            <AppIcon name="signpost-2" size={14} className="text-mm-dark-surface" />
          </div>
          <p className="text-xl font-bold num-clean text-mm-text mt-1">{summary?.total || 0}</p>
          <p className="text-[11px] text-mm-text-muted">En programación</p>
        </div>
        <div className="p-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">En Curso</span>
            <AppIcon name="truck" size={14} className="text-mm-primary" />
          </div>
          <p className="text-xl font-bold num-clean text-mm-primary mt-1">{summary?.active || 0}</p>
          <p className="text-[11px] text-mm-text-muted">Despacho activo</p>
        </div>
        <div className="p-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Completadas</span>
            <AppIcon name="check2-circle" size={14} className="text-emerald-600" />
          </div>
          <p className="text-xl font-bold num-clean text-emerald-700 mt-1">{summary?.completed || 0}</p>
          <p className="text-[11px] text-mm-text-muted">Cerradas con liquidación</p>
        </div>
        <div className="p-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Alertas S.O.S.</span>
            <AppIcon name="exclamation-triangle" size={14} className={(summary?.active_sos || 0) > 0 ? 'text-rose-600' : 'text-mm-text-muted'} />
          </div>
          <p className={`text-xl font-bold num-clean mt-1 ${(summary?.active_sos || 0) > 0 ? 'text-rose-700' : 'text-mm-text'}`}>
            {summary?.active_sos || 0}
          </p>
          <p className="text-[11px] num-clean font-medium text-mm-text-muted">{summary?.open_incidents || 0} novedades abiertas</p>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-mm-surface p-3 rounded-xl border border-mm-border">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoneFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              zoneFilter === 'all'
                ? 'bg-mm-primary text-white'
                : 'bg-mm-bg border border-mm-border text-mm-text-secondary hover:text-mm-text'
            }`}
          >
            Todas las Zonas
          </button>
          {ZONES.map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                zoneFilter === z
                  ? 'bg-mm-primary text-white'
                  : 'bg-mm-surface border border-mm-border text-mm-text-secondary hover:bg-mm-bg'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-mm-border bg-mm-surface text-xs font-semibold text-mm-text-secondary outline-none focus:border-mm-primary"
          >
            <option value="all">Todos los Estados</option>
            <option value="in_progress">En Curso</option>
            <option value="pending">Pendientes</option>
            <option value="completed">Completadas</option>
          </select>

          <div className="relative">
            <AppIcon name="search" size={13} className="absolute left-3 top-2.5 text-mm-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código o destino..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-mm-border text-xs w-48 focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            />
          </div>

          <div className="flex rounded-lg border border-mm-border overflow-hidden bg-mm-surface">
            <button
              type="button"
              onClick={() => setViewMode('master')}
              className={`px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 transition-colors ${
                viewMode === 'master' ? 'bg-mm-primary text-white' : 'bg-mm-surface text-mm-text-secondary hover:bg-mm-bg'
              }`}
            >
              <AppIcon name="grid-1x2-fill" size={13} />
              <span>Maestro-Detalle</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 transition-colors ${
                viewMode === 'table' ? 'bg-mm-primary text-white' : 'bg-mm-surface text-mm-text-secondary hover:bg-mm-bg'
              }`}
            >
              <AppIcon name="table" size={13} />
              <span>Tabla</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 bg-mm-surface rounded-xl border border-mm-border">
          <div className="w-8 h-8 border-2 border-mm-primary/20 border-t-mm-primary rounded-full animate-spin" />
        </div>
      ) : routes.length === 0 ? (
        <div className="bg-mm-surface rounded-xl border border-mm-border p-10 text-center text-mm-text-muted text-sm">
          No hay rutas registradas con los filtros actuales.
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-mm-border bg-mm-surface">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-mm-bg border-b border-mm-border uppercase text-[10px] font-bold text-mm-text-muted">
                <th className="py-3 px-3">Código</th>
                <th className="py-3 px-3">Zona</th>
                <th className="py-3 px-3">Conductor & Vehículo</th>
                <th className="py-3 px-3">Destino</th>
                <th className="py-3 px-3">Progreso</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3">S.O.S.</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mm-border/80">
              {routes.map((r) => (
                <tr key={r.id} className="hover:bg-mm-bg">
                  <td className="py-3 px-3 font-mono font-bold text-mm-text whitespace-nowrap">{r.route_code}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-mm-bg text-mm-text-secondary font-bold border border-mm-border whitespace-nowrap">
                      {r.delivery_zone}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-mm-text">{r.driver?.name || 'Sin asignar'}</p>
                    <p className="text-[11px] text-mm-text-muted">{r.driver?.vehicle || '—'}</p>
                  </td>
                  <td className="py-3 px-3 text-mm-text-secondary max-w-xs truncate">{r.destination}</td>
                  <td className="py-3 px-3 num-clean font-bold whitespace-nowrap">
                    {r.delivered_count}/{r.stops_count} ({r.progress}%)
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {r.active_sos ? (
                      <a
                        href={r.active_sos.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-600 text-white font-bold text-[10px] hover:bg-rose-700"
                      >
                        <AppIcon name="exclamation-octagon-fill" size={11} />
                        <span>S.O.S. Ver Maps</span>
                      </a>
                    ) : (
                      <span className="text-mm-text-muted">Sin S.O.S.</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRouteId(r.id);
                          setViewMode('master');
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary font-bold text-[11px]"
                      >
                        Ver Detalle
                      </button>
                      {isManager && r.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => openCloseRouteModal(r)}
                          className="px-2.5 py-1.5 rounded-lg bg-mm-primary text-white font-bold text-[11px] hover:bg-mm-primary-hover"
                        >
                          Cerrar Ruta
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Layout estructurado Master-Detail sin mapa y sin huecos muertos */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Izquierda: Tabla Maestra de Rutas */}
          <div className="xl:col-span-5 bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
            <div className="px-4 py-3 border-b border-mm-border flex items-center justify-between bg-mm-bg">
              <div className="flex items-center gap-2">
                <AppIcon name="signpost-2" size={14} className="text-mm-primary" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-mm-text">
                  Rutas Programadas ({routes.length})
                </h2>
              </div>
              <span className="text-[11px] text-mm-text-muted">Selecciona para alistar</span>
            </div>

            <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-mm-surface border-b border-mm-border z-10">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">
                    <th className="py-2.5 px-3.5">Ruta / Zona</th>
                    <th className="py-2.5 px-2">Conductor</th>
                    <th className="py-2.5 px-2 text-right">Avance</th>
                    <th className="py-2.5 px-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mm-border/80">
                  {routes.map((route) => {
                    const isSelected = selectedRoute?.id === route.id;
                    return (
                      <tr
                        key={route.id}
                        onClick={() => setSelectedRouteId(route.id)}
                        className={`cursor-pointer transition-colors border-l-4 ${
                          isSelected
                            ? 'border-l-mm-primary bg-mm-primary-soft/70'
                            : route.active_sos
                              ? 'border-l-rose-500 bg-rose-50/40 hover:bg-rose-50/70'
                              : 'border-l-transparent hover:bg-mm-bg'
                        }`}
                      >
                        <td className="py-3 px-3.5 align-top">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-extrabold text-mm-text">
                              {route.route_code}
                            </span>
                            {route.active_sos && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black">
                                S.O.S.
                              </span>
                            )}
                          </div>
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-mm-bg border border-mm-border text-[10px] font-bold text-mm-text-secondary">
                            Zona {route.delivery_zone}
                          </span>
                        </td>
                        <td className="py-3 px-2 align-top max-w-[140px]">
                          <p className="font-bold text-mm-text truncate">
                            {route.driver?.name || 'Sin conductor'}
                          </p>
                          <p className="text-[10px] text-mm-text-muted truncate">
                            {route.destination}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-right align-top whitespace-nowrap">
                          <span className="num-clean font-bold text-mm-text block">
                            {route.delivered_count}/{route.stops_count}
                          </span>
                          <div className="w-14 h-1.5 bg-mm-surface-hover rounded-full overflow-hidden ml-auto mt-1">
                            <div
                              className="h-full bg-mm-primary"
                              style={{ width: `${Math.min(100, route.progress || 0)}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right align-top">
                          <StatusBadge status={route.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Derecha: Panel de Detalle y Alistamiento FEFO */}
          <div className="xl:col-span-7 xl:sticky xl:top-16">
            {selectedRoute ? (
              <div
                className={`bg-mm-surface rounded-xl border overflow-hidden ${
                  selectedRoute.active_sos ? 'border-rose-300' : 'border-mm-border'
                }`}
              >
                {selectedRoute.active_sos && (
                  <div className="bg-rose-600 text-white px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      <AppIcon name="exclamation-octagon-fill" size={18} className="shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold uppercase tracking-wider">Alerta S.O.S. Activa</p>
                        <p className="text-xs text-rose-100 truncate">
                          {selectedRoute.active_sos.description || 'Emergencia reportada por conductor'}
                        </p>
                      </div>
                    </div>
                    <a
                      href={selectedRoute.active_sos.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-mm-surface text-rose-700 text-xs font-extrabold hover:bg-rose-50"
                    >
                      Abrir Ubicación Maps →
                    </a>
                  </div>
                )}

                <div className="p-4 border-b border-mm-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-mm-bg">
                  <div className="flex items-center gap-3 min-w-0">
                    <DriverAvatar driver={selectedRoute.driver} size="md" showSignal={false} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-base text-mm-text">
                          {selectedRoute.route_code}
                        </span>
                        <StatusBadge status={selectedRoute.status} />
                        <span className="px-2 py-0.5 rounded-md bg-mm-surface border border-mm-border text-[10px] font-bold text-mm-text-secondary">
                          Zona {selectedRoute.delivery_zone}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-mm-text truncate mt-0.5">
                        {selectedRoute.driver?.name || 'Sin conductor'} · {selectedRoute.driver?.vehicle || 'Sin vehículo'}
                      </p>
                      <p className="text-[11px] text-mm-text-muted truncate">
                        {selectedRoute.destination} · Programada: <span className="num-clean font-medium text-mm-text-secondary">{selectedRoute.scheduled_date}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-xs num-clean font-bold text-mm-text">
                        {selectedRoute.delivered_count}/{selectedRoute.stops_count} entregas ({selectedRoute.progress}%)
                      </span>
                      <div className="w-28 h-1.5 bg-mm-surface-hover rounded-full overflow-hidden mt-1 sm:ml-auto">
                        <div className="h-full bg-mm-primary" style={{ width: `${Math.min(100, selectedRoute.progress || 0)}%` }} />
                      </div>
                    </div>

                    {isManager && selectedRoute.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => openCloseRouteModal(selectedRoute)}
                        className="px-3 py-1.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer btn-press transition-colors"
                      >
                        <AppIcon name="check2-square" size={13} />
                        <span>Cerrar Ruta / Devolución</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-mm-text-muted num-clean">
                      Paradas & Picking FEFO ({selectedRoute.stops?.length || 0})
                    </p>
                    <span className="text-[11px] text-mm-text-muted">
                      Override manual de lote habilitado antes del picking
                    </span>
                  </div>

                  {(selectedRoute.stops || []).length === 0 ? (
                    <div className="p-6 rounded-lg border border-dashed border-mm-border text-center text-xs text-mm-text-muted">
                      Sin pedidos asignados en esta ruta.
                    </div>
                  ) : (
                    <div className="divide-y divide-mm-border border border-mm-border rounded-xl overflow-hidden">
                      {selectedRoute.stops.map((stop) => {
                        const approvedOrder = approvedPickingMap[stop.order_id];
                        return (
                          <div
                            key={stop.order_id}
                            className="p-3.5 bg-mm-surface space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-xs text-mm-text">
                                    #PED-{stop.order_id}
                                  </span>
                                  <span className="text-xs font-bold text-mm-text">{stop.client_name}</span>
                                  <StatusBadge status={stop.status} />
                                </div>
                                <p className="text-[11px] text-mm-text-muted truncate mt-0.5">{stop.destination}</p>
                              </div>
                              <span className="num-clean font-bold text-sm text-mm-text shrink-0">
                                {formatCOP(stop.amount, true)}
                              </span>
                            </div>

                            {(stop.items || []).length > 0 && (
                              <div className="space-y-1.5 text-[11px] bg-mm-bg rounded-lg p-2.5 border border-mm-border">
                                {stop.items.map((it) => {
                                  const appItem = approvedOrder?.items?.find((a) => a.id === it.id);
                                  return (
                                    <div key={it.id} className="flex items-center justify-between gap-2 flex-wrap">
                                      <span className="text-mm-text-secondary font-medium min-w-0">
                                        {it.ingredient_name || `Producto #${it.ingredient_id}`} —{' '}
                                        <strong className="num-clean font-semibold text-mm-text">
                                          {it.quantity_ordered} {it.unit}
                                        </strong>
                                      </span>

                                      {stop.status === 'assigned' && isManager && appItem?.available_batches?.length > 0 && (
                                        <select
                                          value={batchOverrides[`${stop.order_id}-${it.id}`] || appItem.fefo_suggested_batch?.id || ''}
                                          onChange={(e) =>
                                            setBatchOverrides((prev) => ({
                                              ...prev,
                                              [`${stop.order_id}-${it.id}`]: e.target.value,
                                            }))
                                          }
                                          className="w-full sm:w-auto max-w-full px-2 py-1 rounded-md border border-mm-border text-[10px] font-mono bg-mm-surface focus:border-mm-primary outline-none"
                                          title="Lote FEFO sugerido (puedes hacer override manual)"
                                        >
                                          {appItem.available_batches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                              {b.batch_code} · {b.storage_zone} · Vence {b.expiration_date} (Disp {b.available_quantity})
                                            </option>
                                          ))}
                                        </select>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <div className="flex items-center justify-end gap-2 flex-wrap">
                              {stop.status === 'assigned' && isManager && (
                                <button
                                  type="button"
                                  disabled={pickingOrderId === stop.order_id}
                                  onClick={() => handleCompletePicking(stop.order_id)}
                                  className="px-3 py-1.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 btn-press transition-colors"
                                >
                                  <AppIcon name="box-seam" size={12} />
                                  <span>
                                    {pickingOrderId === stop.order_id
                                      ? 'Descontando FEFO...'
                                      : 'Confirmar Alistamiento FEFO (Picking)'}
                                  </span>
                                </button>
                              )}

                              {['assigned', 'in_transit'].includes(stop.status) && isManager && (
                                <button
                                  type="button"
                                  onClick={() => openSingleReturnModal(stop)}
                                  className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold transition-colors"
                                >
                                  Devolución / Rechazo
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-mm-surface rounded-xl border border-mm-border p-10 text-center text-mm-text-muted text-xs">
                Selecciona una ruta de la izquierda para ver sus paradas y gestionar el picking FEFO.
              </div>
            )}
          </div>
        </div>
      )}

      <RouteFormModal
        isOpen={showRouteForm}
        onClose={() => setShowRouteForm(false)}
        orders={pendingOrders}
        drivers={drivers}
        onSubmit={handleCreateRoute}
        creating={creatingRoute}
      />

      <Modal
        isOpen={!!closeModalRoute}
        onClose={() => setCloseModalRoute(null)}
        title={closeModalRoute ? `Cerrar Ruta ${closeModalRoute.route_code} · Zona ${closeModalRoute.delivery_zone}` : ''}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCloseModalRoute(null)}
              className="px-4 py-2 rounded-lg text-sm font-semibold border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={closingRoute}
              onClick={handleSubmitCloseRoute}
              className="px-4 py-2 rounded-lg text-sm font-extrabold bg-mm-primary text-white hover:bg-mm-primary-hover disabled:opacity-50 btn-press"
            >
              {closingRoute ? 'Cerrando Ruta...' : 'Confirmar Cierre de Ruta'}
            </button>
          </>
        }
      >
        {closeModalRoute && (
          <div className="space-y-4">
            <p className="text-xs text-mm-text-secondary">
              Define el resultado final de cada pedido en la ruta. Las devoluciones o rechazos reingresan automáticamente a inventario (Cuarentena Devoluciones / Restock / Merma) y recalculan el monto facturable.
            </p>
            {(closeModalRoute.stops || []).filter((s) => s.status !== 'cancelled').map((stop) => {
              const cfg = outcomesState[stop.order_id] || { outcome: 'delivered_full', reason: '', disposition: 'quarantine', returnQty: {} };
              return (
                <div key={stop.order_id} className="rounded-xl border border-mm-border p-3.5 space-y-2.5 bg-mm-bg">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-xs text-mm-text">#PED-{stop.order_id}</span>{' '}
                      <span className="text-xs font-bold text-mm-text">{stop.client_name}</span>
                      <p className="text-[11px] text-mm-text-muted num-clean font-medium">{stop.destination} · {formatCOP(stop.amount, true)}</p>
                    </div>
                    <select
                      value={cfg.outcome}
                      onChange={(e) =>
                        setOutcomesState((prev) => ({
                          ...prev,
                          [stop.order_id]: { ...cfg, outcome: e.target.value },
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg border border-mm-border bg-mm-surface text-xs font-bold focus:border-mm-primary outline-none"
                    >
                      <option value="delivered_full">Entrega Total</option>
                      <option value="partial_return">Entrega Parcial (Devolución)</option>
                      <option value="full_reject">Rechazo Total</option>
                    </select>
                  </div>

                  {cfg.outcome !== 'delivered_full' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-mm-surface p-3 rounded-lg border border-mm-border">
                      <input
                        type="text"
                        placeholder="Motivo de devolución o rechazo..."
                        value={cfg.reason}
                        onChange={(e) =>
                          setOutcomesState((prev) => ({
                            ...prev,
                            [stop.order_id]: { ...cfg, reason: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
                      />
                      <select
                        value={cfg.disposition}
                        onChange={(e) =>
                          setOutcomesState((prev) => ({
                            ...prev,
                            [stop.order_id]: { ...cfg, disposition: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg border border-mm-border text-xs font-semibold focus:border-mm-primary outline-none"
                      >
                        <option value="quarantine">Reingresar a Cuarentena</option>
                        <option value="restock">Reingresar Apto (Restock)</option>
                        <option value="waste">Dar de Baja (Merma)</option>
                      </select>

                      {cfg.outcome === 'partial_return' && (stop.items || []).length > 0 && (
                        <div className="sm:col-span-2 space-y-1.5 pt-1">
                          <p className="text-[10px] font-bold uppercase text-mm-text-muted">Cantidades Devueltas por Ítem</p>
                          {stop.items.map((it) => (
                            <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
                              <span className="min-w-0 truncate">
                                {it.ingredient_name} (Despachado: {it.quantity_dispatched || it.quantity_ordered} {it.unit})
                              </span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max={it.quantity_dispatched || it.quantity_ordered}
                                value={cfg.returnQty?.[it.id] ?? ''}
                                onChange={(e) =>
                                  setOutcomesState((prev) => ({
                                    ...prev,
                                    [stop.order_id]: {
                                      ...cfg,
                                      returnQty: { ...(cfg.returnQty || {}), [it.id]: e.target.value },
                                    },
                                  }))
                                }
                                className="w-28 shrink-0 px-2 py-1 rounded-lg border border-mm-border text-right num-clean font-semibold"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!returnOrderModal}
        onClose={() => setReturnOrderModal(null)}
        title={returnOrderModal ? `Registrar Devolución · #PED-${returnOrderModal.order_id}` : ''}
        footer={
          <>
            <button
              type="button"
              onClick={() => setReturnOrderModal(null)}
              className="px-4 py-2 rounded-lg text-sm font-semibold border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submittingReturn}
              onClick={handleSubmitSingleReturn}
              className="px-4 py-2 rounded-lg text-sm font-extrabold bg-mm-primary text-white hover:bg-mm-primary-hover disabled:opacity-50 btn-press"
            >
              {submittingReturn ? 'Registrando...' : 'Guardar Devolución'}
            </button>
          </>
        }
      >
        {returnOrderModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Tipo</label>
                <select
                  value={returnType}
                  onChange={(e) => setReturnType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs font-bold focus:border-mm-primary outline-none"
                >
                  <option value="partial">Entrega Parcial</option>
                  <option value="full_reject">Rechazo Total</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Disposición Bodega</label>
                <select
                  value={returnDisposition}
                  onChange={(e) => setReturnDisposition(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs font-bold focus:border-mm-primary outline-none"
                >
                  <option value="quarantine">Cuarentena Devoluciones</option>
                  <option value="restock">Restock Apto</option>
                  <option value="waste">Merma / Destrucción</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Motivo</label>
              <input
                type="text"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Ej: Empaque averiado, temperatura, local cerrado..."
                className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
              />
            </div>

            {returnType === 'partial' && (returnOrderModal.items || []).length > 0 && (
              <div className="space-y-2 border-t border-mm-border pt-3">
                <p className="text-xs font-bold uppercase text-mm-text-muted">Cantidades Devueltas</p>
                {returnOrderModal.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate">
                      {it.ingredient_name} ({it.quantity_dispatched || it.quantity_ordered} {it.unit})
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max={it.quantity_dispatched || it.quantity_ordered}
                      value={returnQuantities[it.id] ?? ''}
                      onChange={(e) =>
                        setReturnQuantities((prev) => ({ ...prev, [it.id]: e.target.value }))
                      }
                      placeholder="0"
                      className="w-28 shrink-0 px-2.5 py-1.5 rounded-lg border border-mm-border num-clean font-semibold text-right"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
