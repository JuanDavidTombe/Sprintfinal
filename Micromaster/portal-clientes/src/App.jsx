import React, { useCallback, useEffect, useRef, useState } from 'react';
import HeaderBar from './components/HeaderBar';
import CatalogSection from './components/CatalogSection';
import OrderSummaryPanel from './components/OrderSummaryPanel';
import ReceiptModal from './components/ReceiptModal';
import B2bAssistantDrawer from './components/B2bAssistantDrawer';
import { b2bPortal } from './services/api';
import { ZONES, generateIdempotencyKey } from './utils/format';

const INITIAL_FORM = {
  business_name: '',
  tax_id: '',
  phone_whatsapp: '',
  delivery_zone: 'Centro',
  destination: '',
  payment_method: 'cash',
};

function extractApiError(err, fallback) {
  const data = err?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  return fallback;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Parrilla y Ahumados', 'Cocidos y Tajables']);
  const [zones, setZones] = useState(ZONES);
  const [company, setCompany] = useState(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [lookupInput, setLookupInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState('');
  const [foundClient, setFoundClient] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [mobileOrderOpen, setMobileOrderOpen] = useState(false);

  const summaryRef = useRef(null);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError('');
    try {
      const res = await b2bPortal.getCatalog();
      const data = res.data || {};
      const nextProducts = Array.isArray(data.products) ? data.products : [];
      setProducts(nextProducts);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.zones) && data.zones.length > 0) {
        setZones(data.zones);
      }
      if (data.company) setCompany(data.company);

      // Sincroniza stock disponible en carrito por si cambió en planta
      const byId = nextProducts.reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {});
      setCartItems((prev) =>
        prev
          .map((entry) => {
            const fresh = byId[entry.product.id];
            if (!fresh || Number(fresh.available_stock) <= 0) return null;
            return {
              product: fresh,
              quantity: Math.min(Number(entry.quantity), Number(fresh.available_stock)),
            };
          })
          .filter(Boolean)
      );
    } catch (err) {
      setCatalogError(
        extractApiError(err, 'No se pudo cargar el catálogo desde la planta. Verifica la conexión con el servidor.')
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleLookupClient = async () => {
    const clean = lookupInput.trim();
    if (clean.length < 3) return;
    setLookupLoading(true);
    setLookupMessage('');
    setSubmitError('');
    try {
      const res = await b2bPortal.lookupClient(clean);
      const data = res.data || {};
      if (data.found && data.client) {
        setFoundClient(data.client);
        setLookupMessage('');
        setForm((prev) => ({
          ...prev,
          business_name: data.client.business_name || '',
          tax_id: data.client.tax_id || '',
          phone_whatsapp: data.client.phone_whatsapp || '',
          delivery_zone: data.client.delivery_zone || 'Centro',
          destination: data.client.address || '',
        }));
      } else {
        setFoundClient(null);
        setLookupMessage(
          data.message || 'Cliente no registrado. Completa los datos de entrega para registrarlo con el pedido.'
        );
      }
    } catch (err) {
      setFoundClient(null);
      setLookupMessage(extractApiError(err, 'No se pudo consultar el cliente en este momento.'));
    } finally {
      setLookupLoading(false);
    }
  };

  const handleClearClient = () => {
    setFoundClient(null);
    setLookupInput('');
    setLookupMessage('');
    setSubmitError('');
    setForm((prev) => ({
      ...INITIAL_FORM,
      payment_method: prev.payment_method === 'credit' ? 'cash' : prev.payment_method,
    }));
  };

  const handleAddItem = (product, qtyToAdd) => {
    setSubmitError('');
    const maxAvail = Number(product.available_stock || 0);
    if (maxAvail <= 0 || qtyToAdd <= 0) return;

    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx === -1) {
        const clamped = Math.min(qtyToAdd, maxAvail);
        return [...prev, { product, quantity: Math.round(clamped * 10000) / 10000 }];
      }
      const next = [...prev];
      const combined = Math.min(Number(next[idx].quantity) + Number(qtyToAdd), maxAvail);
      next[idx] = { product, quantity: Math.round(combined * 10000) / 10000 };
      return next;
    });
  };

  const handleUpdateQuantity = (ingredientId, rawNext) => {
    setSubmitError('');
    setCartItems((prev) =>
      prev.map((entry) => {
        if (entry.product.id !== ingredientId) return entry;
        const maxQty = Number(entry.product.available_stock || 0);
        let qty = Number(rawNext);
        if (!Number.isFinite(qty)) qty = entry.product.measurement_mode === 'unit' ? 1 : 0.5;
        if (entry.product.measurement_mode === 'unit') {
          qty = Math.max(1, Math.round(qty));
        } else {
          qty = Math.max(0.5, Math.round(qty * 100) / 100);
        }
        if (qty > maxQty) qty = maxQty;
        return { ...entry, quantity: qty };
      })
    );
  };

  const handleRemoveItem = (ingredientId) => {
    setSubmitError('');
    setCartItems((prev) => prev.filter((entry) => entry.product.id !== ingredientId));
  };

  const handleClearCart = () => {
    setSubmitError('');
    setCartItems([]);
  };

  const handleFormChange = (field, value) => {
    setSubmitError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitOrder = async () => {
    if (cartItems.length === 0 || submitting) return;
    setSubmitting(true);
    setSubmitError('');

    const payload = {
      idempotency_key: idempotencyKey,
      client_id: foundClient?.id || null,
      business_name: foundClient ? foundClient.business_name : form.business_name.trim(),
      tax_id: (foundClient ? foundClient.tax_id : form.tax_id.trim()) || null,
      phone_whatsapp: (foundClient ? foundClient.phone_whatsapp : form.phone_whatsapp.trim()) || null,
      delivery_zone: form.delivery_zone,
      destination: form.destination.trim(),
      payment_method: form.payment_method,
      items: cartItems.map((entry) => ({
        ingredient_id: entry.product.id,
        quantity: entry.quantity,
      })),
    };

    try {
      const res = await b2bPortal.createOrder(payload);
      setReceipt(res.data);
      setCartItems([]);
      setMobileOrderOpen(false);
      await loadCatalog();
    } catch (err) {
      setSubmitError(
        extractApiError(err, 'No fue posible confirmar el pedido. Revisa los datos e intenta nuevamente.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewOrder = () => {
    setReceipt(null);
    setSubmitError('');
    setIdempotencyKey(generateIdempotencyKey());
    loadCatalog();
  };

  const handleApplyOrderDraft = (payload) => {
    const draftItems = Array.isArray(payload?.items) ? payload.items : [];
    if (draftItems.length === 0) return;

    const byId = products.reduce((acc, p) => {
      acc[p.id] = p;
      return acc;
    }, {});

    setCartItems((prev) => {
      const next = [...prev];
      for (const draft of draftItems) {
        const product = byId[draft.ingredient_id] || {
          id: draft.ingredient_id,
          sku: draft.sku,
          name: draft.name,
          category: draft.category,
          unit: draft.unit,
          measurement_mode: draft.measurement_mode,
          unit_price: draft.unit_price,
          available_stock: draft.available_stock,
        };
        const maxAvail = Number(product.available_stock || draft.available_stock || 0);
        if (maxAvail <= 0) continue;

        const qty = Math.min(Number(draft.quantity || 0), maxAvail);
        if (qty <= 0) continue;

        const existingIdx = next.findIndex((item) => item.product.id === product.id);
        if (existingIdx === -1) {
          next.push({ product, quantity: Math.round(qty * 10000) / 10000 });
        } else {
          next[existingIdx] = {
            product,
            quantity: Math.min(
              Math.round((Number(next[existingIdx].quantity) + qty) * 10000) / 10000,
              maxAvail
            ),
          };
        }
      }
      return next;
    });

    if (payload.client && !foundClient) {
      setFoundClient(payload.client);
      setLookupInput(payload.client.tax_id || payload.client.phone_whatsapp || '');
      setLookupMessage('');
      setForm((prev) => ({
        ...prev,
        business_name: payload.client.business_name || '',
        tax_id: payload.client.tax_id || '',
        phone_whatsapp: payload.client.phone_whatsapp || '',
        delivery_zone: payload.client.delivery_zone || 'Centro',
        destination: payload.client.address || '',
      }));
    }

    setSubmitError('');
  };

  const handleOpenOrder = () => {
    if (window.innerWidth < 1024) {
      setMobileOrderOpen(true);
    } else {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.product.unit_price || 0),
    0
  );

  return (
    <div className="min-h-dvh bg-canvas text-ink-900 flex flex-col">
      <HeaderBar
        company={company}
        lookupInput={lookupInput}
        onLookupInputChange={setLookupInput}
        onLookupSubmit={handleLookupClient}
        lookupLoading={lookupLoading}
        lookupMessage={lookupMessage}
        foundClient={foundClient}
        onClearClient={handleClearClient}
        cartCount={cartItems.length}
        cartTotal={cartTotal}
        onOpenOrder={handleOpenOrder}
      />

      <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 xl:col-span-8 min-w-0">
          <CatalogSection
            products={products}
            categories={categories}
            loading={loadingCatalog}
            error={catalogError}
            onReload={loadCatalog}
            cartItems={cartItems}
            onAddItem={handleAddItem}
          />
        </div>

        <div ref={summaryRef} className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-4 min-w-0">
          <OrderSummaryPanel
            items={cartItems}
            zones={zones}
            foundClient={foundClient}
            form={form}
            onFormChange={handleFormChange}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onSubmit={handleSubmitOrder}
            submitting={submitting}
            submitError={submitError}
          />
        </div>
      </main>

      {mobileOrderOpen && (
        <div className="fixed inset-0 z-40 lg:hidden bg-petroleum-950/60 flex items-end sm:items-center justify-center p-2 sm:p-4 no-print">
          <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-xl">
            <OrderSummaryPanel
              items={cartItems}
              zones={zones}
              foundClient={foundClient}
              form={form}
              onFormChange={handleFormChange}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onSubmit={handleSubmitOrder}
              submitting={submitting}
              submitError={submitError}
              onCloseMobile={() => setMobileOrderOpen(false)}
            />
          </div>
        </div>
      )}

      <ReceiptModal receipt={receipt} company={company} onNewOrder={handleNewOrder} />

      <B2bAssistantDrawer
        clientIdentifier={lookupInput}
        foundClient={foundClient}
        onApplyOrderDraft={handleApplyOrderDraft}
      />

      <footer className="border-t border-borderWarm bg-surface py-3 px-4 text-center text-[11px] text-ink-500 no-print">
        MicroMaster · Portal de Pedidos Mayoristas B2B · Popayán, Cauca · Trazabilidad INVIMA & Lotes FEFO
      </footer>
    </div>
  );
}
