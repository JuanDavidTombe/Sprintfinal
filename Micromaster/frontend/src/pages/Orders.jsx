import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AppIcon from '../components/AppIcon';
import { orders, delivery, clients as clientsApi, stock } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatCOP } from '../utils/currencyFormatter';
import { hasModuleAccess, can } from '../constants/roles';

const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];
const CLIENT_TYPES = [
  { value: 'restaurant', label: 'Restaurante' },
  { value: 'supermarket', label: 'Supermercado / Autoservicio' },
  { value: 'wholesaler', label: 'Mayorista / Distribuidora' },
  { value: 'cooperative', label: 'Cooperativa' },
  { value: 'other', label: 'Otro B2B' },
];
const PAYMENT_LABELS = {
  cash: 'Efectivo',
  qr: 'QR',
  transfer: 'Transferencia',
  credit: 'Crédito B2B',
};
const PAYMENT_STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  completed: 'Completado',
  refunded: 'Reembolsado',
};
const SOURCE_CHANNEL_LABELS = {
  web_admin: 'Panel Web',
  b2b_portal: 'Portal B2B',
  whatsapp: 'WhatsApp',
};

const EMPTY_CLIENT_FORM = {
  business_name: '',
  tax_id: '',
  client_type: 'restaurant',
  delivery_zone: 'Centro',
  address: '',
  phone_whatsapp: '',
  email: '',
  credit_limit: '0',
  credit_days: '0',
  is_active: true,
};

