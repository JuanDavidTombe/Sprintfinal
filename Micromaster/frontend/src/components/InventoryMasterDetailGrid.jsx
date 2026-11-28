import React, { useState, useMemo } from 'react';
import AppIcon from './AppIcon';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

export default function InventoryMasterDetailGrid({
  items = [],
  loading = false,
  onPrintLabel,
  onQuarantineToggle,
  canWrite = false,
  defaultExpandAll = false,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedIds, setExpandedIds] = useState(() => {
    if (defaultExpandAll && items.length > 0) {
      return new Set(items.map((i) => i.id));
    }
    return new Set();
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (expandedIds.size === filteredItems.length && filteredItems.length > 0) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchUnit = item.unit?.toLowerCase().includes(q);
        const matchStatus = item.global_status_label?.toLowerCase().includes(q);
        const matchBatch = item.batches?.some(
          (b) =>
            b.batch_code?.toLowerCase().includes(q) ||
            b.storage_zone?.toLowerCase().includes(q) ||
            b.alert_label?.toLowerCase().includes(q)
        );
        if (!matchName && !matchUnit && !matchStatus && !matchBatch) {
          return false;
        }
      }

      if (statusFilter === 'alerts') {
        const hasAlert = item.global_status === 'critical' || item.global_status === 'warning' || item.global_status === 'rupture' || item.global_status === 'low';
        if (!hasAlert) return false;
      } else if (statusFilter === 'optimal') {
        if (item.global_status !== 'ok') return false;
      }

      return true;
    });
  }, [items, search, statusFilter]);

  const totalAvailableValue = useMemo(() => {
    return filteredItems.reduce((acc, it) => acc + (Number(it.value_available ?? it.total_value) || 0), 0);
  }, [filteredItems]);

  const totalQuarantinedValue = useMemo(() => {
    return filteredItems.reduce((acc, it) => acc + (Number(it.value_quarantined) || 0), 0);
  }, [filteredItems]);

  const allExpanded = filteredItems.length > 0 && expandedIds.size === filteredItems.length;

  return (
    <div className="bg-mm-surface rounded-xl border border-mm-border p-4 sm:p-5 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-extrabold text-mm-text flex items-center gap-2">
              <AppIcon name="table" className="text-mm-primary" aria-hidden="true" />
              Inventario Físico & Lotes FEFO (Maestro-Detalle)
            </h2>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-mm-bg text-mm-text-secondary border border-mm-border">
              Acordeón FEFO
            </span>
          </div>
          <p className="text-xs text-mm-text-muted mt-0.5">
            Información macro por insumo con desglose expansible de lotes físicos ordenados por vencimiento
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-mm-bg p-1 border border-mm-border text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-mm-primary text-white font-bold'
                  : 'text-mm-text-secondary hover:text-mm-text'
              }`}
            >
              Todos ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('alerts')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                statusFilter === 'alerts'
                  ? 'bg-amber-100 text-amber-900 font-bold'
                  : 'text-mm-text-secondary hover:text-mm-text'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Con Alertas
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('optimal')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                statusFilter === 'optimal'
                  ? 'bg-emerald-100 text-emerald-900 font-bold'
                  : 'text-mm-text-secondary hover:text-mm-text'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Óptimos
            </button>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="px-3 py-1.5 rounded-lg border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary text-xs font-semibold transition-colors flex items-center gap-1.5"
            title={allExpanded ? 'Colapsar todos los insumos' : 'Expandir todos los insumos'}
          >
            <AppIcon name={allExpanded ? 'chevron-up' : 'chevron-down'} size={13} className="text-mm-text-muted" aria-hidden="true" />
            <span>{allExpanded ? 'Colapsar Todo' : 'Expandir Todo'}</span>
          </button>

          <div className="relative">
            <AppIcon name="search" size={13} className="absolute left-3 top-2.5 text-mm-text-muted" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar insumo, lote o zona..."
              className="pl-8 pr-3 py-1.5 rounded-lg text-xs border border-mm-border bg-mm-surface w-48 sm:w-56 focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none placeholder:text-mm-text-muted"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-mm-border">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted bg-mm-bg">
              <th className="py-2.5 px-4">Insumo</th>
              <th className="py-2.5 px-3">Unidad</th>
              <th className="py-2.5 px-3">Costo Unitario</th>
              <th className="py-2.5 px-3">Stock Total</th>
              <th className="py-2.5 px-3">Valor Total</th>
              <th className="py-2.5 px-3">Estado Global</th>
              <th className="py-2.5 px-4 text-right">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mm-border/80">
            {loading && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-mm-text-muted">
                  <div className="inline-flex items-center gap-2 text-xs font-medium">
                    <span className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                    Cargando inventario maestro y lotes FEFO...
                  </div>
                </td>
              </tr>
            )}

            {!loading && filteredItems.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-mm-text-muted text-xs">
                  <AppIcon name="inbox" className="text-2xl block mb-2 text-slate-300"  aria-hidden="true" />
                  No se encontraron insumos que coincidan con los filtros aplicados.
                </td>
              </tr>
            )}

            {!loading &&
              filteredItems.map((item) => {
                const isExpanded = expandedIds.has(item.id);
                const batchesCount = item.batches ? item.batches.length : 0;

                return (
                  <React.Fragment key={item.id}>
                    <tr
                      onClick={() => toggleExpand(item.id)}
                      className={`cursor-pointer transition-colors select-none ${
                        isExpanded
                          ? 'bg-mm-surface-hover/90 font-medium'
                          : 'hover:bg-mm-bg/80 bg-mm-surface'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold text-mm-text">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-mm-text">{item.name}</span>
                          <span className="text-[10px] num-clean font-medium text-mm-text-secondary bg-mm-bg px-2 py-0.5 rounded-full border border-mm-border">
                            {batchesCount} {batchesCount === 1 ? 'lote' : 'lotes'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs uppercase font-semibold text-mm-text-muted num-clean">
                        {item.unit}
                      </td>

                      <td className="py-3.5 px-3 num-clean font-medium text-sm text-mm-text-secondary">
                        {formatUnitCOP(item.cost_per_unit, item.unit)}
                      </td>

                      <td className="py-3.5 px-3 num-clean font-bold text-sm text-mm-text">
                        {Number(item.stock_total).toLocaleString('es-CO')}{' '}
                        <span className="text-xs font-normal text-mm-text-muted">{item.unit}</span>
                      </td>

                      <td className="py-3 px-3 num-clean font-bold text-sm text-mm-text">
                        <span className="bg-mm-primary-soft text-mm-primary-hover px-2.5 py-0.5 rounded-md border border-mm-primary-border inline-block">
                          {formatCOP(item.total_value)}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        {item.global_status_badge === 'red' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                            {item.global_status_label}
                          </span>
                        ) : item.global_status_badge === 'amber' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            {item.global_status_label}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {item.global_status_label}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(item.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            isExpanded
                              ? 'bg-mm-primary text-white'
                              : 'bg-mm-bg hover:bg-mm-surface-hover text-mm-text-secondary border border-mm-border'
                          }`}
                          title={isExpanded ? 'Ocultar desglose de lotes' : 'Ver desglose de lotes físicos FEFO'}
                        >
                          <AppIcon name="info-circle-fill" size={12} />
                          <span>Más Info</span>
                          <AppIcon
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={12}
                            className="transition-transform"
                          />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-mm-bg border-y border-mm-border">
                        <td colSpan={7} className="p-3 sm:p-5">
                          <div className="bg-mm-surface rounded-2xl border border-mm-border p-4 shadow-inner">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-mm-border">
                              <div className="flex items-center gap-2">
                                <AppIcon name="layers-half" className="text-mm-text-secondary text-sm"  aria-hidden="true" />
                                <span className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary">
                                  Lotes Físicos de {item.name}
                                </span>
                                <span className="text-[11px] text-mm-text-muted">
                                  ({batchesCount} {batchesCount === 1 ? 'lote registrado' : 'lotes registrados'})
                                </span>
                              </div>
                              <span className="text-[11px] font-medium text-mm-text-secondary bg-mm-bg px-2.5 py-0.5 rounded-md border border-mm-border">
                                Orden FEFO estricto: Primero en vencer arriba
                              </span>
                            </div>

                            {batchesCount > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">
                                      <th className="py-2 px-3">ID Lote</th>
                                      <th className="py-2 px-3">Zona de Bodega</th>
                                      <th className="py-2 px-3">Stock del Lote</th>
                                      <th className="py-2 px-3">Valor</th>
                                      <th className="py-2 px-3">Fecha de Vencimiento</th>
                                      <th className="py-2 px-3">Estado del Lote</th>
                                      <th className="py-2 px-3 text-right">Acción</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-mm-border/70">
                                    {item.batches.map((batch) => (
                                      <tr key={batch.id} className="hover:bg-mm-bg/70 transition-colors">
                                        <td className="py-2.5 px-3 font-mono font-semibold text-mm-text">
                                          {batch.batch_code}
                                        </td>

                                        <td className="py-2.5 px-3">
                                          <span className="text-[11px] font-medium text-mm-text-secondary bg-mm-bg px-2 py-0.5 rounded border border-mm-border">
                                            {batch.storage_zone}
                                          </span>
                                        </td>

                                        <td className="py-2.5 px-3 num-clean font-bold text-mm-text">
                                          {Number(batch.quantity).toLocaleString('es-CO')}{' '}
                                          <span className="font-normal text-mm-text-muted">{batch.unit}</span>
                                        </td>

                                        <td className="py-2.5 px-3 num-clean text-mm-text font-semibold">
                                          {formatCOP(batch.value)}
                                        </td>

                                        <td className="py-2.5 px-3 num-clean font-medium text-mm-text-secondary">
                                          {batch.expiration_date_human}
                                        </td>

                                        <td className="py-2.5 px-3">
                                          {batch.has_alert ? (
                                            batch.alert_color === 'red' ? (
                                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200 shadow-xs whitespace-nowrap">
                                                <AppIcon name="shield-slash-fill" className="text-[9px]"  aria-hidden="true" />
                                                {batch.alert_label}
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shadow-xs whitespace-nowrap">
                                                <AppIcon name="hourglass-split" className="text-[9px]"  aria-hidden="true" />
                                                {batch.alert_label}
                                              </span>
                                            )
                                          ) : (
                                            <span className="text-[11px] text-mm-text-muted font-medium">
                                              Óptimo
                                            </span>
                                          )}
                                        </td>

                                        <td className="py-2.5 px-3 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            {onPrintLabel && (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  onPrintLabel(batch);
                                                }}
                                                className="p-1 rounded-lg text-mm-text-muted hover:text-mm-text hover:bg-slate-100 transition-colors"
                                                title="Imprimir etiqueta QR"
                                              >
                                                <AppIcon name="qr-code" className="text-xs"  aria-hidden="true" />
                                              </button>
                                            )}
                                            {canWrite && onQuarantineToggle && (
                                              batch.days_to_expire < 0 ? (
                                                <span
                                                  title="Lote vencido bloqueado por sistema sanitario"
                                                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200 flex items-center gap-0.5"
                                                >
                                                  <AppIcon name="lock-fill" className="text-[9px]"  />
                                                  Bloqueado
                                                </span>
                                              ) : (
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    onQuarantineToggle(batch);
                                                  }}
                                                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                                                    batch.is_quarantined
                                                      ? 'bg-mm-primary text-white hover:bg-mm-primary-hover'
                                                      : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                                  }`}
                                                  title={batch.is_quarantined ? 'Liberar lote de cuarentena' : 'Poner lote en cuarentena por merma'}
                                                >
                                                  {batch.is_quarantined ? 'Liberar' : 'Aislar'}
                                                </button>
                                              )
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="py-6 text-center text-xs text-mm-text-muted bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                <AppIcon name="inbox" className="text-slate-300 text-lg block mb-1"  aria-hidden="true" />
                                Sin lotes físicos activos registrados para este insumo.
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-mm-text-muted pt-2 border-t border-mm-border">
        <div>
          Mostrando <strong>{filteredItems.length}</strong> de <strong>{items.length}</strong> insumos en inventario
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-mm-text-secondary">
            Capital Activo Apto:{' '}
            <strong className="num-clean font-bold text-mm-text">{formatCOP(totalAvailableValue, true)}</strong>
          </span>
          {totalQuarantinedValue > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
              Capital Bloqueado / Cuarentena:{' '}
              <span className="num-clean font-bold">{formatCOP(totalQuarantinedValue, true)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
