import React from 'react';
import { CheckCircle2, Printer, RotateCcw, PackageCheck } from 'lucide-react';
import { PAYMENT_LABELS, formatCOP, formatQuantity } from '../utils/format';

export default function ReceiptModal({ receipt, company, onNewOrder }) {
  if (!receipt?.order) return null;

  const order = receipt.order;
  const orderCode = receipt.order_code || `PED-${order.id}`;
  const issuedAt = order.created_at
    ? new Date(order.created_at).toLocaleString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleString('es-CO');

  return (
    <div className="fixed inset-0 z-50 bg-petroleum-950/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div
        id="comprobante-b2b"
        className="w-full max-w-2xl bg-surface border border-borderWarm rounded-2xl overflow-hidden shadow-xl my-auto"
      >
        <div className="header-petroleum text-white px-5 py-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                Pedido B2B Confirmado · #{orderCode}
              </h2>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              {company?.name || 'MICROMASTER B2B'} · NIT {company?.tax_id || '901.456.789-1'}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-plum-600 text-white text-[11px] font-bold shrink-0">
            {order.status_label || 'Pendiente'}
          </span>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm">
          {receipt.idempotent_hit && (
            <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
              Se recuperó el comprobante existente para este pedido sin generar duplicados.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
              <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                Cliente B2B
              </span>
              <p className="font-extrabold text-ink-900 mt-0.5">
                {order.client?.business_name || order.client_name}
              </p>
              <p className="text-xs text-ink-700 num-clean mt-0.5">
                {order.client?.tax_id ? `NIT: ${order.client.tax_id}` : 'NIT por confirmar'}
                {order.client?.phone_whatsapp ? ` · ${order.client.phone_whatsapp}` : ''}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
              <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                Entrega y Registro
              </span>
              <p className="font-bold text-ink-900 mt-0.5">
                Zona {order.delivery_zone} · {order.destination}
              </p>
              <p className="text-xs text-ink-500 num-clean mt-0.5">
                Emitido: {issuedAt} · Canal: Portal B2B
              </p>
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
              <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                Método de Pago
              </span>
              <p className="font-bold text-ink-900 mt-0.5">
                {PAYMENT_LABELS[order.payment_method] || order.payment_method}
                {order.credit_days > 0 ? ` (${order.credit_days} días)` : ''}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
              <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                Código de Recepción en Punto
              </span>
              <p className="font-extrabold text-plum-700 num-clean text-base mt-0.5">
                {order.otp_code || '—'}
              </p>
            </div>
          </div>

          <div className="border border-borderWarm rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-surfaceMuted text-ink-700 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Producto / Lotes FEFO</th>
                  <th className="py-2.5 px-3 font-bold text-right">Cantidad</th>
                  <th className="py-2.5 px-3 font-bold text-right">Precio Unit.</th>
                  <th className="py-2.5 px-3 font-bold text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderWarm bg-white/60">
                {(order.items || []).map((item) => {
                  const ing = item.ingredient;
                  const lotsText = (item.lots || [])
                    .map((l) => `${l.batch?.batch_code || l.batch_id} (${formatQuantity(l.quantity_dispatched, ing?.measurement_mode, ing?.unit)})`)
                    .join(', ');

                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3">
                        <p className="font-bold text-ink-900">{ing?.name || `Producto #${item.ingredient_id}`}</p>
                        <p className="text-[11px] text-ink-500 num-clean">SKU: {ing?.sku || '—'}</p>
                        {lotsText && (
                          <p className="text-[11px] text-petroleum-800 inline-flex items-center gap-1 mt-0.5 num-clean font-semibold">
                            <PackageCheck className="w-3 h-3 shrink-0" />
                            <span>Lotes asignados: {lotsText}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-ink-900 num-clean whitespace-nowrap">
                        {formatQuantity(item.quantity_ordered, ing?.measurement_mode, ing?.unit)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-ink-700 num-clean whitespace-nowrap">
                        {formatCOP(item.unit_price)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-ink-900 num-clean whitespace-nowrap">
                        {formatCOP(item.subtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-surfaceMuted/80 border-t border-borderWarm">
                <tr>
                  <td colSpan="3" className="py-3 px-3 text-right font-bold uppercase tracking-wider text-ink-700 text-xs">
                    Total del Pedido
                  </td>
                  <td className="py-3 px-3 text-right font-extrabold text-ink-900 text-base num-clean whitespace-nowrap">
                    {formatCOP(order.amount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="text-[11px] text-ink-500 leading-relaxed">
            Este pedido ingresó directamente a la bandeja comercial de <strong>Pedidos B2B</strong> en planta Popayán con trazabilidad de lotes FEFO para programación de ruta refrigerada.
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-borderWarm no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-press px-4 py-2.5 rounded-xl border border-borderStrong bg-white/80 hover:bg-surfaceMuted text-ink-900 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Comprobante</span>
            </button>
            <button
              type="button"
              onClick={onNewOrder}
              className="btn-press px-4 py-2.5 rounded-xl bg-plum-600 hover:bg-plum-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nuevo Pedido</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
