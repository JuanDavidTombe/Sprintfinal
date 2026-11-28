import React from 'react';

export default function StatusBadge({ status, className = '' }) {
  const config = {
    optimal: { label: 'Óptimo', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    warning: { label: 'Próximo a vencer', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    critical: { label: 'Crítico / Vencido', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    quarantined: { label: 'En Cuarentena', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-mm-text-secondary', dot: 'bg-slate-500' },
    rejected: { label: 'Rechazado', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    approved: { label: 'Aprobado', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    rupture: { label: 'Quiebre de Stock', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    low: { label: 'Bajo mínimo', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    ok: { label: 'Disponible', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    pending: { label: 'Pendiente', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-mm-text-secondary', dot: 'bg-slate-500' },
    paid: { label: 'Pagado', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    credit: { label: 'A Crédito', bg: 'bg-mm-primary-soft', border: 'border-mm-primary-border', text: 'text-mm-primary', dot: 'bg-mm-primary' },
    partially_paid: { label: 'Pago Parcial', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    dispatched: { label: 'Despachado', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-800', dot: 'bg-sky-600' },
    returned_partial: { label: 'Devolución Parcial', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    returned_total: { label: 'Devolución Total', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    confirmed: { label: 'Confirmado', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    completed: { label: 'Completado', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    in_progress: { label: 'En Proceso', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-800', dot: 'bg-sky-600' },
    assigned: { label: 'Asignado', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-800', dot: 'bg-sky-600' },
    in_transit: { label: 'En Tránsito', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    delivered: { label: 'Entregado', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { label: 'Cancelado', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    refunded: { label: 'Reembolsado', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-mm-text-secondary', dot: 'bg-slate-500' },
    draft: { label: 'Borrador', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-mm-text-secondary', dot: 'bg-slate-400' },

    Open: { label: 'Abierta', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', dot: 'bg-rose-600' },
    Resolved: { label: 'Resuelta', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500' },

    live: { label: 'En vivo', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-500 animate-ping' },
    weak: { label: 'Señal débil', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', dot: 'bg-amber-500' },
    stale: { label: 'Sin señal', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-mm-text-secondary', dot: 'bg-slate-400' },
  };

  const c = config[status] || config.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${c.bg} ${c.border} ${c.text} border px-2 py-0.5 rounded-full text-[11px] font-bold tracking-tight whitespace-nowrap select-none ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      <span>{c.label}</span>
    </span>
  );
}
