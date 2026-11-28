import React, { useState, useEffect } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation, Link } from 'react-router-dom';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import DynamicTable from '../components/DynamicTable';
import ErrorBoundary from '../components/ErrorBoundary';
import { hasModuleAccess, can } from '../constants/roles';
import { reports } from '../services/api';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

const VIEW_META = {
  resumen: {
    title: 'Inicio · Resumen Financiero Real',
    desc: 'Panel de control contable: cartera, inventario, COGS y mermas valorizadas',
    badge: 'BALANCE FINANCIERO',
    color: 'plum',
  },
  inventario: {
    title: 'Valoración de Inventario (Cierre Contable)',
    desc: 'Costeo general de insumos en bodega y congelación de saldos fiscales',
    badge: 'CIERRE FISCAL',
    color: 'plum',
  },
  pedidos: {
    title: 'Conciliación Bancaria y de Caja',
    desc: 'Cruce con extractos bancarios (Bancolombia, Davivienda) y comisiones de pasarela',
    badge: 'EXTRACTOS BANCARIOS',
    color: 'plum',
  },
  exportar: {
    title: 'Descarga de Informes (Excel Contable)',
    desc: 'Libro Mayor de Inventarios (Kardex), Ventas/Recaudos y Mermas DIAN filtrados',
    badge: 'REPORTES AUDITADOS',
    color: 'terracotta',
  },
  ventas: {
    title: 'Reportes de Ventas y Recaudos B2B',
    desc: 'Facturación bruta, cobranza efectiva y cartera comercial',
    badge: 'VENTAS B2B',
    color: 'plum',
  },
};

