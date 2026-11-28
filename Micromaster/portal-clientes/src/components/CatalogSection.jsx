import React, { useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Minus,
  ShoppingCart,
  ThermometerSnowflake,
  PackageCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { formatCOP, formatDateCO, formatQuantity } from '../utils/format';

export default function CatalogSection({
  products,
  categories,
  loading,
  error,
  onReload,
  cartItems,
  onAddItem,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [draftQty, setDraftQty] = useState({});

  const cartQtyById = useMemo(() => {
    const map = {};
    for (const entry of cartItems) {
      map[entry.product.id] = (map[entry.product.id] || 0) + Number(entry.quantity || 0);
    }
    return map;
  }, [cartItems]);

  const categoryCounts = useMemo(() => {
    const counts = { Todos: products.length };
    for (const cat of categories) {
      counts[cat] = products.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [products, categories]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'Todos' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.sku || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, search]);

  const getStep = (product) => (product.measurement_mode === 'unit' ? 1 : 0.5);

  const getDraft = (product, maxRemaining) => {
    const raw = draftQty[product.id];
    const fallback = maxRemaining >= 1 ? 1 : maxRemaining > 0 ? maxRemaining : 0;
    const val = raw === undefined ? fallback : Number(raw);
    if (!Number.isFinite(val) || val <= 0) return fallback;
    if (val > maxRemaining) return maxRemaining;
    return product.measurement_mode === 'unit' ? Math.max(1, Math.floor(val)) : val;
  };

  const updateDraft = (product, nextVal, maxRemaining) => {
    if (maxRemaining <= 0) return;
    let clean = Number(nextVal);
    if (!Number.isFinite(clean)) clean = product.measurement_mode === 'unit' ? 1 : 0.5;
    if (product.measurement_mode === 'unit') {
      clean = Math.max(1, Math.round(clean));
    } else {
      clean = Math.max(0.5, Math.round(clean * 100) / 100);
    }
    if (clean > maxRemaining) clean = maxRemaining;
    setDraftQty((prev) => ({ ...prev, [product.id]: clean }));
  };

  const handleAdd = (product, maxRemaining) => {
    const qty = getDraft(product, maxRemaining);
    if (qty <= 0 || maxRemaining <= 0) return;
    onAddItem(product, qty);
    const nextMax = Math.round((maxRemaining - qty) * 10000) / 10000;
    setDraftQty((prev) => ({
      ...prev,
      [product.id]: nextMax >= 1 ? 1 : nextMax > 0 ? nextMax : 0,
    }));
  };

  return (
    <section className="space-y-4 no-print">
      <div className="bg-surface border border-borderWarm rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-plum-600 block">
              Portafolio de Planta Popayán
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-ink-900">
              Catálogo de Embutidos & Derivados Cárnicos
            </h2>
          </div>
          <button
            type="button"
            onClick={onReload}
            disabled={loading}
            className="btn-press px-3 py-1.5 rounded-lg border border-borderWarm bg-white/70 hover:bg-surfaceMuted text-xs font-bold text-ink-700 inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar disponibilidad</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre del embutido o SKU..."
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs sm:text-sm text-ink-900 placeholder:text-ink-500 focus:outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {['Todos', ...categories].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`btn-press px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-plum-600 border-plum-600 text-white'
                      : 'bg-white/70 border-borderWarm text-ink-700 hover:bg-surfaceMuted'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] num-clean font-extrabold ${
                      active ? 'bg-white/20 text-white' : 'bg-surfaceMuted text-ink-700'
                    }`}
                  >
                    {categoryCounts[cat] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between gap-3 text-rose-900 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onReload}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {[1, 2, 3, 4].map((skeleton) => (
            <div key={skeleton} className="bg-surface border border-borderWarm rounded-xl p-4 h-48 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-surface border border-borderWarm rounded-xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-ink-900">No hay productos que coincidan con tu filtro</p>
          <p className="text-xs text-ink-500">Prueba limpiando el buscador o seleccionando la categoría Todos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredProducts.map((product) => {
            const totalAvailable = Number(product.available_stock || 0);
            const inCart = Number(cartQtyById[product.id] || 0);
            const maxRemaining = Math.max(0, Math.round((totalAvailable - inCart) * 10000) / 10000);
            const step = getStep(product);
            const currentQty = getDraft(product, maxRemaining);
            const outOfStock = totalAvailable <= 0 || maxRemaining <= 0;

            return (
              <article
                key={product.id}
                className="bg-surface border border-borderWarm hover:border-borderStrong rounded-xl p-4 flex flex-col justify-between gap-3.5 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md bg-surfaceMuted border border-borderWarm text-[11px] font-bold text-ink-700">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-ink-500 font-semibold num-clean">
                      <span>SKU: {product.sku}</span>
                      <span className="inline-flex items-center gap-1 text-petroleum-800">
                        <ThermometerSnowflake className="w-3.5 h-3.5" />
                        0–4°C
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-ink-900 leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">
                      Presentación:{' '}
                      <span className="font-semibold text-ink-700">
                        {product.measurement_mode === 'unit' ? 'Por unidad / paquete' : 'Por peso (kg)'}
                      </span>{' '}
                      · Unidad de pedido: <span className="font-bold text-ink-700">{product.unit}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="px-2.5 py-1.5 rounded-lg bg-canvas border border-borderWarm">
                      <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                        Disponible apto
                      </span>
                      <span
                        className={`font-extrabold num-clean ${
                          totalAvailable > 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatQuantity(totalAvailable, product.measurement_mode, product.unit)}
                      </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-canvas border border-borderWarm">
                      <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                        Venc. FEFO próx.
                      </span>
                      <span className="font-bold text-ink-700 num-clean">
                        {product.batch_count > 0
                          ? `${formatDateCO(product.nearest_expiration)}`
                          : 'Sin lotes aptos'}
                      </span>
                    </div>
                  </div>

                  {inCart > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] text-plum-700 bg-plum-50 border border-plum-200 px-2.5 py-1 rounded-lg font-bold num-clean">
                      <PackageCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        En pedido actual: {formatQuantity(inCart, product.measurement_mode, product.unit)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-borderWarm flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-ink-500 font-bold">
                      Precio por {product.unit}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-ink-900 num-clean">
                      {formatCOP(product.unit_price)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <div className="inline-flex items-center rounded-lg border border-borderStrong bg-white/80 overflow-hidden">
                      <button
                        type="button"
                        disabled={outOfStock || currentQty <= step}
                        onClick={() => updateDraft(product, currentQty - step, maxRemaining)}
                        aria-label={`Disminuir cantidad de ${product.name}`}
                        className="p-2 hover:bg-surfaceMuted disabled:opacity-40 text-ink-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={product.measurement_mode === 'unit' ? 1 : 0.5}
                        max={maxRemaining || 0}
                        step={step}
                        disabled={outOfStock}
                        value={outOfStock ? 0 : currentQty}
                        onChange={(e) => updateDraft(product, e.target.value, maxRemaining)}
                        aria-label={`Cantidad para ${product.name}`}
                        className="w-14 text-center text-xs font-extrabold text-ink-900 bg-transparent focus:outline-none num-clean"
                      />
                      <button
                        type="button"
                        disabled={outOfStock || currentQty >= maxRemaining}
                        onClick={() => updateDraft(product, currentQty + step, maxRemaining)}
                        aria-label={`Aumentar cantidad de ${product.name}`}
                        className="p-2 hover:bg-surfaceMuted disabled:opacity-40 text-ink-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleAdd(product, maxRemaining)}
                      className="btn-press px-3.5 py-2 rounded-lg bg-plum-600 hover:bg-plum-700 disabled:bg-ink-500/30 disabled:text-ink-500 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{totalAvailable <= 0 ? 'Agotado' : maxRemaining <= 0 ? 'Tope agregado' : 'Agregar al Pedido'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
