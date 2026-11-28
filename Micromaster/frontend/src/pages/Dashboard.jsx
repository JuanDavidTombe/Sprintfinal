import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboard } from '../services/api';
import AppIcon from '../components/AppIcon';
import { hasModuleAccess } from '../constants/roles';
import { formatHumanDate } from '../utils/dateFormatter';
import { formatCOP } from '../utils/currencyFormatter';

const TABS = [
  { id: 'resumen', label: 'Vista Integral Planta', icon: 'grid-1x2-fill' },
  { id: 'inventario', label: 'Cava Fría & FEFO', icon: 'box-seam-fill' },
  { id: 'logistica', label: 'Despacho B2B & Flota', icon: 'truck' },
  { id: 'finanzas', label: 'Finanzas & Mermas', icon: 'graph-up-arrow' },
];

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumen');
  const role = user?.role || 'ADMINISTRADOR';

  // Comunicacion de peticiones (Inicio): llama a la ruta /api/dashboard y guarda el JSON de respuesta para pintar los indicadores y alertas
  const loadDashboard = () => {
    setLoading(true);
    dashboard
      .getKpis()
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-mm-primary/20 border-t-mm-primary rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const fefoMatrix = data?.fefo_matrix || [];
  const alerts = data?.alerts || {};
  const expiring = alerts.expiring_this_week || [];
  const pendingUsers = data?.pending_users || [];
  const pendingUsersCount = kpis.pending_users_count ?? pendingUsers.length;

  const criticalCount = kpis.critical_batches || 0;
  const warningCount = kpis.warning_batches || expiring.filter((b) => b.status === 'warning').length || 0;
  const optimalCount = kpis.optimal_batches || 0;
  const totalBatches = Math.max(1, criticalCount + warningCount + optimalCount);

  const totalRevenue = Number(kpis.total_revenue || 0);
  const totalCollected = Number(kpis.total_collected || 0);
  const collectionRate = totalRevenue > 0 ? Math.min(100, Math.round((totalCollected / totalRevenue) * 100)) : 0;

  const stockSummaryText =
    (kpis.inventory_unit_breakdown || []).length > 0
      ? kpis.inventory_unit_breakdown
          .map((u) => {
            const label = u.unit === 'litro' || u.unit === 'litros' ? 'L' : u.unit === 'unidad' || u.unit === 'unidades' ? 'unid' : u.unit;
            return `${Number(u.quantity || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })} ${label}`;
          })
          .join(' · ')
      : `${kpis.total_inventory_kg || 0} kg`;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl p-4 border border-mm-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-mm-primary-soft border border-mm-primary-border text-mm-primary flex items-center justify-center shrink-0">
            <AppIcon name="speedometer2" size={19} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-mm-text truncate">
                Inicio · Operación de Planta & Cadena de Frío
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] num-clean font-bold shrink-0">
                TURNO ACTIVO
              </span>
            </div>
            <p className="text-xs text-mm-text-muted truncate mt-0.5">
              Operador en sesión: <strong className="text-mm-text">{user?.name || 'Usuario'}</strong> · Popayán, Cauca · Normativa INVIMA BPM & Rotación FEFO
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasModuleAccess(role, 'inventory_stock') && (
            <Link
              to="/stock/entradas"
              className="px-3 py-2 rounded-lg bg-mm-surface hover:bg-mm-bg border border-mm-border text-mm-text-secondary text-xs font-bold flex items-center gap-1.5 btn-press transition-colors"
            >
              <AppIcon name="truck-flatbed" size={14} className="text-mm-dark-surface" />
              <span>Recepción ASN</span>
            </Link>
          )}
          {hasModuleAccess(role, 'recipes_production') && (
            <Link
              to="/cost/tandas"
              className="px-3 py-2 rounded-lg bg-mm-surface hover:bg-mm-bg border border-mm-border text-mm-text-secondary text-xs font-bold flex items-center gap-1.5 btn-press transition-colors"
            >
              <AppIcon name="fire" size={14} className="text-mm-dark-surface" />
              <span>Tandas BOM</span>
            </Link>
          )}
          {hasModuleAccess(role, 'orders_delivery') && (
            <Link
              to="/orders"
              className="px-3.5 py-2 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-xs font-extrabold flex items-center gap-1.5 btn-press transition-colors"
            >
              <AppIcon name="box-seam-fill" size={14} />
              <span>Consolidar Picking B2B</span>
            </Link>
          )}
          <button
            type="button"
            onClick={loadDashboard}
            title="Actualizar telemetría"
            aria-label="Actualizar telemetría"
            className="w-9 h-9 rounded-lg bg-mm-bg hover:bg-mm-surface-hover border border-mm-border text-mm-text-secondary hover:text-mm-text flex items-center justify-center btn-press transition-colors"
          >
            <AppIcon name="arrow-clockwise" size={15} />
          </button>
        </div>
      </div>

      {role === 'ADMINISTRADOR' && pendingUsersCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-mm-text flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
              <AppIcon name="person-fill-exclamation" size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-mm-text text-xs sm:text-sm">
                  {pendingUsersCount === 1
                    ? '1 Solicitud de Alta Operativa Pendiente de Autorización'
                    : `${pendingUsersCount} Solicitudes de Alta Operativa Pendientes de Autorización`}
                </h3>
                <span className="px-2 py-0.5 rounded-md text-[10px] num-clean font-bold bg-amber-200/70 text-amber-900">
                  CONTROL RBAC
                </span>
              </div>
              <p className="text-xs text-mm-text-secondary mt-0.5">
                {pendingUsers[0] ? (
                  <>
                    <strong className="font-bold">{pendingUsers[0].name}</strong> ({pendingUsers[0].email}) solicitó acceso como{' '}
                    <strong>{pendingUsers[0].role_label || pendingUsers[0].role}</strong>.
                  </>
                ) : (
                  'Personal registrado esperando habilitación de credenciales para turno.'
                )}
              </p>
            </div>
          </div>
          <Link
            to="/settings?tab=pending"
            className="px-3.5 py-2 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-xs font-extrabold transition-colors shrink-0 flex items-center gap-1.5 justify-center btn-press"
          >
            <AppIcon name="check2-circle" size={14} />
            <span>Autorizar Personal →</span>
          </Link>
        </div>
      )}

      {/* Tira unificada con separadores finos de 1px y tipografía tabular humana */}
      <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-mm-border">
        <div className="p-3.5 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-mm-text-muted truncate">
              Stock en Cava & Secos
            </span>
            <AppIcon name="box-seam" size={14} className="text-mm-primary shrink-0" />
          </div>
          <p className="text-base sm:text-lg font-bold num-clean text-mm-text break-words leading-snug">
            {stockSummaryText}
          </p>
          <p className="text-[11px] num-clean font-medium text-mm-text-muted truncate mt-1">
            Valorizado: <strong className="text-mm-text font-semibold">{formatCOP(kpis.total_inventory_value || 0, true)}</strong>
          </p>
        </div>

        <div className="p-3.5 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-mm-text-muted truncate">
              Lotes Frescos (FEFO)
            </span>
            <AppIcon name="shield-check" size={14} className="text-emerald-600 shrink-0" />
          </div>
          <p className="text-lg sm:text-xl font-bold num-clean text-mm-text leading-snug">
            {optimalCount}
          </p>
          <p className="text-[11px] num-clean text-emerald-700 font-semibold truncate mt-1">
            {Math.round((optimalCount / totalBatches) * 100)}% del inventario total
          </p>
        </div>

        <div className="p-3.5 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-mm-text-muted truncate">
              Riesgo Vencimiento
            </span>
            <AppIcon
              name="exclamation-triangle"
              size={14}
              className={criticalCount > 0 ? 'text-rose-600 shrink-0' : 'text-amber-500 shrink-0'}
            />
          </div>
          <p className={`text-lg sm:text-xl font-bold num-clean leading-snug ${criticalCount > 0 ? 'text-rose-700' : 'text-mm-text'}`}>
            {criticalCount + warningCount}
          </p>
          <p className="text-[11px] num-clean font-medium text-mm-text-muted truncate mt-1">
            {criticalCount} críticos · {warningCount} preventivos
          </p>
        </div>

        <div className="p-3.5 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-mm-text-muted truncate">
              Despachos B2B
            </span>
            <AppIcon name="truck" size={14} className="text-mm-dark-surface shrink-0" />
          </div>
          <p className="text-lg sm:text-xl font-bold num-clean text-mm-text leading-snug">
            {kpis.completed_orders || 0}
          </p>
          <p className="text-[11px] num-clean font-medium text-mm-text-muted truncate mt-1">
            En ruta: <strong className="text-mm-text font-semibold">{kpis.in_transit_orders || 0}</strong> · Pendientes: <strong className="text-mm-text font-semibold">{kpis.pending_orders || 0}</strong>
          </p>
        </div>
      </div>

      {/* Pestañas limpias */}
      <div className="bg-mm-surface border border-mm-border rounded-xl p-1.5 flex flex-nowrap gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 btn-press transition-colors ${
                active
                  ? 'bg-mm-primary text-white'
                  : 'text-mm-text-secondary hover:bg-mm-bg hover:text-mm-text'
              }`}
            >
              <AppIcon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Estructura Master-Detail sin huecos vacíos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {(activeTab === 'resumen' || activeTab === 'inventario') && (
          <div className={`${activeTab === 'inventario' ? 'lg:col-span-12' : 'lg:col-span-8'} bg-mm-surface rounded-xl border border-mm-border overflow-hidden`}>
            <div className="px-4 py-3 border-b border-mm-border flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-mm-primary block">
                  CONTROL DE CADUCIDAD INVIMA
                </span>
                <h2 className="text-sm font-extrabold text-mm-text">
                  Matriz FEFO & Lotes con Salida Prioritaria
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/stock/alertas"
                  className="text-xs font-bold text-mm-text-secondary hover:text-mm-text"
                >
                  Auditar Alertas
                </Link>
                <Link
                  to="/stock"
                  className="text-xs font-extrabold text-mm-primary hover:text-mm-primary-hover"
                >
                  Ver Stock →
                </Link>
              </div>
            </div>

            {fefoMatrix.length > 0 && (
              <div className="grid grid-cols-3 divide-x divide-mm-border border-b border-mm-border bg-mm-bg">
                {fefoMatrix.map((item) => (
                  <div key={item.type} className="px-3.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[11px] font-bold text-mm-text-secondary truncate">{item.type}</span>
                    </div>
                    <span className="text-sm font-bold num-clean text-mm-text shrink-0">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              {expiring.length === 0 ? (
                <div className="p-6 text-center bg-emerald-50/50">
                  <p className="text-xs font-bold text-emerald-800 num-clean">
                    100% de lotes dentro de ventana óptima de frescura
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-mm-bg border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted">
                      <th className="py-2.5 px-4">Lote</th>
                      <th className="py-2.5 px-3">Insumo / Producto</th>
                      <th className="py-2.5 px-3">Vencimiento</th>
                      <th className="py-2.5 px-3 text-right">Disponible</th>
                      <th className="py-2.5 px-4 text-right">Prioridad</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mm-border/80">
                    {expiring.slice(0, activeTab === 'inventario' ? 12 : 6).map((batch) => (
                      <tr key={batch.id} className="hover:bg-mm-bg transition-colors">
                        <td className="py-2.5 px-4 font-mono font-semibold text-mm-text whitespace-nowrap">
                          {batch.batch_code}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-mm-text">
                          {batch.ingredient?.name || 'Materia Prima'}
                        </td>
                        <td className="py-2.5 px-3 num-clean font-medium text-mm-text-secondary whitespace-nowrap">
                          {formatHumanDate(batch.expiration_date)}
                        </td>
                        <td className="py-2.5 px-3 num-clean font-semibold text-mm-text text-right whitespace-nowrap">
                          {Number(batch.quantity || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })} {batch.ingredient?.unit || 'kg'}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                              batch.status === 'critical'
                                ? 'bg-rose-50 border-rose-200 text-rose-700'
                                : 'bg-amber-50 border-amber-200 text-amber-800'
                            }`}
                          >
                            {batch.status === 'critical' ? 'URGENTE FEFO' : 'PRIORIZAR'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-4 py-2.5 bg-mm-bg border-t border-mm-border flex items-center justify-between gap-2 flex-wrap text-[11px] text-mm-text-muted">
              <span>Regla activa: Bloqueo automático de lotes vencidos en BOM</span>
              <span className="num-clean text-mm-text-secondary font-semibold">
                {expiring.length} lote{expiring.length === 1 ? '' : 's'} monitoreado{expiring.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        )}

        {(activeTab === 'resumen' || activeTab === 'finanzas' || activeTab === 'logistica') && (
          <div
            className={`${
              activeTab === 'resumen' ? 'lg:col-span-4 space-y-4' : 'lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-4 items-start'
            }`}
          >
            {(activeTab === 'resumen' || activeTab === 'finanzas') && (
              <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
                <div className="px-4 py-3 bg-mm-dark-surface text-white flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65 block">
                      TESORERÍA & COSTOS (COP)
                    </span>
                    <h2 className="text-sm font-extrabold text-white">
                      Recaudo & Mermas Planta
                    </h2>
                  </div>
                  <Link
                    to="/reports"
                    className="text-xs font-bold text-white/90 hover:text-white underline shrink-0"
                  >
                    P&G →
                  </Link>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-mm-text-muted uppercase">
                      <span>Facturación B2B Acumulada</span>
                      <span className="text-mm-primary font-bold">COP</span>
                    </div>
                    <p className="text-xl font-bold num-clean text-mm-text mt-0.5">
                      {formatCOP(totalRevenue, true)}
                    </p>
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[11px] text-mm-text-secondary mb-1">
                        <span>Efectividad de Recaudo</span>
                        <span className="num-clean font-bold text-mm-primary">{collectionRate}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-mm-surface-hover rounded-full overflow-hidden">
                        <div
                          className="h-full bg-mm-primary rounded-full transition-all"
                          style={{ width: `${collectionRate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-mm-border border-t border-mm-border pt-1">
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-mm-text-muted block">
                          Recaudado en Caja / Banco
                        </span>
                        <p className="text-sm font-bold num-clean text-emerald-700">
                          {formatCOP(totalCollected, true)}
                        </p>
                      </div>
                      <AppIcon name="bank2" size={16} className="text-emerald-600 shrink-0" />
                    </div>

                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-rose-700 block">
                          Mermas Físicas Acumuladas
                        </span>
                        <p className="text-sm font-bold num-clean text-rose-700">
                          {kpis.total_waste_kg || 0} kg
                        </p>
                      </div>
                      <Link
                        to="/stock/alertas"
                        className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[10px] font-bold text-rose-700 hover:bg-rose-100 transition-colors shrink-0"
                      >
                        Ver Bitácora
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'resumen' || activeTab === 'logistica') && (
              <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
                <div className="px-4 py-3 border-b border-mm-border flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-mm-text-muted block">
                      CADENA DE SUMINISTRO B2B
                    </span>
                    <h2 className="text-sm font-extrabold text-mm-text">
                      Consolidación & Flota
                    </h2>
                  </div>
                  <Link
                    to="/delivery"
                    className="text-xs font-extrabold text-mm-primary hover:text-mm-primary-hover shrink-0"
                  >
                    Rutas →
                  </Link>
                </div>

                <div className="grid grid-cols-3 divide-x divide-mm-border border-b border-mm-border bg-mm-bg">
                  <div className="p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-amber-800 block">Consolidar</span>
                    <p className="text-lg font-bold num-clean text-amber-900 mt-0.5">
                      {kpis.pending_orders || 0}
                    </p>
                  </div>
                  <div className="p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-sky-800 block">En Tránsito</span>
                    <p className="text-lg font-bold num-clean text-sky-900 mt-0.5">
                      {kpis.in_transit_orders || 0}
                    </p>
                  </div>
                  <div className="p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-emerald-800 block">Entregados</span>
                    <p className="text-lg font-bold num-clean text-emerald-900 mt-0.5">
                      {kpis.completed_orders || 0}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-mm-border">
                  <Link
                    to="/stock/entradas"
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-mm-bg transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-mm-dark-surface text-white flex items-center justify-center text-[11px] num-clean font-bold shrink-0">
                        01
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-mm-text truncate">Cruce ASN / Muelle de Recepción</p>
                        <p className="text-[10px] text-mm-text-muted truncate">Verificación de tara y pesaje neto</p>
                      </div>
                    </div>
                    <AppIcon name="chevron-right" size={14} className="text-mm-text-muted shrink-0" />
                  </Link>

                  <Link
                    to="/orders"
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-mm-bg transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-mm-primary text-white flex items-center justify-center text-[11px] num-clean font-bold shrink-0">
                        02
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-mm-text truncate">Bandeja de Consolidación B2B</p>
                        <p className="text-[10px] text-mm-text-muted truncate">Asignación de ruta y liberación a Picking</p>
                      </div>
                    </div>
                    <AppIcon name="chevron-right" size={14} className="text-mm-text-muted shrink-0" />
                  </Link>

                  <Link
                    to="/delivery/cobro"
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-mm-bg transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-mm-dark-surface text-white flex items-center justify-center text-[11px] num-clean font-bold shrink-0">
                        03
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-mm-text truncate">Liquidación de Caja & Recaudos</p>
                        <p className="text-[10px] text-mm-text-muted truncate">Arqueo de conductores y cierre de ruta</p>
                      </div>
                    </div>
                    <AppIcon name="chevron-right" size={14} className="text-mm-text-muted shrink-0" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
