import React, { useState, useEffect, useCallback } from 'react';
import AppIcon from '../components/AppIcon';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { traceability, stock } from '../services/api';
import { formatHumanDate } from '../utils/dateFormatter';
import { hasAbility } from '../constants/roles';

const ALLOWED_RECALL_ROLES = ['ADMINISTRADOR'];
const ALLOWED_VIEW_ROLES = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'SUPERVISOR_PRODUCCION', 'CONTADOR'];

export default function Traceability({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canView = ALLOWED_VIEW_ROLES.includes(role);
  const canRecall = ALLOWED_RECALL_ROLES.includes(role) && hasAbility(user, 'quality.recall');

  const [queryCode, setQueryCode] = useState('');
  const [recentBatches, setRecentBatches] = useState([]);
  const [traceData, setTraceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showRecallModal, setShowRecallModal] = useState(false);
  const [recallReason, setRecallReason] = useState('');
  const [recalling, setRecalling] = useState(false);
  const [recallResult, setRecallResult] = useState(null);

  useEffect(() => {
    if (!canView) return;
    stock
      .getBatches()
      .then((res) => setRecentBatches((res.data.batches || []).slice(0, 12)))
      .catch(() => {});
  }, [canView]);

  const performTrace = useCallback(async (codeToSearch) => {
    const clean = String(codeToSearch || '').trim();
    if (!clean) return;
    setQueryCode(clean);
    setLoading(true);
    setError('');
    setRecallResult(null);
    try {
      const res = await traceability.getByBatch(clean);
      setTraceData(res.data);
    } catch (e) {
      setTraceData(null);
      setError(e.response?.data?.message || `No se encontró trazabilidad para «${clean}».`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    performTrace(queryCode);
  };

  const handleExecuteRecall = async () => {
    if (!traceData?.batch?.id) return;
    setRecalling(true);
    setError('');
    try {
      const res = await traceability.recall(traceData.batch.id, { reason: recallReason.trim() });
      setRecallResult(res.data);
      setShowRecallModal(false);
      setRecallReason('');
      // Refrescar el árbol manteniendo el resultado de recall visible
      const refreshed = await traceability.getByBatch(traceData.batch.batch_code);
      setTraceData(refreshed.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Error al ejecutar el retiro sanitario.');
    } finally {
      setRecalling(false);
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AppIcon name="lock-fill" size={40} className="text-mm-text-muted mb-3" />
          <h2 className="text-lg font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-1">Tu rol no tiene acceso al módulo de Trazabilidad & Recall.</p>
        </div>
      </div>
    );
  }

  const batch = traceData?.batch;
  const backward = traceData?.backward;
  const internal = traceData?.internal;
  const forward = traceData?.forward;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">Trazabilidad INVIMA & Retiro Sanitario (Recall)</h1>
          <p className="text-xs text-mm-text-muted mt-0.5">
            Genealogía completa bidireccional: Origen MP/Proveedor → Transformación OP/PT → Clientes B2B despachados.
          </p>
        </div>
        <TechBadge label="TRAZABILIDAD 360° & RECALL" color="plum" />
      </div>

      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 space-y-3">
        <form onSubmit={handleSubmitSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <AppIcon name="qr-code-scan" size={16} className="absolute left-3.5 top-3 text-mm-text-muted" />
            <input
              type="text"
              value={queryCode}
              onChange={(e) => setQueryCode(e.target.value)}
              placeholder="Escanea código QR (QR-...) o digita código de lote (BCH-..., PT-...)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-mm-border text-sm font-mono focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryCode.trim()}
            className="px-5 py-2.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 cursor-pointer btn-press shrink-0"
          >
            {loading ? 'Rastreando...' : 'Rastrear Lote'}
          </button>
        </form>

        {recentBatches.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted mr-1">
              Lotes recientes:
            </span>
            {recentBatches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => performTrace(b.batch_code)}
                className="px-2.5 py-1 rounded-md bg-mm-bg hover:bg-mm-primary-soft hover:border-mm-primary-border hover:text-mm-primary border border-mm-border text-[11px] font-mono font-semibold text-mm-text-secondary transition-colors"
              >
                {b.batch_code}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 flex items-center gap-2">
          <AppIcon name="exclamation-octagon-fill" size={16} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {recallResult && (
        <div className="rounded-xl bg-rose-600 text-white p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <AppIcon name="shield-exclamation" size={20} />
                <span>Retiro Sanitario (Recall) Ejecutado</span>
              </h2>
              <p className="text-xs text-rose-100 mt-1">{recallResult.message}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-white/10 rounded-lg p-3 space-y-1">
              <p className="font-bold uppercase text-[10px] text-rose-100">
                Lotes Bloqueados en Cuarentena ({recallResult.quarantined_batches?.length || 0})
              </p>
              {(recallResult.quarantined_batches || []).map((qb) => (
                <p key={qb.id} className="num-clean font-medium">
                  • <span className="font-mono font-semibold">{qb.batch_code}</span> — {qb.ingredient_name} ({qb.quantity_blocked} {qb.unit})
                </p>
              ))}
            </div>

            <div className="bg-white/10 rounded-lg p-3 space-y-1">
              <p className="font-bold uppercase text-[10px] text-rose-100">
                Clientes B2B a Contactar ({recallResult.affected_clients?.length || 0})
              </p>
              {(recallResult.affected_clients || []).length === 0 ? (
                <p className="text-rose-100 italic">No hay despachos externos registrados para estos lotes.</p>
              ) : (
                recallResult.affected_clients.map((cl, i) => (
                  <p key={i}>
                    • <strong>{cl.business_name}</strong> ({cl.phone_whatsapp || cl.email || 'Sin contacto'}) —{' '}
                    {cl.total_quantity_received} despachado
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {batch && (
        <div className="space-y-4">
          <div className="bg-mm-dark-surface text-white rounded-xl border border-mm-sidebar-mid p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-black text-lg text-mm-primary-border">{batch.batch_code}</span>
                {batch.qr_code_hash && (
                  <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[11px] text-white/80">
                    {batch.qr_code_hash}
                  </span>
                )}
                {batch.is_quarantined ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold">
                    EN CUARENTENA
                  </span>
                ) : (
                  <StatusBadge status={batch.status} />
                )}
              </div>
              <p className="text-sm font-bold text-white">
                {batch.ingredient_name} ({batch.sku || 'Sin SKU'}) — Stock actual:{' '}
                <span className="num-clean font-bold text-mm-primary-border">
                  {batch.quantity} {batch.unit}
                </span>{' '}
                · Zona {batch.storage_zone || 'N/A'} · Vence {formatHumanDate(batch.expiration_date)}
              </p>
              {batch.quarantine_reason && (
                <p className="text-xs text-rose-200 font-semibold">Motivo bloqueo: {batch.quarantine_reason}</p>
              )}
            </div>

            {canRecall && (
              <button
                type="button"
                onClick={() => setShowRecallModal(true)}
                className="shrink-0 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 cursor-pointer btn-press"
              >
                <AppIcon name="shield-exclamation" size={16} />
                <span>Ejecutar Retiro Sanitario (Recall)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Origen */}
            <div className="bg-mm-surface rounded-xl border border-mm-border p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-mm-border pb-2.5">
                <span className="w-7 h-7 rounded-md bg-mm-dark-surface text-white num-clean font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-mm-text">Origen (Hacia Atrás)</h2>
                  <p className="text-[11px] text-mm-text-muted">Proveedor, OC, factura y lotes MP</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-mm-bg border border-mm-border space-y-1">
                  <p className="text-[10px] font-bold uppercase text-mm-text-muted">Proveedor / Procedencia</p>
                  <p className="font-bold text-mm-text">{backward?.supplier_name || '—'}</p>
                  {backward?.supplier?.tax_id && (
                    <p className="num-clean font-medium text-[11px] text-mm-text-secondary">NIT: {backward.supplier.tax_id}</p>
                  )}
                  {backward?.supplier?.sanitary_registry && (
                    <p className="text-[11px] text-mm-text-secondary">Reg. Sanitario: {backward.supplier.sanitary_registry}</p>
                  )}
                  {backward?.supplier_batch_code && (
                    <p className="font-mono text-[11px] text-mm-text-secondary">Lote Proveedor: {backward.supplier_batch_code}</p>
                  )}
                </div>

                {(backward?.purchase_order_code || backward?.purchase_order) && (
                  <div className="p-3 rounded-lg bg-mm-bg border border-mm-border space-y-1">
                    <p className="text-[10px] font-bold uppercase text-mm-text-muted">Orden de Compra & Factura</p>
                    <p className="font-mono font-bold text-mm-text">
                      OC: {backward.purchase_order?.code || backward.purchase_order_code}
                    </p>
                    {backward.purchase_order?.invoice_number && (
                      <p className="font-mono text-[11px] text-mm-text-secondary">
                        Factura: {backward.purchase_order.invoice_number}
                      </p>
                    )}
                  </div>
                )}

                {backward?.origin_production_order && (
                  <div className="p-3 rounded-lg bg-mm-primary-soft border border-mm-primary-border space-y-2">
                    <p className="text-[10px] font-bold uppercase text-mm-primary">
                      Lote Producido en OP {backward.origin_production_order.order_code}
                    </p>
                    <p className="font-bold text-mm-text">{backward.origin_production_order.recipe_name}</p>
                    <p className="text-[11px] text-mm-text-secondary">
                      Supervisor: {backward.origin_production_order.supervisor_name || 'Planta'}
                    </p>
                    <div className="space-y-1 pt-1">
                      <p className="text-[10px] font-bold uppercase text-mm-text-muted">
                        Lotes MP Consumidos ({backward.raw_materials_consumed?.length || 0})
                      </p>
                      {(backward.raw_materials_consumed || []).map((rm) => (
                        <button
                          key={`${rm.raw_batch_id}-${rm.ingredient_id}`}
                          type="button"
                          onClick={() => rm.batch_code && performTrace(rm.batch_code)}
                          className="w-full text-left p-2 rounded-lg bg-mm-surface border border-mm-border hover:border-mm-primary transition-colors"
                        >
                          <div className="flex justify-between font-bold text-mm-text">
                            <span className="font-mono">{rm.batch_code}</span>
                            <span className="num-clean">{rm.quantity_used} {rm.unit}</span>
                          </div>
                          <p className="text-[11px] text-mm-text-secondary">
                            {rm.ingredient_name} · {rm.supplier_name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Transformación */}
            <div className="bg-mm-surface rounded-xl border border-mm-border p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-mm-border pb-2.5">
                <span className="w-7 h-7 rounded-md bg-mm-primary text-white num-clean font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-mm-text">Transformación (Interna)</h2>
                  <p className="text-[11px] text-mm-text-muted">OPs asociadas, lotes PT y stock en bodega</p>
                </div>
              </div>

              {(internal?.production_orders || []).length === 0 && (internal?.derived_batches || []).length === 0 ? (
                <div className="p-4 rounded-lg bg-mm-bg border border-dashed border-mm-border text-xs text-mm-text-muted text-center">
                  Este lote no ha generado órdenes de producción ni sub-lotes PT derivados.
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {internal.production_orders.map((po) => (
                    <div key={po.id} className="p-3 rounded-lg bg-mm-bg border border-mm-border space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-mm-text">{po.order_code}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-[10px] font-bold text-mm-text-secondary uppercase">
                          {po.status}
                        </span>
                      </div>
                      <p className="font-semibold text-mm-text">{po.recipe_name}</p>
                      <p className="text-[11px] text-mm-text-secondary num-clean font-medium">
                        Consumo de MP: {po.quantity_used} {batch.unit} · Obtenido PT: {po.actual_quantity} {po.target_unit}
                      </p>
                      {po.output_batch && (
                        <button
                          type="button"
                          onClick={() => performTrace(po.output_batch.batch_code)}
                          className="w-full text-left p-2 rounded-lg bg-mm-surface border border-mm-border hover:border-mm-primary mt-1 transition-colors"
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className="font-mono text-mm-text">PT: {po.output_batch.batch_code}</span>
                            <span className={`num-clean ${po.output_batch.is_quarantined ? 'text-rose-600' : 'text-emerald-700'}`}>
                              Stock: {po.output_batch.quantity} {po.output_batch.unit}
                            </span>
                          </div>
                          <p className="text-[10px] text-mm-text-muted">
                            Zona: {po.output_batch.storage_zone}{' '}
                            {po.output_batch.is_quarantined ? '· BLOQUEADO CUARENTENA' : ''}
                          </p>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Destino */}
            <div className="bg-mm-surface rounded-xl border border-mm-border p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-mm-border pb-2.5">
                <span className="w-7 h-7 rounded-md bg-mm-dark-surface text-white num-clean font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-mm-text">Destino (Hacia Adelante)</h2>
                  <p className="text-[11px] text-mm-text-muted">Pedidos y Clientes B2B afectados</p>
                </div>
              </div>

              {(forward?.affected_clients || []).length === 0 ? (
                <div className="p-4 rounded-lg bg-mm-bg border border-dashed border-mm-border text-xs text-mm-text-muted text-center">
                  Aún no existen despachos comerciales hacia clientes desde este lote ni sus derivados PT.
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {forward.affected_clients.map((cl, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-mm-text truncate">{cl.business_name}</p>
                          <p className="text-[11px] text-mm-text-secondary">
                            Zona {cl.delivery_zone || 'Centro'} · NIT: {cl.tax_id || 'N/A'}
                          </p>
                        </div>
                        <span className="num-clean font-bold text-mm-text bg-mm-surface px-2 py-0.5 rounded border border-amber-200 shrink-0">
                          {cl.total_quantity_received} desp.
                        </span>
                      </div>
                      <p className="text-[11px] num-clean text-mm-text-secondary truncate">
                        WhatsApp: {cl.phone_whatsapp || '—'} · {cl.email || '—'}
                      </p>
                      <div className="space-y-1 pt-1">
                        {cl.orders.map((ord) => (
                          <div key={ord.order_id} className="bg-mm-surface rounded-md p-1.5 border border-mm-border text-[11px]">
                            <span className="font-mono font-bold">{ord.order_code}</span> ({ord.status}) —{' '}
                            {ord.quantity_dispatched} despachado
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={showRecallModal}
        onClose={() => setShowRecallModal(false)}
        title={`Ejecutar Retiro Sanitario (Recall): ${batch?.batch_code || ''}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowRecallModal(false)}
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={recalling || recallReason.trim().length < 5}
              onClick={handleExecuteRecall}
              className="px-4 py-2 rounded-lg text-sm font-extrabold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50"
            >
              {recalling ? 'Bloqueando Cadena...' : 'Confirmar Recall Sanitario'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            Esta acción bloqueará inmediatamente en <strong>cuarentena</strong> el lote{' '}
            <strong className="font-mono">{batch?.batch_code}</strong> y en cascada todos los lotes de Producto
            Terminado derivados con stock en bodega, emitirá una alerta de emergencia en Inicio y listará
            todos los clientes B2B a notificar.
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-secondary block mb-1">
              Motivo Técnico / Sanitario (mínimo 5 caracteres) *
            </label>
            <textarea
              rows={3}
              value={recallReason}
              onChange={(e) => setRecallReason(e.target.value)}
              placeholder="Ej: Desviación microbiológica detectada en análisis de laboratorio / ruptura de cadena de frío..."
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:ring-2 focus:ring-rose-200 focus:border-rose-500 outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
