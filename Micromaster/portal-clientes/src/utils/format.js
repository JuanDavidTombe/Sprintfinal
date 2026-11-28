export const ZONES = ['Centro', 'Norte', 'Sur', 'Oriente', 'Occidente'];

export const PAYMENT_METHODS = [
  {
    value: 'cash',
    label: 'Efectivo contra entrega',
    desc: 'Pago al recibir el pedido en tu punto de entrega.',
  },
  {
    value: 'qr',
    label: 'Pago QR',
    desc: 'Transferencia inmediata mediante código QR al recibir.',
  },
  {
    value: 'transfer',
    label: 'Transferencia Bancaria',
    desc: 'Consignación o transferencia directa a cuenta bancaria.',
  },
  {
    value: 'credit',
    label: 'Crédito B2B',
    desc: 'Facturación a plazo según cupo de crédito aprobado.',
  },
];

export const PAYMENT_LABELS = PAYMENT_METHODS.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

/**
 * Formatea un monto en pesos colombianos con separadores es-CO.
 */
export function formatCOP(amount, withDecimals = false) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(safe);
  return `$ ${formatted} COP`;
}

/**
 * Formatea una cantidad respetando si el producto se mide por unidad o peso.
 */
export function formatQuantity(qty, measurementMode, unit) {
  const num = Number(qty);
  const safe = Number.isFinite(num) ? num : 0;
  const isWhole = Math.abs(safe - Math.round(safe)) < 0.001;
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: measurementMode === 'unit' || isWhole ? 0 : 1,
    maximumFractionDigits: measurementMode === 'unit' ? 0 : 2,
  }).format(safe);
  return unit ? `${formatted} ${unit}` : formatted;
}

/**
 * Formatea una fecha YYYY-MM-DD en formato legible en español sin desfase horario.
 */
export function formatDateCO(dateStr) {
  if (!dateStr) return 'Por confirmar';
  const clean = String(dateStr).slice(0, 10);
  const date = new Date(`${clean}T12:00:00`);
  if (Number.isNaN(date.getTime())) return clean;
  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Genera una clave de idempotencia única por borrador de pedido.
 */
export function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `b2b-${crypto.randomUUID()}`;
  }
  return `b2b-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
