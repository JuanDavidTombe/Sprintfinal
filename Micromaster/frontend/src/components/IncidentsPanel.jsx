import React, { useState } from 'react';
import AppIcon from './AppIcon';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import DriverAvatar from './DriverAvatar';

const SEVERITY = {
  critical: { stripe: 'bg-rose-600', chip: 'bg-rose-50 text-rose-700 border border-rose-200', icon: 'exclamation-octagon-fill' },
  warning: { stripe: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800 border border-amber-200', icon: 'exclamation-triangle-fill' },
  attention: { stripe: 'bg-amber-400', chip: 'bg-amber-50 text-amber-800 border border-amber-200', icon: 'geo-alt-fill' },
  info: { stripe: 'bg-sky-500', chip: 'bg-sky-50 text-sky-700 border border-sky-200', icon: 'info-circle-fill' },
};

const TYPES = [
  { value: 'CLIENT_NOT_FOUND', label: 'Cliente ausente' },
  { value: 'VEHICLE_BREAKDOWN', label: 'Vehículo varado' },
  { value: 'WRONG_ADDRESS', label: 'Dirección incorrecta' },
  { value: 'SOS_ALERT', label: 'Alerta S.O.S. Emergencia' },
  { value: 'DAMAGED_GOODS', label: 'Mercancía averiada' },
  { value: 'CLIENT_REJECTED', label: 'Rechazo del cliente' },
  { value: 'OTHER', label: 'Otra novedad' },
];

function ago(iso) {
  if (!iso) return '';
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `hace ${s}s`;
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return `hace ${Math.round(s / 86400)} d`;
}

export default function IncidentsPanel({
  incidents = [],
  summary,
  canManage = false,
  drivers = [],
  routes = [],
  reportableOrders = [],
  onReport,
  onUpdate,
  reporting,
}) {
  const [showReport, setShowReport] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [type, setType] = useState('CLIENT_NOT_FOUND');
  const [description, setDescription] = useState('');
  const [open, setOpen] = useState({});
  const [error, setError] = useState('');

  const [reassignIncident, setReassignIncident] = useState(null);
  const [targetRouteId, setTargetRouteId] = useState('');
  const [reassigning, setReassigning] = useState(false);

  const handleConfirmReassign = async () => {
    if (!reassignIncident || !targetRouteId) return;
    setReassigning(true);
    try {
      const targetRoute = routes.find((r) => String(r.id) === String(targetRouteId));
      await onUpdate(reassignIncident.id, {
        status: 'RESOLVED',
        route_id: Number(targetRouteId),
        driver_id: targetRoute?.driver?.id || undefined,
        resolution: `Pedidos reasignados a ${targetRoute?.route_code || `Ruta #${targetRouteId}`} por avería física (inventario en tránsito ajustado automáticamente).`,
      });
      setReassignIncident(null);
      setTargetRouteId('');
    } catch (err) {
      console.error(err);
    } finally {
      setReassigning(false);
    }
  };

  const submitReport = async () => {
    setError('');
    try {
      await onReport({ order_id: Number(orderId), type, description: description || undefined });
      setShowReport(false);
      setOrderId('');
      setDescription('');
    } catch (e) {
      const data = e?.response?.data;
      setError(data?.message || Object.values(data?.errors || {}).flat().join(' · ') || 'No se pudo reportar');
    }
  };

  return (
    <div className="bg-mm-surface rounded-xl border border-mm-border p-5 flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="min-w-0">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-text-secondary">Novedades de campo</h2>
          <p className="text-[11px] text-mm-text-muted mt-0.5 num-clean font-medium">
            {summary ? `${summary.open} abiertas · ${summary.resolved} resueltas` : `${incidents.length} registros`}
          </p>
        </div>
        <button
          onClick={() => setShowReport(true)}
          className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-mm-primary hover:bg-mm-primary-hover text-white transition-colors shrink-0 btn-press"
        >
          + Reportar
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 -mr-1" style={{ maxHeight: 560 }}>
        {incidents.length === 0 && (
          <div className="p-6 text-center rounded-xl border border-dashed border-mm-border">
            <div className="text-2xl mb-2 text-emerald-500"><AppIcon name="check-circle-fill" size={26} aria-hidden="true" /></div>
            <p className="text-xs font-bold text-mm-text-secondary">Sin novedades</p>
            <p className="text-[11px] text-mm-text-muted mt-1">Ruta despejada en todo el día de operación.</p>
          </div>
        )}

        {incidents.map((inc) => {
          const sev = SEVERITY[inc.severity] || SEVERITY.info;
          const isOpen = inc.status === 'OPEN';
          const expanded = open[inc.id];

          return (
            <div
              key={inc.id}
              className={`rounded-xl border overflow-hidden transition-colors ${
                isOpen ? 'border-rose-200 bg-mm-surface' : 'border-mm-border bg-mm-bg/70 opacity-85'
              }`}
            >
              <div className="flex">
                <span className={`w-1.5 shrink-0 ${sev.stripe}`} />
                <div className="p-3 flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${sev.chip}`}>
                        <AppIcon name={sev.icon} size={12} /> {inc.type_label}
                      </span>
                      <p className="text-xs font-semibold text-mm-text mt-1.5 truncate">
                        {inc.route?.route_code} · Pedido #{inc.order_id}
                      </p>
                      <p className="text-[11px] text-mm-text-muted truncate">{inc.order?.client_name}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge status={inc.status === 'OPEN' ? 'Open' : 'Resolved'} />
                      <span className="text-[10px] text-mm-text-muted">{ago(inc.reported_at)}</span>
                    </div>
                  </div>

                  {inc.description && (
                    <p className="text-[11px] text-mm-text-muted mt-2 line-clamp-2">{inc.description}</p>
                  )}

                  {inc.driver && (
                    <div className="flex items-center gap-2 mt-2">
                      <DriverAvatar driver={inc.driver} size="sm" showSignal={false} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-mm-text-secondary truncate">{inc.driver.name}</p>
                        <p className="text-[10px] text-mm-text-muted truncate">{inc.driver.vehicle}</p>
                      </div>
                    </div>
                  )}

                  {inc.status === 'RESOLVED' && inc.resolution && (
                    <p className="text-[10px] text-green-700 bg-green-500/10 rounded-lg px-2 py-1 mt-2">
                      <AppIcon name="check-lg"  aria-hidden="true" /> {inc.resolution}
                    </p>
                  )}

                  {inc.type === 'VEHICLE_BREAKDOWN' && isOpen && canManage && (
                    <button
                      onClick={() => { setReassignIncident(inc); setTargetRouteId(''); }}
                      className="mt-2.5 w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-mm-text font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      <AppIcon name="truck-flatbed" className="text-sm"  aria-hidden="true" />
                      Reasignar Pedidos de Ruta
                    </button>
                  )}

                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      onClick={() => setOpen((p) => ({ ...p, [inc.id]: !p[inc.id] }))}
                      className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted hover:text-mm-text-secondary"
                    >
                      {expanded ? '− Menos' : '+ Acciones'}
                    </button>
                  </div>

                  {expanded && canManage && (
                    <div className="mt-2 p-2.5 rounded-lg bg-mm-bg border border-mm-border space-y-2">
                      {isOpen ? (
                        <button
                          onClick={() => onUpdate(inc.id, { status: 'RESOLVED', resolution: 'Resuelta desde el panel de Logística' })}
                          className="w-full py-2 rounded-lg bg-mm-primary text-white text-[11px] font-bold hover:bg-mm-primary-hover"
                        >
                          <AppIcon name="check-lg" size={12} aria-hidden="true" /> Marcar como resuelta
                        </button>
                      ) : (
                        <button
                          onClick={() => onUpdate(inc.id, { status: 'OPEN' })}
                          className="w-full py-2 rounded-lg border border-slate-300 text-mm-text-secondary text-[11px] font-bold hover:bg-mm-surface"
                        >
                          <AppIcon name="arrow-counterclockwise" size={12} aria-hidden="true" /> Reabrir novedad
                        </button>
                      )}

                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-mm-text-muted">Reasignar conductor</label>
                        <select
                          value=""
                          onChange={(e) => e.target.value && onUpdate(inc.id, { driver_id: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-lg border border-mm-border text-[11px] bg-mm-surface"
                        >
                          <option value="">Seleccionar…</option>
                          {drivers.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-mm-text-muted">Cambiar de ruta</label>
                        <select
                          value=""
                          onChange={(e) => e.target.value && onUpdate(inc.id, { route_id: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-lg border border-mm-border text-[11px] bg-mm-surface"
                        >
                          <option value="">Seleccionar…</option>
                          {routes.map((r) => (
                            <option key={r.id} value={r.id}>{r.route_code} — {r.destination}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={showReport}
        onClose={() => { setShowReport(false); setError(''); }}
        title="Reportar novedad de campo"
        footer={
          <>
            <button onClick={() => setShowReport(false)} className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg">
              Cancelar
            </button>
            <button
              onClick={submitReport}
              disabled={!orderId || reporting}
              className="px-4 py-2 rounded-lg text-sm bg-mm-primary text-white font-bold hover:bg-mm-primary-hover disabled:opacity-40"
            >
              {reporting ? 'Enviando…' : 'Reportar'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Pedido afectado</label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            >
              <option value="">Seleccione un pedido con ruta…</option>
              {reportableOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id} — {o.client_name} ({o.destination})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Tipo de novedad</label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setType(t.value)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    type === t.value
                      ? 'bg-mm-primary text-white border-mm-primary'
                      : 'bg-mm-surface text-mm-text-secondary border-mm-border hover:border-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Detalle lo ocurrido en el punto de entrega…"
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none resize-none"
            />
          </div>

          {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">{error}</div>}
        </div>
      </Modal>

      <Modal
        isOpen={!!reassignIncident}
        onClose={() => { setReassignIncident(null); setTargetRouteId(''); }}
        title="Reasignar Pedidos de Ruta (Vehículo Varado)"
        footer={
          <>
            <button
              onClick={() => { setReassignIncident(null); setTargetRouteId(''); }}
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirmReassign}
              disabled={!targetRouteId || reassigning}
              className="px-4 py-2 rounded-lg text-sm bg-mm-primary hover:bg-mm-primary-hover text-white font-bold disabled:opacity-40 transition-colors flex items-center gap-2"
            >
              <AppIcon name="arrow-left-right" size={14} aria-hidden="true" />
              {reassigning ? 'Reasignando...' : 'Trasladar Pedidos y Ajustar Tránsito'}
            </button>
          </>
        }
      >
        {reassignIncident && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
              <p className="font-bold text-amber-900 flex items-center gap-1.5">
                <AppIcon name="exclamation-triangle-fill" className="text-amber-600"  aria-hidden="true" />
                Vehículo varado en ruta de distribución
              </p>
              <p className="text-amber-800">
                Selecciona un camión activo disponible para trasladar los pedidos pendientes. Esto ajustará la ruta y el inventario en tránsito automáticamente.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-mm-text-muted">Ruta afectada:</span>
                <span className="font-mono font-bold text-mm-text">
                  {reassignIncident.route?.route_code || `Ruta #${reassignIncident.route_id || '-'}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-mm-text-muted">Conductor / Camión:</span>
                <span className="text-mm-text font-medium">
                  {reassignIncident.driver?.name || 'Conductor asignado'}
                </span>
              </div>
              {reassignIncident.order && (
                <div className="flex justify-between border-t border-slate-200 pt-1 mt-1">
                  <span className="text-mm-text-muted">Factura / Pedido:</span>
                  <span className="font-bold text-mm-text">
                    Pedido #{reassignIncident.order.id} (${reassignIncident.order.amount})
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-mm-text-secondary font-bold mb-1.5 block">
                Seleccionar Camión / Ruta de Destino Activa
              </label>
              <select
                value={targetRouteId}
                onChange={(e) => setTargetRouteId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-mm-border text-xs bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              >
                <option value="">Seleccione camión de apoyo...</option>
                {routes
                  .filter((r) => r.id !== reassignIncident.route_id)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.route_code} — {r.destination} ({r.driver?.name || 'Sin conductor'})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
