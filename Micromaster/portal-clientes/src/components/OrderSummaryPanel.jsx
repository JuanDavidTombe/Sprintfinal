import React from 'react';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  MapPin,
  CreditCard,
  Send,
  AlertTriangle,
  Loader2,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS, ZONES, formatCOP, formatQuantity } from '../utils/format';

export default function OrderSummaryPanel({
  items,
  zones,
  foundClient,
  form,
  onFormChange,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSubmit,
  submitting,
  submitError,
  onCloseMobile,
}) {
  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.product.unit_price || 0),
    0
  );

  const availableZones = zones && zones.length > 0 ? zones : ZONES;
  const isCredit = form.payment_method === 'credit';
  const creditLimit = Number(foundClient?.credit_limit || 0);
  const availableCredit = Number(foundClient?.available_credit || 0);
  const creditBlocked =
    isCredit && (!foundClient || creditLimit <= 0 || totalAmount > availableCredit + 0.01);

  const missingClientFields =
    !foundClient &&
    (form.business_name.trim().length < 2 || form.destination.trim().length < 5);

  const canSubmit =
    items.length > 0 && !submitting && !missingClientFields && !creditBlocked;

  return (
    <aside className="bg-surface border border-borderWarm rounded-xl overflow-hidden flex flex-col no-print">
      <div className="px-4 py-3.5 border-b border-borderWarm flex items-center justify-between gap-2 bg-surfaceMuted/50">
        <div className="flex items-center gap-2 min-w-0">
          <ShoppingBag className="w-4 h-4 text-plum-600 shrink-0" />
          <h2 className="text-sm sm:text-base font-extrabold text-ink-900 truncate">
            Resumen del Pedido
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-plum-600 text-white text-[11px] font-extrabold num-clean shrink-0">
            {items.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-[11px] font-bold text-ink-500 hover:text-rose-600 transition-colors"
            >
              Vaciar
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar panel de pedido"
              className="lg:hidden p-1 rounded-md hover:bg-surfaceMuted text-ink-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-6 text-center space-y-2 border-b border-borderWarm">
          <ShoppingBag className="w-8 h-8 text-ink-500/50 mx-auto" />
          <p className="text-sm font-bold text-ink-700">Tu pedido está vacío</p>
          <p className="text-xs text-ink-500">
            Selecciona los embutidos del catálogo y pulsa <span className="font-bold text-plum-600">Agregar al Pedido</span>.
          </p>
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto divide-y divide-borderWarm border-b border-borderWarm">
          {items.map(({ product, quantity }) => {
            const step = product.measurement_mode === 'unit' ? 1 : 0.5;
            const maxQty = Number(product.available_stock || 0);
            const subtotal = Number(quantity) * Number(product.unit_price);

            return (
              <div key={product.id} className="p-3.5 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-ink-900 leading-snug">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-ink-500 num-clean">
                      SKU: {product.sku} · {formatCOP(product.unit_price)} / {product.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    title="Eliminar producto del pedido"
                    aria-label={`Eliminar ${product.name}`}
                    className="p-1.5 rounded-md text-ink-500 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-borderStrong bg-white/80 overflow-hidden">
                    <button
                      type="button"
                      disabled={quantity <= step}
                      onClick={() => onUpdateQuantity(product.id, quantity - step)}
                      aria-label={`Reducir cantidad de ${product.name}`}
                      className="p-1.5 hover:bg-surfaceMuted disabled:opacity-40 text-ink-700"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="number"
                      min={product.measurement_mode === 'unit' ? 1 : 0.5}
                      max={maxQty}
                      step={step}
                      value={quantity}
                      onChange={(e) => onUpdateQuantity(product.id, e.target.value)}
                      aria-label={`Cantidad de ${product.name}`}
                      className="w-14 text-center text-xs font-extrabold text-ink-900 bg-transparent focus:outline-none num-clean"
                    />
                    <button
                      type="button"
                      disabled={quantity >= maxQty}
                      onClick={() => onUpdateQuantity(product.id, quantity + step)}
                      aria-label={`Aumentar cantidad de ${product.name}`}
                      className="p-1.5 hover:bg-surfaceMuted disabled:opacity-40 text-ink-700"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] text-ink-500 num-clean">
                      {formatQuantity(quantity, product.measurement_mode, product.unit)}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-ink-900 num-clean">
                      {formatCOP(subtotal)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="px-4 py-3 bg-surfaceMuted/70 border-b border-borderWarm flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-ink-700">
          Total Estimado (COP)
        </span>
        <span className="text-lg font-extrabold text-ink-900 num-clean">
          {formatCOP(totalAmount)}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) onSubmit();
        }}
        className="p-4 space-y-3.5"
      >
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-700">
            <MapPin className="w-3.5 h-3.5 text-plum-600" />
            <span>Datos de Entrega (Popayán)</span>
          </div>

          {foundClient ? (
            <div className="p-3 rounded-lg bg-canvas border border-borderWarm text-xs space-y-1">
              <p className="font-extrabold text-ink-900">{foundClient.business_name}</p>
              <p className="text-ink-700 num-clean">
                {foundClient.tax_id ? `NIT: ${foundClient.tax_id}` : 'NIT no registrado'}
                {foundClient.phone_whatsapp ? ` · ${foundClient.phone_whatsapp}` : ''}
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-[11px] font-bold text-ink-700 mb-1">
                  Razón social o nombre comercial *
                </label>
                <input
                  type="text"
                  required
                  value={form.business_name}
                  onChange={(e) => onFormChange('business_name', e.target.value)}
                  placeholder="Ej. Asadero El Roble S.A.S."
                  className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs text-ink-900 focus:outline-none focus:border-plum-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-ink-700 mb-1">
                    NIT o Cédula
                  </label>
                  <input
                    type="text"
                    value={form.tax_id}
                    onChange={(e) => onFormChange('tax_id', e.target.value)}
                    placeholder="900.123.456-1"
                    className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs text-ink-900 num-clean focus:outline-none focus:border-plum-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-ink-700 mb-1">
                    WhatsApp de contacto
                  </label>
                  <input
                    type="text"
                    value={form.phone_whatsapp}
                    onChange={(e) => onFormChange('phone_whatsapp', e.target.value)}
                    placeholder="314 000 0000"
                    className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs text-ink-900 num-clean focus:outline-none focus:border-plum-600"
                  />
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-ink-700 mb-1">
                Zona *
              </label>
              <select
                value={form.delivery_zone}
                onChange={(e) => onFormChange('delivery_zone', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs font-semibold text-ink-900 focus:outline-none focus:border-plum-600"
              >
                {availableZones.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-ink-700 mb-1">
                Dirección de entrega *
              </label>
              <input
                type="text"
                required
                value={form.destination}
                onChange={(e) => onFormChange('destination', e.target.value)}
                placeholder="Calle, carrera y barrio en Popayán"
                className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs text-ink-900 focus:outline-none focus:border-plum-600"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-borderWarm">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-700">
            <CreditCard className="w-3.5 h-3.5 text-plum-600" />
            <span>Método de Pago</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const selected = form.payment_method === method.value;
              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => onFormChange('payment_method', method.value)}
                  className={`text-left p-2.5 rounded-lg border transition-colors ${
                    selected
                      ? 'border-plum-600 bg-plum-50 text-ink-900'
                      : 'border-borderWarm bg-white/60 text-ink-700 hover:bg-surfaceMuted'
                  }`}
                >
                  <span className={`block text-xs font-bold ${selected ? 'text-plum-700' : 'text-ink-900'}`}>
                    {method.label}
                  </span>
                  <span className="block text-[10px] text-ink-500 leading-tight mt-0.5">
                    {method.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {isCredit && !foundClient && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
              Para pagar con <strong>Crédito B2B</strong> busca primero tu empresa por NIT o WhatsApp en la barra superior.
            </p>
          )}
          {isCredit && foundClient && creditLimit <= 0 && (
            <p className="text-[11px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-2">
              Esta empresa no tiene cupo de crédito B2B aprobado. Selecciona pago contra entrega o transferencia.
            </p>
          )}
          {isCredit && foundClient && creditLimit > 0 && totalAmount > availableCredit + 0.01 && (
            <p className="text-[11px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-2 num-clean">
              El pedido ({formatCOP(totalAmount)}) supera el cupo disponible ({formatCOP(availableCredit)}).
            </p>
          )}
        </div>

        {submitError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="btn-press w-full py-3 px-4 rounded-xl bg-plum-600 hover:bg-plum-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Registrando pedido...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Confirmar y Enviar Pedido</span>
            </>
          )}
        </button>
      </form>
    </aside>
  );
}