export default function Reports({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const rawView = location.pathname === '/reports' ? 'resumen' : location.pathname.split('/')[2] || 'resumen';
  const view = VIEW_META[rawView] ? rawView : 'resumen';

  const canAccess = hasModuleAccess(role, 'reports_simulations');
  const canDownload = can(role, 'download');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [financialKpis, setFinancialKpis] = useState(null);

  const [valuationData, setValuationData] = useState({ summary: {}, items: [], snapshots: [] });
  const [freezeModalOpen, setFreezeModalOpen] = useState(false);
  const [freezePeriod, setFreezePeriod] = useState(new Date().toISOString().slice(0, 7));
  const [freezeNotes, setFreezeNotes] = useState('Cierre contable mensual y congelación de saldos para balance.');
  const [freezing, setFreezing] = useState(false);

  const [bankData, setBankData] = useState({ summary: {}, orders: [] });
  const [reconcilingId, setReconcilingId] = useState(null);
  const [reconcileEdits, setReconcileEdits] = useState({});

  const [exportFilterMode, setExportFilterMode] = useState('month');
  const [exportPeriod, setExportPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [exportFrom, setExportFrom] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [exportTo, setExportTo] = useState(new Date().toISOString().slice(0, 10));
  const [downloadingType, setDownloadingType] = useState('');

  // Comunicacion de peticiones y Llenado de CRUDs: segun la pestana activa, pide al backend el JSON de indicadores financieros, valoracion de inventario o conciliacion bancaria
  const loadData = async () => {
    if (!canAccess) return;
    setLoading(true);
    setError('');

    try {
      if (view === 'resumen') {
        const res = await reports.getFinancialKpis();
        setFinancialKpis(res.data.kpis);
      } else if (view === 'inventario') {
        const res = await reports.getInventoryValuation();
        setValuationData(res.data);
      } else if (view === 'pedidos') {
        const res = await reports.getBankReconciliation();
        setBankData(res.data);
        const initialEdits = {};
        (res.data.orders || []).forEach((o) => {
          initialEdits[o.id] = {
            bank_name: o.bank_name || 'Bancolombia',
            bank_reference: o.bank_reference || '',
            bank_fee: o.bank_fee || 0,
            is_bank_reconciled: Boolean(o.is_bank_reconciled),
          };
        });
        setReconcileEdits(initialEdits);
      } else if (view === 'ventas') {
        const res = await reports.orders();
        setBankData((prev) => ({ ...prev, legacyOrders: res.data.orders }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor contable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [view, canAccess]);

  const handleFreezeInventory = async (e) => {
    e.preventDefault();
    setFreezing(true);
    setError('');
    setSuccessMessage('');

    try {
      const res = await reports.closeInventorySnapshot({
        period: freezePeriod,
        notes: freezeNotes,
      });
      setSuccessMessage(res.data.message || 'Inventario cerrado y congelado.');
      setFreezeModalOpen(false);
      const refreshed = await reports.getInventoryValuation();
      setValuationData(refreshed.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al congelar el inventario contable.');
    } finally {
      setFreezing(false);
    }
  };

  const handleSaveReconciliation = async (orderId, newCheckedState = null) => {
    setError('');
    setSuccessMessage('');

    const currentEdit = reconcileEdits[orderId] || {};
    const targetReconciled = newCheckedState !== null ? Boolean(newCheckedState) : !currentEdit.is_bank_reconciled;

    if (targetReconciled && !String(currentEdit.bank_reference || '').trim()) {
      setError(`Ingresa el número de referencia o comprobante bancario del pedido #PED-${orderId} antes de asentar la conciliación.`);
      return;
    }

    setReconcilingId(orderId);
    const payload = {
      ...currentEdit,
      is_bank_reconciled: targetReconciled,
    };

    try {
      const res = await reports.reconcileOrder(orderId, payload);
      setSuccessMessage(res.data.message || 'Conciliación registrada.');
      setBankData((prev) => {
        const updatedOrders = prev.orders.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              is_bank_reconciled: payload.is_bank_reconciled,
              bank_name: payload.bank_name,
              bank_reference: payload.bank_reference,
              bank_fee: Number(payload.bank_fee),
              net_amount: Math.max(0, o.amount - Number(payload.bank_fee)),
              reconciled_at: payload.is_bank_reconciled ? new Date().toISOString() : null,
              reconciled_by_name: payload.is_bank_reconciled ? (user?.name || 'Contador') : null,
            };
          }
          return o;
        });

        const reconciled = updatedOrders.filter((o) => o.is_bank_reconciled);
        const pending = updatedOrders.filter((o) => !o.is_bank_reconciled);

        return {
          ...prev,
          orders: updatedOrders,
          summary: {
            ...prev.summary,
            reconciled_count: reconciled.length,
            pending_count: pending.length,
            reconciled_amount: reconciled.reduce((acc, o) => acc + o.amount, 0),
            pending_amount: pending.reduce((acc, o) => acc + o.amount, 0),
            total_bank_fees: updatedOrders.reduce((acc, o) => acc + (o.bank_fee || 0), 0),
            total_net_received: reconciled.reduce((acc, o) => acc + o.net_amount, 0),
          },
        };
      });

      setReconcileEdits((prev) => ({
        ...prev,
        [orderId]: {
          ...prev[orderId],
          is_bank_reconciled: payload.is_bank_reconciled,
        },
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar la conciliación bancaria.');
    } finally {
      setReconcilingId(null);
    }
  };

  const handleFilteredDownload = async (reportType, customFilename) => {
    if (!canDownload) return;
    setDownloadingType(reportType);
    setError('');

    try {
      const params = { report_type: reportType };
      if (exportFilterMode === 'month') {
        params.period = exportPeriod;
      } else {
        params.from = exportFrom;
        params.to = exportTo;
      }

      const res = await reports.exportFiltered(params);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = customFilename || `micromaster_${reportType}_${exportFilterMode === 'month' ? exportPeriod : exportFrom + '_' + exportTo}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('No fue posible generar el informe en Excel/CSV. Verifica las fechas.');
    } finally {
      setDownloadingType('');
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center p-8 bg-mm-surface rounded-xl border border-mm-border">
          <div className="text-4xl text-rose-600 mb-4 flex justify-center"><AppIcon name="shield-lock" size={40} aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-mm-text">Acceso Exclusivo para Contabilidad</h2>
          <p className="text-sm text-mm-text-muted mt-2">Este módulo requiere credenciales del departamento contable o administración.</p>
        </div>
      </div>
    );
  }

  const meta = VIEW_META[view];

  return (
    <ErrorBoundary onReload={loadData}>
      <div className="space-y-4 animate-fade-in pb-12">
        <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-mm-primary">
                Departamento Contable · {user?.name || 'Contabilidad'}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-mm-text mt-0.5">{meta.title}</h1>
            <p className="text-xs text-mm-text-muted">{meta.desc}</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={loadData}
              disabled={loading}
              className="px-3 py-2 rounded-lg border border-mm-border bg-mm-bg hover:bg-slate-100 text-mm-text-secondary text-xs font-bold transition-colors flex items-center gap-1.5"
              title="Refrescar datos contables"
            >
              <AppIcon name="arrow-clockwise" size={14} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refrescar</span>
            </button>
            <TechBadge label={meta.badge} color={meta.color} />
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <AppIcon name="exclamation-triangle-fill" className="text-rose-600 shrink-0" size={16} aria-hidden="true" />
              <span className="font-medium">{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-rose-600 hover:text-rose-800 text-xs font-bold shrink-0">Cerrar</button>
          </div>
        )}

        {successMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between gap-2 animate-fade-in">
            <div className="flex items-center gap-2.5 min-w-0">
              <AppIcon name="check-circle-fill" className="text-emerald-600 shrink-0" size={16} aria-hidden="true" />
              <span className="font-semibold">{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold shrink-0">Cerrar</button>
          </div>
        )}

        {view === 'resumen' && (
          <div className="space-y-4">
            <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-mm-border">
              <div className="p-4 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Cartera Comercial</span>
                    <span className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
                      <AppIcon name="wallet2" size={14} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-mm-text num-clean tracking-tight break-words">
                    {formatCOP(financialKpis?.receivables?.total_amount || 0)}
                  </h3>
                  <p className="text-[11px] font-semibold text-sky-700 num-clean mt-1">
                    {financialKpis?.receivables?.invoices_count || 0} facturas (30 días)
                  </p>
                </div>
                <p className="text-[10px] text-mm-text-muted mt-3 border-t border-mm-border pt-2 truncate">
                  Pendiente de cobro B2B
                </p>
              </div>

              <div className="p-4 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Inventario</span>
                    <span className="w-7 h-7 rounded-lg bg-mm-primary-soft border border-mm-primary-border text-mm-primary flex items-center justify-center shrink-0">
                      <AppIcon name="boxes" size={14} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-mm-text num-clean tracking-tight break-words">
                    {formatCOP(financialKpis?.inventory_valuation?.total_amount || 0)}
                  </h3>
                  <p className="text-[11px] font-semibold text-mm-primary mt-1">
                    Materias Primas + PT
                  </p>
                </div>
                <p className="text-[10px] text-mm-text-muted mt-3 border-t border-mm-border pt-2 truncate">
                  Activo valorizado en bodega
                </p>
              </div>

              <div className="p-4 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Rentabilidad</span>
                    <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <AppIcon name="graph-up-arrow" size={14} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <h3 className="text-lg sm:text-xl font-bold text-emerald-700 num-clean tracking-tight">
                      {financialKpis?.profitability?.margin_percentage || 0}%
                    </h3>
                    <span className="text-xs text-mm-text-muted font-medium">Margen</span>
                  </div>
                  <p className="text-[11px] font-medium text-mm-text-secondary mt-1 break-words">
                    Ventas: <span className="num-clean font-semibold text-mm-text">{formatCOP(financialKpis?.profitability?.gross_sales || 0)}</span>
                  </p>
                </div>
                <p className="text-[10px] num-clean font-medium text-mm-text-muted mt-3 border-t border-mm-border pt-2 truncate">
                  COGS: {formatCOP(financialKpis?.profitability?.cogs || 0)}
                </p>
              </div>

              <div className="p-4 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">Mermas Mes</span>
                    <span className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                      <AppIcon name="trash3" size={14} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-rose-700 num-clean tracking-tight break-words">
                    {formatCOP(financialKpis?.wastes_valuation?.total_amount || 0)}
                  </h3>
                  <p className="text-[11px] num-clean font-semibold text-rose-700 mt-1">
                    {financialKpis?.wastes_valuation?.total_quantity || 0} kg/unid baja
                  </p>
                </div>
                <p className="text-[10px] text-mm-text-muted mt-3 border-t border-mm-border pt-2 truncate">
                  Deducible de renta (DIAN)
                </p>
              </div>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-text-muted mb-4">
                Operaciones Contables & Auditoría del Mes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                  to="/reports/inventario"
                  className="group p-4 rounded-xl bg-mm-bg hover:bg-mm-primary-soft border border-mm-border hover:border-mm-primary-border transition-colors block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-mm-primary text-white flex items-center justify-center font-bold shrink-0">
                      <AppIcon name="snow" size={16} aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-mm-text group-hover:text-mm-primary-hover">Cierre y Congelación</h3>
                  </div>
                  <p className="text-xs text-mm-text-muted">
                    Calcula el Costo Promedio Unitario (CPU) y congela la foto del inventario a fin de mes.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-mm-primary mt-3">
                    Ir a Valoración <AppIcon name="arrow-right" size={12} aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to="/reports/pedidos"
                  className="group p-4 rounded-xl bg-mm-bg hover:bg-sky-50/70 border border-mm-border hover:border-sky-300 transition-colors block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-mm-dark-surface text-white flex items-center justify-center font-bold shrink-0">
                      <AppIcon name="bank" size={16} aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-mm-text group-hover:text-mm-dark-surface">Conciliación Bancaria</h3>
                  </div>
                  <p className="text-xs text-mm-text-muted">
                    Cruza transferencias de Bancolombia/Davivienda con pedidos completados y registra comisiones.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 mt-3">
                    Ir a Conciliación <AppIcon name="arrow-right" size={12} aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to="/reports/exportar"
                  className="group p-4 rounded-xl bg-mm-bg hover:bg-amber-50/70 border border-mm-border hover:border-amber-300 transition-colors block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold shrink-0">
                      <AppIcon name="file-earmark-excel" size={16} aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-mm-text group-hover:text-amber-800">Descarga Filtrada (Excel)</h3>
                  </div>
                  <p className="text-xs text-mm-text-muted">
                    Descarga Libro Mayor (Kardex), Ventas y Mermas por mes contable con formato UTF-8 para Excel.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 mt-3">
                    Ir a Informes <AppIcon name="arrow-right" size={12} aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {view === 'inventario' && (
          <div className="space-y-4">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-mm-text-muted">Total Activo Bodega</span>
                <div className="flex items-baseline gap-3 mt-1 flex-wrap">
                  <h2 className="text-2xl sm:text-3xl font-bold text-mm-text num-clean">
                    {formatCOP(valuationData.summary?.total_valuation || 0)}
                  </h2>
                  <span className="text-xs text-mm-text-muted font-medium">
                    ({valuationData.items?.length || 0} insumos costeados)
                  </span>
                </div>
                <p className="text-xs text-mm-text-muted mt-1">
                  Valuación basada en Costo Promedio Unitario (CPU) según últimas recepciones de compras.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFreezeModalOpen(true)}
                className="w-full md:w-auto px-5 py-3 bg-mm-primary hover:bg-mm-primary-hover text-white rounded-lg font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors btn-press shrink-0"
              >
                <AppIcon name="snow" size={16} aria-hidden="true" />
                <span>Cerrar Mes y Congelar Inventario</span>
              </button>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
              <div className="px-5 py-3.5 border-b border-mm-border flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-mm-text-secondary">
                  Cuadrícula Financiera de Costeo de Insumos
                </h3>
                <span className="text-xs text-mm-text-muted">Valores expresados en COP</span>
              </div>

              <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="w-full text-left border-collapse min-w-[560px] sm:min-w-full">
                  <thead>
                    <tr className="bg-mm-bg border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">
                      <th className="px-5 py-3">Insumo</th>
                      <th className="px-5 py-3 text-right">Stock Físico Actual</th>
                      <th className="px-5 py-3 text-right">Costo Promedio Unitario (CPU)</th>
                      <th className="px-5 py-3 text-right">Costo Total (Valorización)</th>
                      <th className="px-5 py-3 text-right">% Participación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mm-border/80 text-sm">
                    {(valuationData.items || []).map((item) => (
                      <tr key={item.id} className="hover:bg-mm-bg transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-mm-text">{item.name}</span>
                          <span className="block text-[11px] text-mm-text-muted">Unidad: {item.unit}</span>
                        </td>
                        <td className="px-5 py-3.5 text-right num-clean font-medium text-mm-text whitespace-nowrap">
                          {Number(item.stock).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                        </td>
                        <td className="px-5 py-3.5 text-right num-clean text-mm-text-secondary whitespace-nowrap">
                          {formatCOP(item.unit_cost)}
                        </td>
                        <td className="px-5 py-3.5 text-right num-clean font-bold text-mm-text whitespace-nowrap">
                          {formatCOP(item.total_cost)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs num-clean font-semibold text-mm-text-secondary">{item.share_percentage}%</span>
                            <div className="w-16 h-1.5 bg-mm-surface-hover rounded-full overflow-hidden">
                              <div
                                className="h-full bg-mm-primary rounded-full"
                                style={{ width: `${Math.min(100, item.share_percentage * 2)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {(!valuationData.items || valuationData.items.length === 0) && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-mm-text-muted text-sm">
                          No hay insumos registrados en inventario.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-mm-bg font-bold text-mm-text border-t border-mm-border">
                      <td className="px-5 py-3.5 uppercase text-xs tracking-wider">Total General de Bodega:</td>
                      <td className="px-5 py-3.5 text-right num-clean font-semibold">
                        {Number(valuationData.summary?.total_stock || 0).toLocaleString('es-CO', { minimumFractionDigits: 2 })} unid/kg
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-mm-text-muted">—</td>
                      <td className="px-5 py-3.5 text-right num-clean font-bold text-base text-mm-primary">
                        {formatCOP(valuationData.summary?.total_valuation || 0)}
                      </td>
                      <td className="px-5 py-3.5 text-right num-clean font-bold text-xs">100.0%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <div className="flex items-center gap-2 mb-4">
                <AppIcon name="lock-fill" size={14} className="text-mm-text-muted" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-text-muted">
                  Historial de Cierres Contables Congelados (Inmutables)
                </h3>
              </div>

              {(valuationData.snapshots || []).length === 0 ? (
                <p className="text-xs text-mm-text-muted italic">
                  Aún no se han ejecutado cierres contables mensuales congelados. Pulsa [ Cerrar Mes y Congelar Inventario ] para asentar el primer cierre.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {valuationData.snapshots.map((snap) => (
                    <div key={snap.id} className="p-4 rounded-xl bg-mm-bg border border-mm-border flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="num-clean font-bold text-mm-text text-sm">Periodo {snap.period}</span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[10px] uppercase">
                            Congelado
                          </span>
                        </div>
                        <p className="text-lg font-bold text-mm-text num-clean">{formatCOP(snap.total_valuation)}</p>
                        <p className="text-xs text-mm-text-muted mt-1 num-clean font-medium">Stock total: {Number(snap.total_stock).toLocaleString()} unidades</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-mm-border text-[11px] text-mm-text-muted">
                        <span>Cerrado por: <strong className="text-mm-text-secondary">{snap.closed_by}</strong></span>
                        <span className="block mt-0.5 num-clean">{snap.created_at}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {freezeModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm animate-fade-in">
                <div className="max-w-md w-full bg-mm-surface rounded-2xl p-6 shadow-xl border border-mm-border">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-10 h-10 rounded-xl bg-mm-primary text-white flex items-center justify-center font-bold shrink-0">
                      <AppIcon name="snow" size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-bold text-mm-text">Cierre Contable Mensual</h3>
                      <p className="text-xs text-mm-text-muted">Congelación inmutable para balance fiscal</p>
                    </div>
                  </div>

                  <form onSubmit={handleFreezeInventory} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-mm-text-muted mb-1">Periodo Contable (Mes / Año)</label>
                      <input
                        type="month"
                        value={freezePeriod}
                        onChange={(e) => setFreezePeriod(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-mm-text-muted mb-1">Notas Contables / Dictamen</label>
                      <textarea
                        value={freezeNotes}
                        onChange={(e) => setFreezeNotes(e.target.value)}
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-xs focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                        placeholder="Ej: Cierre de mes verificado contra conteo físico y compras de proveedores."
                      />
                    </div>

                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      <AppIcon name="info-circle-fill" className="mr-1" aria-hidden="true" />
                      Esta acción tomará una fotografía inamovible de los saldos valorizados de bodega ({formatCOP(valuationData.summary?.total_valuation || 0)}) para la DIAN y auditorías.
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setFreezeModalOpen(false)}
                        className="px-4 py-2 rounded-lg border border-mm-border text-xs font-bold text-mm-text-secondary hover:bg-mm-bg transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={freezing}
                        className="px-5 py-2.5 bg-mm-primary hover:bg-mm-primary-hover text-white rounded-lg text-xs font-extrabold transition-colors flex items-center gap-2 btn-press"
                      >
                        {freezing ? <><AppIcon name="arrow-clockwise" className="animate-spin" /> Congelando...</> : 'Confirmar Cierre y Congelar'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'pedidos' && (
          <div className="space-y-4">
            <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-mm-border">
              <div className="p-3.5 min-w-0">
                <span className="text-[10px] font-bold uppercase text-mm-text-muted tracking-wider block truncate">A Conciliar</span>
                <p className="text-base sm:text-lg font-bold text-mm-text num-clean mt-1 break-words">
                  {formatCOP(bankData.summary?.total_amount || 0)}
                </p>
                <span className="text-[11px] text-mm-text-muted truncate block num-clean">{bankData.summary?.total_orders || 0} pedidos</span>
              </div>

              <div className="p-3.5 min-w-0 bg-emerald-50/40">
                <span className="text-[10px] font-bold uppercase text-emerald-700 tracking-wider block truncate">Confirmado</span>
                <p className="text-base sm:text-lg font-bold text-emerald-800 num-clean mt-1 break-words">
                  {formatCOP(bankData.summary?.reconciled_amount || 0)}
                </p>
                <span className="text-[11px] text-emerald-700 font-medium truncate block num-clean">{bankData.summary?.reconciled_count || 0} cruzados</span>
              </div>

              <div className="p-3.5 min-w-0 bg-amber-50/40">
                <span className="text-[10px] font-bold uppercase text-amber-700 tracking-wider block truncate">Pendiente</span>
                <p className="text-base sm:text-lg font-bold text-amber-800 num-clean mt-1 break-words">
                  {formatCOP(bankData.summary?.pending_amount || 0)}
                </p>
                <span className="text-[11px] text-amber-700 font-medium truncate block num-clean">{bankData.summary?.pending_count || 0} por verificar</span>
              </div>

              <div className="p-3.5 min-w-0">
                <span className="text-[10px] font-bold uppercase text-mm-text-muted tracking-wider block truncate">Comisiones</span>
                <p className="text-base sm:text-lg font-bold text-mm-text-secondary num-clean mt-1 break-words">
                  {formatCOP(bankData.summary?.total_bank_fees || 0)}
                </p>
                <span className="text-[11px] text-mm-text-muted truncate block">Deducidos</span>
              </div>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
              <div className="px-5 py-3.5 border-b border-mm-border flex items-center justify-between flex-wrap gap-2">
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-mm-text">
                    Cruce de Transferencias vs Extractos Bancarios
                  </h3>
                  <p className="text-xs text-mm-text-muted">
                    Marca [ Confirmado en Banco ] al cotejar con Bancolombia o Davivienda. El dinero conciliado queda inmovilizado.
                  </p>
                </div>
                <span className="text-xs num-clean font-semibold bg-mm-primary-soft text-mm-primary px-3 py-1 rounded-lg border border-mm-primary-border shrink-0">
                  {bankData.summary?.reconciled_count || 0} / {bankData.orders?.length || 0} Conciliados
                </span>
              </div>

              <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="w-full text-left border-collapse sm:min-w-full">
                  <thead>
                    <tr className="bg-mm-bg border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">
                      <th className="px-3 py-2.5">Pedido / Cliente</th>
                      <th className="px-3 py-2.5 text-right">Monto Bruto</th>
                      <th className="px-3 py-2.5">Entidad Bancaria</th>
                      <th className="px-3 py-2.5">Ref. Transferencia</th>
                      <th className="px-3 py-2.5 text-right">Descuento</th>
                      <th className="px-3 py-2.5 text-right">Neto</th>
                      <th className="px-3 py-2.5 text-center">Confirmado</th>
                      <th className="px-3 py-2.5 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mm-border/80 text-sm">
                    {(bankData.orders || []).map((o) => {
                      const edit = reconcileEdits[o.id] || {
                        bank_name: o.bank_name || 'Bancolombia',
                        bank_reference: o.bank_reference || '',
                        bank_fee: o.bank_fee || 0,
                        is_bank_reconciled: Boolean(o.is_bank_reconciled),
                      };

                      const isReconciled = edit.is_bank_reconciled;
                      const calculatedNet = Math.max(0, o.amount - Number(edit.bank_fee || 0));

                      return (
                        <tr
                          key={o.id}
                          className={`transition-colors ${
                            isReconciled ? 'bg-emerald-50/30' : 'hover:bg-mm-bg'
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-mm-text-muted">#{o.id}</span>
                              <span className="font-semibold text-mm-text">{o.client_name}</span>
                            </div>
                            <span className="block text-[11px] text-mm-text-muted mt-0.5 num-clean">
                              {o.created_at} · <span className="uppercase">{o.payment_method}</span>
                            </span>
                          </td>

                          <td className="px-4 py-3 text-right num-clean font-bold text-mm-text whitespace-nowrap">
                            {formatCOP(o.amount)}
                          </td>

                          <td className="px-4 py-3">
                            <select
                              value={edit.bank_name}
                              disabled={isReconciled && !user?.is_admin}
                              onChange={(e) =>
                                setReconcileEdits((prev) => ({
                                  ...prev,
                                  [o.id]: { ...prev[o.id], bank_name: e.target.value },
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-mm-border text-xs font-medium bg-mm-surface focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary disabled:bg-mm-surface-hover disabled:text-mm-text-secondary"
                            >
                              <option value="Bancolombia">Bancolombia</option>
                              <option value="Davivienda">Davivienda</option>
                              <option value="Nequi">Nequi</option>
                              <option value="Daviplata">Daviplata</option>
                              <option value="BBVA">BBVA</option>
                              <option value="Caja Efectivo">Caja Efectivo</option>
                            </select>
                          </td>

                          <td className="px-4 py-3">
                            <input
                              type="text"
                              placeholder="Ej: TR-89234"
                              value={edit.bank_reference}
                              disabled={isReconciled && !user?.is_admin}
                              onChange={(e) =>
                                setReconcileEdits((prev) => ({
                                  ...prev,
                                  [o.id]: { ...prev[o.id], bank_reference: e.target.value },
                                }))
                              }
                              className="w-32 px-2.5 py-1.5 rounded-lg border border-mm-border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary disabled:bg-mm-surface-hover disabled:text-mm-text-secondary"
                            />
                          </td>

                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <span className="text-xs text-mm-text-muted">$</span>
                              <input
                                type="number"
                                min="0"
                                step="100"
                                value={edit.bank_fee}
                                disabled={isReconciled && !user?.is_admin}
                                onChange={(e) =>
                                  setReconcileEdits((prev) => ({
                                    ...prev,
                                    [o.id]: { ...prev[o.id], bank_fee: e.target.value },
                                  }))
                                }
                                className="w-24 px-2 py-1.5 text-right rounded-lg border border-mm-border text-xs num-clean font-semibold focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary disabled:bg-mm-surface-hover disabled:text-mm-text-secondary"
                              />
                            </div>
                          </td>

                          <td className="px-4 py-3 text-right num-clean font-bold text-emerald-700 whitespace-nowrap">
                            {formatCOP(calculatedNet)}
                          </td>

                          <td className="px-4 py-3 text-center">
                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={isReconciled}
                                onChange={(e) => handleSaveReconciliation(o.id, e.target.checked)}
                                disabled={reconcilingId === o.id}
                                className="w-4 h-4 rounded border-slate-300 accent-mm-primary transition-all cursor-pointer"
                              />
                              <span className={`text-xs font-bold ${isReconciled ? 'text-emerald-700' : 'text-mm-text-muted'}`}>
                                {isReconciled ? 'Confirmado' : 'Pendiente'}
                              </span>
                            </label>
                            {isReconciled && o.reconciled_by_name && (
                              <span className="block text-[10px] text-mm-text-muted">
                                Por {o.reconciled_by_name}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleSaveReconciliation(o.id, !isReconciled)}
                              disabled={reconcilingId === o.id}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                isReconciled
                                  ? 'bg-mm-bg text-mm-text-secondary hover:bg-rose-50 hover:text-rose-700 border border-mm-border'
                                  : 'bg-mm-primary hover:bg-mm-primary-hover text-white'
                              }`}
                              title={isReconciled ? 'Revertir conciliación bancaria' : 'Confirmar y asentar conciliación'}
                            >
                              {reconcilingId === o.id ? (
                                <AppIcon name="arrow-clockwise" className="animate-spin" />
                              ) : isReconciled ? (
                                'Revertir'
                              ) : (
                                'Asentar'
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {(!bankData.orders || bankData.orders.length === 0) && (
                      <tr>
                        <td colSpan={8} className="px-6 py-10 text-center text-mm-text-muted text-sm">
                          No hay pedidos para conciliar en este momento.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === 'exportar' && (
          <div className="max-w-4xl space-y-4">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <div className="flex items-center gap-2 mb-3">
                <AppIcon name="funnel-fill" size={14} className="text-mm-primary" aria-hidden="true" />
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-text-secondary">
                  Filtro Contable Obligatorio (Auditoría & Balances)
                </h2>
              </div>
              <p className="text-xs text-mm-text-muted mb-5">
                Para no saturar la base de datos ni generar inconsistencias contables, selecciona el mes o rango específico antes de exportar.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-mm-text-secondary">
                  <input
                    type="radio"
                    name="filterMode"
                    value="month"
                    checked={exportFilterMode === 'month'}
                    onChange={() => setExportFilterMode('month')}
                    className="accent-mm-primary"
                  />
                  Por Mes Contable
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-mm-text-secondary">
                  <input
                    type="radio"
                    name="filterMode"
                    value="range"
                    checked={exportFilterMode === 'range'}
                    onChange={() => setExportFilterMode('range')}
                    className="accent-mm-primary"
                  />
                  Por Rango de Fechas (Desde - Hasta)
                </label>
              </div>

              {exportFilterMode === 'month' ? (
                <div className="max-w-xs">
                  <label className="block text-[11px] font-bold uppercase text-mm-text-muted mb-1">
                    Mes Contable:
                  </label>
                  <input
                    type="month"
                    value={exportPeriod}
                    onChange={(e) => setExportPeriod(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-mm-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-mm-text-muted mb-1">
                      Desde:
                    </label>
                    <input
                      type="date"
                      value={exportFrom}
                      onChange={(e) => setExportFrom(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-mm-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-mm-text-muted mb-1">
                      Hasta:
                    </label>
                    <input
                      type="date"
                      value={exportTo}
                      onChange={(e) => setExportTo(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-mm-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-mm-surface rounded-xl border border-mm-border p-5 flex flex-col justify-between hover:border-mm-primary-border transition-colors">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-mm-primary-soft border border-mm-primary-border text-mm-primary flex items-center justify-center mb-3 font-bold">
                    <AppIcon name="journal-bookmark" size={20} aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-mm-text text-sm">Libro Mayor de Inventarios (Kardex)</h3>
                  <p className="text-xs text-mm-text-muted mt-1.5 leading-relaxed">
                    Entradas, salidas, mermas y saldos costeados en COP para control de existencias y balances.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-mm-border">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('kardex', `micromaster_kardex_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'kardex' || !canDownload}
                    className="w-full py-2.5 px-4 bg-mm-primary hover:bg-mm-primary-hover disabled:opacity-50 text-white rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-2 btn-press"
                  >
                    {downloadingType === 'kardex' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin" /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" size={14} /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-mm-surface rounded-xl border border-mm-border p-5 flex flex-col justify-between hover:border-sky-300 transition-colors">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center mb-3 font-bold">
                    <AppIcon name="receipt" size={20} aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-mm-text text-sm">Ventas y Recaudos Bancarios</h3>
                  <p className="text-xs text-mm-text-muted mt-1.5 leading-relaxed">
                    Qué se facturó, qué se cobró en efectivo, transferencias y comisiones de pasarela bancaria.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-mm-border">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('sales_collections', `micromaster_ventas_recaudos_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'sales_collections' || !canDownload}
                    className="w-full py-2.5 px-4 bg-mm-dark-surface hover:bg-mm-sidebar-top disabled:opacity-50 text-white rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-2 btn-press"
                  >
                    {downloadingType === 'sales_collections' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin" /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" size={14} /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-mm-surface rounded-xl border border-mm-border p-5 flex flex-col justify-between hover:border-rose-300 transition-colors">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mb-3 font-bold">
                    <AppIcon name="cash-stack" size={20} aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-mm-text text-sm">Mermas y Gastos (DIAN)</h3>
                  <p className="text-xs text-mm-text-muted mt-1.5 leading-relaxed">
                    Lista de desperdicios y bajas en planta valorizadas en COP para deducción fiscal de impuestos.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-mm-border">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('wastes', `micromaster_mermas_fiscal_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'wastes' || !canDownload}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-2 btn-press"
                  >
                    {downloadingType === 'wastes' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin" /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" size={14} /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'ventas' && (
          <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-mm-text mb-4">
              Historial de Facturación y Pedidos
            </h3>
            <DynamicTable
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'client_name', label: 'Cliente' },
                { key: 'amount', label: 'Monto' },
                { key: 'payment_status', label: 'Pago' },
                { key: 'status', label: 'Estado' },
                { key: 'created_at', label: 'Fecha' },
              ]}
              data={bankData.legacyOrders || []}
              renderRow={(row) => (
                <>
                  <td className="px-4 py-3 font-mono text-xs text-mm-text-muted">#{row.id}</td>
                  <td className="px-4 py-3 font-semibold text-mm-text">{row.client_name}</td>
                  <td className="px-4 py-3 num-clean font-bold text-mm-text">{formatCOP(row.amount)}</td>
                  <td className="px-4 py-3 text-xs"><StatusBadge status={row.payment_status} /></td>
                  <td className="px-4 py-3 text-xs"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3 num-clean font-medium text-xs text-mm-text-muted">{String(row.created_at).slice(0, 10)}</td>
                </>
              )}
            />
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