export default function Orders({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'clients'
  const [orderList, setOrderList] = useState([]);
  const [summary, setSummary] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [products, setProducts] = useState([]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [selectedOrderIds, setSelectedOrderIds] = useState(new Set());
  const [targetRouteId, setTargetRouteId] = useState('');
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [orderForm, setOrderForm] = useState({
    client_id: '',
    payment_method: 'cash',
    source_channel: 'web_admin',
    destination: '',
    delivery_zone: 'Centro',
    idempotency_key: '',
    items: [{ ingredient_id: '', quantity: '1', unit_price: '' }],
  });
  const [orderFormError, setOrderFormError] = useState(null);

  const [showClientModal, setShowClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [clientForm, setClientForm] = useState(EMPTY_CLIENT_FORM);
  const [savingClient, setSavingClient] = useState(false);

  const [showDetail, setShowDetail] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const canAccess = hasModuleAccess(role, 'orders_delivery');
  const isManager = role === 'ADMINISTRADOR' || role === 'SUPERVISOR_LOGISTICO';
  const canCreate = can(role, 'create') && isManager;
  const canUpdate = can(role, 'update') && isManager;

  const fetchOrders = useCallback(() => {
    setLoading(true);
    orders
      .list({
        status: filterStatus === 'all' ? undefined : filterStatus,
        search: search.trim() || undefined,
      })
      .then((res) => {
        setOrderList(res.data.orders || []);
        setSummary(res.data.summary || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterStatus, search]);

  const fetchClients = useCallback(() => {
    clientsApi
      .index({ search: clientSearch.trim() || undefined })
      .then((res) => setClientList(res.data.clients || []))
      .catch(() => {});
  }, [clientSearch]);

  const fetchCatalogAndRoutes = useCallback(() => {
    delivery
      .getRoutes()
      .then((res) => setRoutes(res.data.routes || []))
      .catch(() => {});

    if (isManager) {
      stock
        .getIngredientStock()
        .then((res) => {
          const today = new Date().toISOString().slice(0, 10);
          const list = (res.data.ingredients || []).map((ing) => {
            const aptStock = (ing.batches || [])
              .filter((b) => !b.is_quarantined && String(b.expiration_date || '').slice(0, 10) >= today && Number(b.quantity) > 0)
              .reduce((acc, b) => acc + Number(b.quantity || 0), 0);
            return { ...ing, available_apt: Number(aptStock.toFixed(4)) };
          });
          list.sort((a, b) => {
            if (a.item_type === 'finished_good' && b.item_type !== 'finished_good') return -1;
            if (a.item_type !== 'finished_good' && b.item_type === 'finished_good') return 1;
            return a.name.localeCompare(b.name);
          });
          setProducts(list);
        })
        .catch(() => {});
    }
  }, [isManager]);

  useEffect(() => {
    if (!canAccess) return;
    fetchOrders();
    fetchClients();
    fetchCatalogAndRoutes();
  }, [canAccess, fetchOrders, fetchClients, fetchCatalogAndRoutes]);

  const toggleSelectOrder = (id) => {
    setSelectedOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pendingVisibleOrders = useMemo(
    () => orderList.filter((o) => o.status === 'pending'),
    [orderList]
  );

  const allPendingSelected =
    pendingVisibleOrders.length > 0 && pendingVisibleOrders.every((o) => selectedOrderIds.has(o.id));

  const toggleSelectAll = () => {
    if (allPendingSelected) {
      setSelectedOrderIds(new Set());
    } else {
      setSelectedOrderIds(new Set(pendingVisibleOrders.map((o) => o.id)));
    }
  };

  const selectedTotalAmount = useMemo(() => {
    return orderList
      .filter((o) => selectedOrderIds.has(o.id))
      .reduce((acc, o) => acc + (Number(o.amount) || 0), 0);
  }, [orderList, selectedOrderIds]);

  const handleBulkRelease = async () => {
    if (selectedOrderIds.size === 0) {
      setFeedback({ type: 'error', message: 'Selecciona al menos un pedido pendiente de la bandeja.' });
      return;
    }
    if (!targetRouteId) {
      setFeedback({ type: 'error', message: 'Selecciona la ruta de despacho a la que se asignarán los pedidos.' });
      return;
    }

    setBulkProcessing(true);
    setFeedback(null);
    try {
      const res = await orders.bulkRelease({
        order_ids: Array.from(selectedOrderIds),
        route_id: parseInt(targetRouteId, 10),
      });

      setFeedback({
        type: 'success',
        message: res.data.message || `${selectedOrderIds.size} pedidos liberados exitosamente para picking.`,
      });
      setSelectedOrderIds(new Set());
      setTargetRouteId('');
      fetchOrders();
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || 'Error al liberar pedidos para picking.',
      });
    } finally {
      setBulkProcessing(false);
    }
  };

  const openNewOrderModal = () => {
    const firstClient = clientList.find((c) => c.is_active) || clientList[0];
    setOrderFormError(null);
    setOrderForm({
      client_id: firstClient ? String(firstClient.id) : '',
      payment_method: 'cash',
      source_channel: 'web_admin',
      destination: firstClient?.address || '',
      delivery_zone: firstClient?.delivery_zone || 'Centro',
      idempotency_key: `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      items: [{ ingredient_id: '', quantity: '1', unit_price: '' }],
    });
    setShowCreateOrder(true);
  };

  const handleClientSelectChange = (clientId) => {
    const chosen = clientList.find((c) => String(c.id) === String(clientId));
    setOrderForm((prev) => ({
      ...prev,
      client_id: clientId,
      destination: chosen?.address || '',
      delivery_zone: chosen?.delivery_zone || 'Centro',
    }));
  };

  const handleOrderItemChange = (idx, field, val) => {
    setOrderForm((prev) => {
      const nextItems = [...prev.items];
      const current = { ...nextItems[idx], [field]: val };
      if (field === 'ingredient_id') {
        const prod = products.find((p) => String(p.id) === String(val));
        if (prod && !current.unit_price) {
          current.unit_price = String(Math.round(Number(prod.cost_per_unit || 0) * 1.25));
        }
      }
      nextItems[idx] = current;
      return { ...prev, items: nextItems };
    });
  };

  const orderTotalPreview = useMemo(() => {
    return orderForm.items.reduce((acc, it) => {
      return acc + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0);
    }, 0);
  }, [orderForm.items]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setCreatingOrder(true);
    setOrderFormError(null);
    try {
      const payload = {
        client_id: Number(orderForm.client_id),
        payment_method: orderForm.payment_method,
        source_channel: orderForm.source_channel,
        destination: orderForm.destination,
        delivery_zone: orderForm.delivery_zone,
        idempotency_key: orderForm.idempotency_key,
        items: orderForm.items
          .filter((it) => it.ingredient_id && Number(it.quantity) > 0)
          .map((it) => ({
            ingredient_id: Number(it.ingredient_id),
            quantity: Number(it.quantity),
            unit_price: Number(it.unit_price || 0),
          })),
      };

      const res = await orders.create(payload);
      setShowCreateOrder(false);
      setFeedback({ type: 'success', message: res.data.message || 'Pedido creado correctamente.' });
      fetchOrders();
      fetchCatalogAndRoutes();
    } catch (err) {
      const d = err.response?.data;
      setOrderFormError({
        message: d?.message || 'Error al registrar el pedido. Verifica stock y campos obligatorios.',
        shortages: d?.shortages || [],
      });
    } finally {
      setCreatingOrder(false);
    }
  };

  const openClientModal = (client = null) => {
    if (client) {
      setEditingClient(client);
      setClientForm({
        business_name: client.business_name || '',
        tax_id: client.tax_id || '',
        client_type: client.client_type || 'restaurant',
        delivery_zone: client.delivery_zone || 'Centro',
        address: client.address || '',
        phone_whatsapp: client.phone_whatsapp || '',
        email: client.email || '',
        credit_limit: String(client.credit_limit ?? 0),
        credit_days: String(client.credit_days ?? 0),
        is_active: client.is_active !== false,
      });
    } else {
      setEditingClient(null);
      setClientForm(EMPTY_CLIENT_FORM);
    }
    setShowClientModal(true);
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    setSavingClient(true);
    setFeedback(null);
    try {
      const payload = {
        ...clientForm,
        credit_limit: Number(clientForm.credit_limit || 0),
        credit_days: Number(clientForm.credit_days || 0),
      };
      const res = editingClient
        ? await clientsApi.update(editingClient.id, payload)
        : await clientsApi.store(payload);

      setShowClientModal(false);
      setFeedback({ type: 'success', message: res.data.message || 'Cliente B2B guardado.' });
      fetchClients();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Error al guardar cliente B2B.',
      });
    } finally {
      setSavingClient(false);
    }
  };

  const handleAssignSingleRoute = async (order, routeId) => {
    try {
      await orders.update(order.id, { route_id: routeId ? parseInt(routeId, 10) : null });
      fetchOrders();
      if (showDetail) {
        setShowDetail((prev) => (prev ? { ...prev, route_id: routeId } : null));
      }
    } catch (e) {
      alert(e.response?.data?.message || 'No se pudo asignar la ruta');
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center">
          <div className="text-5xl text-mm-text-muted mb-4">
            <AppIcon name="lock-fill" size={44} aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-2">No tienes permisos para acceder a Pedidos</p>
          <p className="text-xs text-mm-text-muted mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  const filters = [
    { value: 'all', label: 'Toda la Demanda' },
    { value: 'pending', label: 'Pendientes por Asignar' },
    { value: 'assigned', label: 'Liberados / En Picking' },
    { value: 'in_transit', label: 'En Ruta' },
    { value: 'delivered', label: 'Entregados' },
    { value: 'cancelled', label: 'Cancelados / Rechazados' },
  ];

  const inPickingOrTransitCount = (summary?.assigned || 0) + (summary?.in_transit || 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">
              Gestión Comercial, Pedidos & Clientes B2B
            </h1>
            <TechBadge label="CONSOLIDACIÓN & RUTEO" color="plum" size="sm" />
          </div>
          <p className="text-xs text-mm-text-muted mt-0.5">
            Pedidos con detalle por SKU, validación transaccional de stock apto, asignación de zona y directorio de clientes B2B.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {canCreate && activeTab === 'orders' && (
            <button
              type="button"
              onClick={openNewOrderModal}
              className="px-4 py-2 rounded-lg text-xs font-extrabold bg-mm-primary hover:bg-mm-primary-hover text-white transition-colors flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nuevo Pedido</span>
            </button>
          )}
          {canCreate && activeTab === 'clients' && (
            <button
              type="button"
              onClick={() => openClientModal(null)}
              className="px-4 py-2 rounded-lg text-xs font-extrabold bg-mm-primary hover:bg-mm-primary-hover text-white transition-colors flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nuevo Cliente B2B</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 p-1 bg-mm-surface border border-mm-border rounded-xl w-full sm:w-auto sm:inline-flex">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'orders' ? 'bg-mm-primary text-white' : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          <AppIcon name="list-task" size={14} />
          <span>Pedidos B2B ({summary?.total || orderList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'clients' ? 'bg-mm-primary text-white' : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          <AppIcon name="people" size={14} />
          <span>Clientes B2B ({clientList.length})</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs border flex items-center justify-between gap-2 ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AppIcon name={feedback.type === 'error' ? 'exclamation-octagon' : 'check2-circle'} size={16} className="shrink-0" />
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-xs font-bold opacity-75 hover:opacity-100 shrink-0">
            Cerrar
          </button>
        </div>
      )}

      {activeTab === 'orders' ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <FreshCard
              title="Demanda Total"
              value={summary?.total || 0}
              subtitle="Pedidos históricos"
              icon="clipboard-data"
              color="slate"
            />
            <FreshCard
              title="Pendientes por Asignar"
              value={summary?.pending || 0}
              subtitle="Listos para consolidar"
              icon="hourglass-split"
              color="terracotta"
            />
            <FreshCard
              title="En Picking / Ruta"
              value={inPickingOrTransitCount}
              subtitle={`${summary?.assigned || 0} picking · ${summary?.in_transit || 0} en ruta`}
              icon="truck"
              color="plum"
            />
            <FreshCard
              title="Monto Consolidado"
              value={formatCOP(summary?.total_amount || 0, true)}
              subtitle="Pedidos activos y entregados"
              icon="cash-coin"
              color="plum"
            />
          </div>

          {selectedOrderIds.size > 0 && canUpdate && (
            <div className="bg-mm-dark-surface text-white rounded-xl p-4 border border-mm-sidebar-mid flex flex-wrap items-center justify-between gap-4 animate-slide-up">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-mm-primary text-white flex items-center justify-center font-bold text-lg shrink-0">
                  <AppIcon name="boxes" size={18} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-white">
                      {selectedOrderIds.size} {selectedOrderIds.size === 1 ? 'pedido seleccionado' : 'pedidos seleccionados'}
                    </span>
                    <span className="text-[11px] num-clean bg-white/15 border border-white/25 text-white font-bold px-2 py-0.5 rounded-full">
                      Total: {formatCOP(selectedTotalAmount, true)}
                    </span>
                  </div>
                  <p className="text-xs text-white/70 mt-0.5">
                    Consolidar en una ruta activa y liberar únicamente pedidos pendientes para picking en bodega.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={targetRouteId}
                  onChange={(e) => setTargetRouteId(e.target.value)}
                  className="bg-white/10 border border-white/25 text-white rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-mm-primary-light cursor-pointer max-w-xs"
                >
                  <option value="" className="text-slate-900">-- Seleccionar Ruta de Reparto --</option>
                  {routes
                    .filter((r) => r.status !== 'completed')
                    .map((r) => (
                      <option key={r.id} value={r.id} className="text-slate-900">
                        {r.route_code} ({r.delivery_zone}) — {r.destination} ({r.driver?.name?.split(' ')[0] || 'Sin driver'})
                      </option>
                    ))}
                </select>

                <button
                  type="button"
                  onClick={handleBulkRelease}
                  disabled={bulkProcessing || !targetRouteId}
                  className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-2 btn-press ${
                    targetRouteId && !bulkProcessing
                      ? 'bg-mm-primary hover:bg-mm-primary-hover text-white cursor-pointer'
                      : 'bg-white/15 text-white/45 cursor-not-allowed'
                  }`}
                >
                  <AppIcon name="box-seam" size={14} className={bulkProcessing ? 'animate-spin' : ''} />
                  <span>{bulkProcessing ? 'Liberando...' : 'Liberar para Picking'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedOrderIds(new Set())}
                  className="px-2.5 py-2 rounded-lg text-xs text-white/70 hover:text-white transition-colors"
                >
                  Deseleccionar
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 items-center justify-between bg-mm-surface p-3 rounded-xl border border-mm-border">
            <div className="flex flex-wrap gap-1.5 items-center">
              {filters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilterStatus(f.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    filterStatus === f.value
                      ? 'bg-mm-primary text-white'
                      : 'bg-mm-bg border border-mm-border text-mm-text-secondary hover:text-mm-text'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <AppIcon name="search" size={13} className="absolute left-3 top-2.5 text-mm-text-muted" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por cliente, zona o destino..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-mm-border bg-mm-surface text-xs w-60 sm:w-64 focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none placeholder:text-mm-text-muted"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-mm-border bg-mm-surface">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-mm-border text-[10px] font-bold uppercase tracking-wider text-mm-text-muted bg-mm-bg">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={allPendingSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded accent-mm-primary cursor-pointer"
                      title="Seleccionar todos los pedidos pendientes visibles"
                    />
                  </th>
                  <th className="py-3 px-3">Orden #</th>
                  <th className="py-3 px-3">Cliente B2B</th>
                  <th className="py-3 px-3">Zona & Destino</th>
                  <th className="py-3 px-3">Monto (COP)</th>
                  <th className="py-3 px-3">Estado Operativo</th>
                  <th className="py-3 px-3">Método de Pago</th>
                  <th className="py-3 px-3">Ruta Asignada</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mm-border/80">
                {loading && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-mm-text-muted text-xs">
                      Cargando demanda de pedidos...
                    </td>
                  </tr>
                )}

                {!loading && orderList.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-mm-text-muted text-xs">
                      No hay pedidos en este filtro. Usa &quot;+ Nuevo Pedido&quot; para registrar un pedido comercial.
                    </td>
                  </tr>
                )}

                {!loading &&
                  orderList.map((order) => {
                    const isSelected = selectedOrderIds.has(order.id);
                    const canBulkSelect = order.status === 'pending' && canUpdate;

                    return (
                      <tr
                        key={order.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-mm-primary-soft' : 'hover:bg-mm-bg bg-mm-surface'
                        }`}
                      >
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            disabled={!canBulkSelect}
                            checked={isSelected}
                            onChange={() => canBulkSelect && toggleSelectOrder(order.id)}
                            title={
                              canBulkSelect
                                ? 'Seleccionar para liberar en bloque'
                                : 'Solo pedidos pendientes pueden seleccionarse para liberación masiva'
                            }
                            className="w-4 h-4 rounded accent-mm-primary cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          />
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-xs text-mm-text whitespace-nowrap">
                          PED-{order.id}
                          {order.items?.length > 0 && (
                            <span className="block text-[10px] font-sans font-normal text-mm-text-muted">
                              {order.items.length} ítem(s)
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 font-semibold text-mm-text">
                          <div className="flex flex-col">
                            <span>{order.client?.business_name || order.client_name || 'Cliente B2B'}</span>
                            <span className="text-[10px] text-mm-text-muted font-normal">
                              Canal: {order.source_channel || 'web_admin'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-mm-text-secondary text-xs max-w-[220px]" title={order.destination}>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-mm-bg border border-mm-border text-[10px] font-bold text-mm-text-secondary mr-1">
                            {order.delivery_zone || 'Centro'}
                          </span>
                          <span className="truncate block">{order.destination}</span>
                        </td>

                        <td className="py-3 px-3 num-clean font-bold text-mm-text text-xs whitespace-nowrap">
                          {formatCOP(order.amount)}
                        </td>

                        <td className="py-3 px-3">
                          <StatusBadge status={order.status} />
                        </td>

                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <StatusBadge status={order.payment_status} />
                            <span className="text-[10px] uppercase text-mm-text-muted font-medium">
                              ({PAYMENT_LABELS[order.payment_method] || order.payment_method})
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-xs whitespace-nowrap">
                          {order.route ? (
                            <span className="font-mono font-bold text-mm-text bg-mm-bg px-2 py-0.5 rounded border border-mm-border">
                              {order.route.route_code}
                            </span>
                          ) : (
                            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-semibold border border-amber-200">
                              Sin ruta
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setShowDetail(order)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-mm-bg hover:bg-mm-surface-hover border border-mm-border text-mm-text-secondary transition-colors"
                          >
                            Auditar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="bg-mm-surface rounded-xl border border-mm-border p-3.5 flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-mm-text-muted">
              Maestro comercial de clientes B2B con zona fija, WhatsApp de notificación y condiciones de crédito.
            </p>
            <div className="relative">
              <AppIcon name="search" size={13} className="absolute left-3 top-2.5 text-mm-text-muted" />
              <input
                type="text"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                placeholder="Buscar cliente, NIT o WhatsApp..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-mm-border bg-mm-surface text-xs w-60 sm:w-64 outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-mm-border bg-mm-surface">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-mm-bg border-b border-mm-border uppercase text-[10px] font-bold text-mm-text-muted">
                  <th className="py-3 px-3">Razón Social</th>
                  <th className="py-3 px-3">NIT / Tax ID</th>
                  <th className="py-3 px-3">Zona Fija</th>
                  <th className="py-3 px-3">Dirección</th>
                  <th className="py-3 px-3">WhatsApp</th>
                  <th className="py-3 px-3">Cupo Crédito</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mm-border/80">
                {clientList.map((c) => (
                  <tr key={c.id} className="hover:bg-mm-bg">
                    <td className="py-3 px-3 font-bold text-mm-text">
                      {c.business_name}
                      <span className="block text-[10px] font-normal text-mm-text-muted uppercase">{c.client_type}</span>
                    </td>
                    <td className="py-3 px-3 num-clean font-medium text-mm-text-secondary">{c.tax_id || '—'}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-mm-bg font-bold text-mm-text-secondary border border-mm-border">
                        {c.delivery_zone}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-mm-text-secondary max-w-xs truncate">{c.address}</td>
                    <td className="py-3 px-3 num-clean text-mm-text-secondary">{c.phone_whatsapp || '—'}</td>
                    <td className="py-3 px-3 num-clean font-semibold text-mm-text whitespace-nowrap">
                      {formatCOP(c.credit_limit || 0, true)}
                      <span className="block text-[10px] text-mm-text-muted">{c.credit_days || 0} días</span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          c.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-mm-text-secondary border-slate-200'
                        }`}
                      >
                        {c.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {canUpdate && (
                        <button
                          type="button"
                          onClick={() => openClientModal(c)}
                          className="px-2.5 py-1 rounded-lg bg-mm-bg hover:bg-slate-100 border border-mm-border text-mm-text-secondary font-semibold"
                        >
                          Editar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={showCreateOrder}
        onClose={() => setShowCreateOrder(false)}
        title="Nuevo Pedido Comercial B2B"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowCreateOrder(false)}
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="new-order-form"
              disabled={creatingOrder || !orderForm.client_id}
              className="px-4 py-2 rounded-lg text-sm font-extrabold bg-mm-primary text-white hover:bg-mm-primary-hover disabled:opacity-50 btn-press"
            >
              {creatingOrder ? 'Validando Stock y Guardando...' : 'Crear Pedido'}
            </button>
          </>
        }
      >
        <form id="new-order-form" onSubmit={handleCreateOrder} className="space-y-4">
          {orderFormError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1">
              <p className="font-bold">{orderFormError.message}</p>
              {orderFormError.shortages?.map((s) => (
                <p key={s.ingredient_id} className="num-clean font-medium">
                  • {s.name}: req. {s.required} {s.unit}, apto disponible {s.available} {s.unit} (falta {s.shortage})
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Cliente B2B *</label>
              <select
                required
                value={orderForm.client_id}
                onChange={(e) => handleClientSelectChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-mm-border text-xs font-semibold bg-mm-surface focus:border-mm-primary outline-none"
              >
                <option value="">Seleccione un cliente...</option>
                {clientList.filter((c) => c.is_active).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.business_name} (Zona {c.delivery_zone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Método de Pago</label>
              <select
                value={orderForm.payment_method}
                onChange={(e) => setOrderForm((p) => ({ ...p, payment_method: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-mm-border text-xs font-semibold bg-mm-surface focus:border-mm-primary outline-none"
              >
                <option value="cash">Efectivo contra entrega</option>
                <option value="qr">Pago QR</option>
                <option value="transfer">Transferencia Bancaria</option>
                <option value="credit">Crédito Comercial B2B</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Zona Automática</label>
              <select
                value={orderForm.delivery_zone}
                onChange={(e) => setOrderForm((p) => ({ ...p, delivery_zone: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-mm-border text-xs font-semibold bg-mm-surface focus:border-mm-primary outline-none"
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Canal de Origen</label>
              <select
                value={orderForm.source_channel}
                onChange={(e) => setOrderForm((p) => ({ ...p, source_channel: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-mm-border text-xs font-semibold bg-mm-surface focus:border-mm-primary outline-none"
              >
                <option value="web_admin">Panel Web Interno</option>
                <option value="b2b_portal">Portal B2B</option>
                <option value="whatsapp">WhatsApp Comercial</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Dirección de Entrega</label>
              <input
                type="text"
                required
                value={orderForm.destination}
                onChange={(e) => setOrderForm((p) => ({ ...p, destination: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-mm-border pt-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase text-mm-text-secondary">Líneas de Producto Terminado / SKU</label>
              <button
                type="button"
                onClick={() =>
                  setOrderForm((p) => ({
                    ...p,
                    items: [...p.items, { ingredient_id: '', quantity: '1', unit_price: '' }],
                  }))
                }
                className="text-xs font-bold text-mm-primary hover:underline shrink-0"
              >
                + Agregar Línea
              </button>
            </div>

            {orderForm.items.map((item, idx) => {
              const selectedProd = products.find((p) => String(p.id) === String(item.ingredient_id));
              const qtyNum = Number(item.quantity || 0);
              const stockExceeded = selectedProd && qtyNum > selectedProd.available_apt;

              return (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-mm-bg p-2.5 rounded-lg border border-mm-border">
                  <div className="sm:col-span-5">
                    <select
                      required
                      value={item.ingredient_id}
                      onChange={(e) => handleOrderItemChange(idx, 'ingredient_id', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-mm-border text-xs bg-mm-surface"
                    >
                      <option value="">Producto / SKU...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          [{p.sku || `ID-${p.id}`}] {p.name} (Apto: {p.available_apt} {p.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={item.quantity}
                      onChange={(e) => handleOrderItemChange(idx, 'quantity', e.target.value)}
                      placeholder="Cantidad"
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs num-clean font-semibold ${
                        stockExceeded ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-mm-border bg-mm-surface'
                      }`}
                    />
                    {selectedProd && (
                      <span className={`text-[10px] num-clean ${stockExceeded ? 'text-rose-600 font-bold' : 'text-mm-text-muted'}`}>
                        Disp: {selectedProd.available_apt} {selectedProd.unit}
                      </span>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={item.unit_price}
                      onChange={(e) => handleOrderItemChange(idx, 'unit_price', e.target.value)}
                      placeholder="Precio COP"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-mm-border text-xs num-clean font-semibold bg-mm-surface"
                    />
                  </div>

                  <div className="sm:col-span-1 text-right">
                    {orderForm.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setOrderForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))
                        }
                        className="text-rose-500 hover:text-rose-700 text-xs font-bold px-2 py-1"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end items-center gap-2 pt-2 text-sm font-extrabold text-mm-text">
              <span>Total Calculado:</span>
              <span className="num-clean font-bold text-base bg-mm-primary-soft text-mm-primary-hover px-3 py-1 rounded-lg border border-mm-primary-border">
                {formatCOP(orderTotalPreview, true)}
              </span>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showClientModal}
        onClose={() => setShowClientModal(false)}
        title={editingClient ? `Editar Cliente: ${editingClient.business_name}` : 'Nuevo Cliente B2B'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowClientModal(false)}
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="client-form"
              disabled={savingClient}
              className="px-4 py-2 rounded-lg text-sm font-extrabold bg-mm-primary text-white hover:bg-mm-primary-hover disabled:opacity-50 btn-press"
            >
              {savingClient ? 'Guardando...' : 'Guardar Cliente'}
            </button>
          </>
        }
      >
        <form id="client-form" onSubmit={handleSaveClient} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Razón Social *</label>
            <input
              type="text"
              required
              value={clientForm.business_name}
              onChange={(e) => setClientForm((p) => ({ ...p, business_name: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">NIT / Tax ID</label>
            <input
              type="text"
              value={clientForm.tax_id}
              onChange={(e) => setClientForm((p) => ({ ...p, tax_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs num-clean focus:border-mm-primary outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Tipo de Cliente</label>
            <select
              value={clientForm.client_type}
              onChange={(e) => setClientForm((p) => ({ ...p, client_type: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs bg-mm-surface focus:border-mm-primary outline-none"
            >
              {CLIENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Zona Fija *</label>
            <select
              value={clientForm.delivery_zone}
              onChange={(e) => setClientForm((p) => ({ ...p, delivery_zone: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs bg-mm-surface font-semibold focus:border-mm-primary outline-none"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Teléfono WhatsApp</label>
            <input
              type="text"
              value={clientForm.phone_whatsapp}
              onChange={(e) => setClientForm((p) => ({ ...p, phone_whatsapp: e.target.value }))}
              placeholder="+57 300 000 0000"
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs num-clean focus:border-mm-primary outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Dirección de Entrega *</label>
            <input
              type="text"
              required
              value={clientForm.address}
              onChange={(e) => setClientForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Correo Electrónico</label>
            <input
              type="email"
              value={clientForm.email}
              onChange={(e) => setClientForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs focus:border-mm-primary outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Cupo Crédito COP</label>
              <input
                type="number"
                min="0"
                value={clientForm.credit_limit}
                onChange={(e) => setClientForm((p) => ({ ...p, credit_limit: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs num-clean font-semibold focus:border-mm-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-mm-text-muted block mb-1">Días Plazo</label>
              <input
                type="number"
                min="0"
                value={clientForm.credit_days}
                onChange={(e) => setClientForm((p) => ({ ...p, credit_days: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-mm-border text-xs num-clean font-semibold focus:border-mm-primary outline-none"
              />
            </div>
          </div>

          <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-mm-text-secondary pt-1">
            <input
              type="checkbox"
              checked={clientForm.is_active}
              onChange={(e) => setClientForm((p) => ({ ...p, is_active: e.target.checked }))}
              className="accent-mm-primary"
            />
            <span>Cliente activo para despachos B2B</span>
          </label>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDetail}
        onClose={() => setShowDetail(null)}
        title={showDetail ? `Auditoría Pedido #PED-${showDetail.id}` : ''}
        maxWidth="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setShowDetail(null)}
            className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        }
      >
        {showDetail && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="bg-mm-bg rounded-xl p-3.5 border border-mm-border">
                <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold">Cliente B2B</p>
                <p className="font-bold text-mm-text text-sm mt-0.5 break-words">{showDetail.client?.business_name || showDetail.client_name || '—'}</p>
              </div>
              <div className="bg-mm-bg rounded-xl p-3.5 border border-mm-border">
                <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold">Monto Liquidado</p>
                <p className="font-bold text-mm-text num-clean text-sm mt-0.5">
                  {formatCOP(showDetail.amount, true)}
                </p>
              </div>
              <div className="bg-mm-bg rounded-xl p-3.5 border border-mm-border sm:col-span-2">
                <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold">Zona y Dirección</p>
                <p className="font-semibold text-mm-text text-xs mt-0.5 break-words">
                  Zona {showDetail.delivery_zone || 'Centro'} · {showDetail.destination}
                </p>
              </div>
              <div className="bg-mm-bg rounded-xl p-3.5 border border-mm-border">
                <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold mb-1">Estado de Entrega</p>
                <StatusBadge status={showDetail.status} />
              </div>
              <div className="bg-mm-bg rounded-xl p-3.5 border border-mm-border">
                <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold mb-1">Pago ({PAYMENT_LABELS[showDetail.payment_method] || showDetail.payment_method})</p>
                <StatusBadge status={showDetail.payment_status} />
              </div>

              {(showDetail.items || []).length > 0 && (
                <div className="sm:col-span-2 bg-mm-surface rounded-xl border border-mm-border p-3 space-y-2">
                  <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold">Detalle de Ítems & Lotes Despachados</p>
                  {showDetail.items.map((it) => (
                    <div key={it.id} className="text-xs border-b last:border-b-0 border-mm-border/70 pb-1.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-mm-text">{it.ingredient?.name || `SKU #${it.ingredient_id}`}</p>
                        <p className="text-[11px] text-mm-text-muted num-clean font-medium">
                          Ord: {it.quantity_ordered} · Desp: {it.quantity_dispatched} · Ent: {it.quantity_delivered} {it.ingredient?.unit}
                        </p>
                        {it.lots?.length > 0 && (
                          <p className="text-[10px] text-mm-primary font-mono">
                            Lotes: {it.lots.map((l) => `${l.batch?.batch_code || l.batch_id} (${l.quantity_dispatched})`).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="num-clean font-bold text-mm-text shrink-0">{formatCOP(it.subtotal, true)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-mm-dark-surface text-white rounded-xl p-3.5 sm:col-span-2 flex items-center justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/60 font-semibold">Canal de Origen & Recaudo</p>
                  <p className="text-sm font-bold text-mm-primary-border mt-0.5">
                    {PAYMENT_STATUS_LABELS[showDetail.payment_status] || showDetail.payment_status || 'Pendiente'} · {PAYMENT_LABELS[showDetail.payment_method] || showDetail.payment_method || 'Por liquidar'}
                  </p>
                </div>
                <span className="text-[10px] text-white/85 bg-white/10 px-2.5 py-1 rounded-md font-semibold shrink-0">
                  {SOURCE_CHANNEL_LABELS[showDetail.source_channel] || showDetail.source_channel || 'Panel Web'}
                </span>
              </div>
            </div>

            {canUpdate && showDetail.status !== 'delivered' && showDetail.status !== 'cancelled' && (
              <div className="pt-2 border-t border-mm-border space-y-2">
                <label className="text-xs uppercase tracking-wider text-mm-text-secondary font-bold block">
                  Reasignar Ruta de Reparto
                </label>
                <select
                  value={showDetail.route_id || ''}
                  onChange={(e) => handleAssignSingleRoute(showDetail, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-xs font-semibold focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                >
                  <option value="">Sin ruta asignada (Demanda pendiente)</option>
                  {routes
                    .filter((r) => r.status !== 'completed')
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.route_code} ({r.delivery_zone}) — {r.destination} ({r.driver?.name || 'Sin driver'})
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
