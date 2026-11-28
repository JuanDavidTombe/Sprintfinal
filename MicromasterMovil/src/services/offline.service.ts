import AsyncStorage from '@react-native-async-storage/async-storage';

import { isApiFailure } from '@/services/api';
import { deliveryService, type DeliveryReturnInput } from '@/services/delivery.service';
import type {
  DeliveryOrder,
  DeliveryOrderItem,
  DeliveryRoute,
  IncidentType,
  PaymentMethod,
} from '@/types/models';
import { getApiErrorMessage } from '@/utils/errors';
import { toNumber } from '@/utils/format';

export type OutboxActionType =
  | 'COMPLETE_DELIVERY'
  | 'REPORT_INCIDENT'
  | 'REJECT_DELIVERY'
  | 'REGISTER_PAYMENT'
  | 'SEND_SOS';

export interface OutboxAction {
  id: string;
  type: OutboxActionType;
  orderId?: number | string;
  payload: Record<string, unknown>;
  timestamp: number;
  status: 'pending' | 'syncing' | 'failed' | 'synced';
  errorMessage?: string;
  retryCount?: number;
}

export interface CashEntry {
  id: string;
  orderId: number | string;
  clientName: string;
  amount: number;
  timestamp: number;
}

export interface SosAlert {
  id: string;
  type: 'Falla Mecánica' | 'Accidente' | 'Vía Bloqueada' | string;
  latitude: number | null;
  longitude: number | null;
  timestamp: number;
  synced: boolean;
}

const STORAGE_KEYS = {
  orders: '@micromaster/offline/orders',
  cashTally: '@micromaster/offline/cash_tally',
  cashHistory: '@micromaster/offline/cash_history',
  outbox: '@micromaster/offline/outbox',
  sos: '@micromaster/offline/sos',
  activeRoute: '@micromaster/offline/active_route',
  ownerUserId: '@micromaster/offline/owner_user_id',
};

type SyncListener = () => void;
const listeners = new Set<SyncListener>();
let syncInFlight: Promise<{ synced: number; failed: number }> | null = null;

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
    }
  });
}

function normalizeOrderItem(raw: any, orderId: number | string, index: number): DeliveryOrderItem {
  const numericId = raw?.order_item_id ?? raw?.id;
  const parsedOrderItemId =
    typeof numericId === 'number'
      ? numericId
      : /^\d+$/.test(String(numericId ?? ''))
        ? Number(numericId)
        : undefined;

  const dispatched = toNumber(raw?.quantity_dispatched);
  const ordered = toNumber(raw?.quantity_ordered ?? raw?.quantity);
  const effectiveQty = dispatched > 0 ? dispatched : ordered;
  const unitPrice = toNumber(raw?.unit_price);
  const totalPrice = toNumber(raw?.total_price ?? raw?.subtotal ?? effectiveQty * unitPrice);

  return {
    id: raw?.id ?? `${orderId}-${index + 1}`,
    order_item_id: parsedOrderItemId,
    ingredient_id: raw?.ingredient_id != null ? Number(raw.ingredient_id) : raw?.ingredient?.id,
    name: String(
      raw?.name ??
        raw?.ingredient?.name ??
        raw?.ingredient_name ??
        raw?.product_name ??
        `Producto #${index + 1}`,
    ),
    quantity: effectiveQty,
    quantity_ordered: ordered || effectiveQty,
    quantity_dispatched: dispatched,
    quantity_delivered:
      raw?.quantity_delivered != null ? toNumber(raw.quantity_delivered) : undefined,
    unit: String(raw?.unit ?? raw?.ingredient?.unit ?? 'unid'),
    unit_price: unitPrice,
    total_price: totalPrice,
    subtotal: raw?.subtotal != null ? toNumber(raw.subtotal) : totalPrice,
    ingredient: raw?.ingredient ?? null,
    rejected_quantity: raw?.rejected_quantity != null ? toNumber(raw.rejected_quantity) : 0,
    rejection_reason: raw?.rejection_reason ?? undefined,
    confirmed: Boolean(raw?.confirmed),
  };
}

function normalizeOrder(raw: any): DeliveryOrder {
  const orderId = Number(raw?.id ?? raw?.order_id ?? 0);
  const rawItems = Array.isArray(raw?.items) ? raw.items : [];
  const items = rawItems.map((it: any, index: number) => normalizeOrderItem(it, orderId, index));

  return {
    id: orderId,
    order_number: raw?.order_number ?? (orderId ? `PED-${orderId}` : undefined),
    route_id: raw?.route_id != null ? Number(raw.route_id) : (raw?.route?.id != null ? Number(raw.route.id) : null),
    driver_id: raw?.driver_id != null ? Number(raw.driver_id) : null,
    client_id: raw?.client_id != null ? Number(raw.client_id) : null,
    client_name: raw?.client?.business_name ?? raw?.client_name ?? null,
    destination: raw?.destination ?? raw?.client?.address ?? null,
    delivery_zone: raw?.delivery_zone ?? raw?.client?.delivery_zone ?? raw?.route?.delivery_zone ?? null,
    latitude: raw?.latitude != null ? Number(raw.latitude) : null,
    longitude: raw?.longitude != null ? Number(raw.longitude) : null,
    status: raw?.status,
    status_label: raw?.status_label,
    payment_method: raw?.payment_method ?? null,
    payment_status: raw?.payment_status,
    payment_status_label: raw?.payment_status_label,
    amount: raw?.amount,
    original_amount: raw?.original_amount ?? raw?.amount,
    adjusted_amount: raw?.adjusted_amount,
    received_amount: raw?.received_amount ?? null,
    change_due: raw?.change_due ?? null,
    bank_reference: raw?.bank_reference ?? null,
    route: raw?.route ?? null,
    client: raw?.client ?? null,
    items,
    pod_photo_uri: raw?.pod_photo_uri ?? null,
    pod_photo_url: raw?.pod_photo_url ?? null,
    transfer_receipt_uri: raw?.transfer_receipt_uri ?? null,
    transfer_proof_url: raw?.transfer_proof_url ?? null,
    signature_base64: raw?.signature_base64 ?? null,
    signature_url: raw?.signature_url ?? null,
    signature_captured: Boolean(raw?.signature_captured || raw?.signature_url),
  };
}

export const offlineService = {
  normalizeOrder,

  subscribe(listener: SyncListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  async getActiveRoute(): Promise<DeliveryRoute | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.activeRoute);
      if (!raw) return null;
      return JSON.parse(raw) as DeliveryRoute;
    } catch {
      return null;
    }
  },

  async saveActiveRoute(route: DeliveryRoute | null): Promise<void> {
    try {
      if (route) {
        await AsyncStorage.setItem(STORAGE_KEYS.activeRoute, JSON.stringify(route));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.activeRoute);
      }
    } catch {
    }
  },

  async clearDriverCache(options?: { clearOutbox?: boolean }): Promise<void> {
    try {
      const keysToRemove = [
        STORAGE_KEYS.orders,
        STORAGE_KEYS.cashTally,
        STORAGE_KEYS.cashHistory,
        STORAGE_KEYS.activeRoute,
      ];
      if (options?.clearOutbox) {
        keysToRemove.push(STORAGE_KEYS.outbox, STORAGE_KEYS.sos);
      }
      await Promise.all(keysToRemove.map((key) => AsyncStorage.removeItem(key)));
      notifyListeners();
    } catch {
    }
  },

  async handleUserSessionStart(userId: number | string): Promise<void> {
    try {
      const nextId = String(userId);
      const prevId = await AsyncStorage.getItem(STORAGE_KEYS.ownerUserId);
      const isDifferentUser = Boolean(prevId && prevId !== nextId);

      await this.clearDriverCache({ clearOutbox: isDifferentUser });
      await AsyncStorage.setItem(STORAGE_KEYS.ownerUserId, nextId);
    } catch {
    }
  },

  computeLiveCashTally(routeOrders: DeliveryOrder[], outbox: OutboxAction[]): number {
    const orderById = new Map<string, DeliveryOrder>();
    routeOrders.forEach((order) => {
      orderById.set(String(order.id), order);
    });

    const countedIds = new Set<string>();
    let total = 0;

    for (const order of routeOrders) {
      if (order.status === 'delivered' && order.payment_method === 'cash') {
        countedIds.add(String(order.id));
        total += toNumber(order.amount);
      }
    }

    for (const action of outbox) {
      if (action.status !== 'pending' && action.status !== 'failed' && action.status !== 'syncing') {
        continue;
      }
      if (action.type !== 'COMPLETE_DELIVERY') continue;

      const actionOrderId = String(action.orderId ?? action.payload.orderId ?? '');
      if (!actionOrderId || countedIds.has(actionOrderId) || !orderById.has(actionOrderId)) {
        continue;
      }

      if (action.payload.paymentMethod === 'cash') {
        countedIds.add(actionOrderId);
        const fallbackAmt = toNumber(orderById.get(actionOrderId)?.amount);
        total += toNumber(action.payload.recalculatedAmount ?? action.payload.receivedAmount ?? fallbackAmt);
      }
    }

    return Math.max(0, total);
  },

  async getOrders(): Promise<DeliveryOrder[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.orders);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeOrder);
    } catch {
      return [];
    }
  },

  async saveOrders(orders: DeliveryOrder[]): Promise<void> {
    try {
      const normalized = orders.map(normalizeOrder);
      const [existing, outbox] = await Promise.all([this.getOrders(), this.getOutbox()]);

      const pendingOrderIds = new Set(
        outbox
          .filter(
            (a) =>
              (a.status === 'pending' || a.status === 'failed' || a.status === 'syncing') &&
              (a.type === 'COMPLETE_DELIVERY' || a.type === 'REJECT_DELIVERY'),
          )
          .map((a) => String(a.orderId ?? a.payload.orderId ?? '')),
      );

      const merged = normalized.map((remote) => {
        if (pendingOrderIds.has(String(remote.id))) {
          const localMatch = existing.find((e) => String(e.id) === String(remote.id));
          if (localMatch) return localMatch;
        }
        return remote;
      });

      await AsyncStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(merged));
      notifyListeners();
    } catch {
    }
  },

  async getOrderById(id: number | string): Promise<DeliveryOrder | null> {
    const orders = await this.getOrders();
    const found = orders.find((o) => String(o.id) === String(id));
    return found ?? null;
  },

  async updateLocalOrder(
    id: number | string,
    patch: Partial<DeliveryOrder>,
  ): Promise<DeliveryOrder | null> {
    const orders = await this.getOrders();
    let updatedOrder: DeliveryOrder | null = null;
    const nextOrders = orders.map((o) => {
      if (String(o.id) === String(id)) {
        updatedOrder = normalizeOrder({ ...o, ...patch });
        return updatedOrder;
      }
      return o;
    });
    if (updatedOrder) {
      await AsyncStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(nextOrders));
      notifyListeners();
    }
    return updatedOrder;
  },

  async getCashTally(): Promise<number> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.cashTally);
      if (raw != null) return Number(raw) || 0;

      const orders = await this.getOrders();
      const initialCash = orders.reduce((sum, order) => {
        if (order.status === 'delivered' && order.payment_method === 'cash') {
          return sum + toNumber(order.amount);
        }
        return sum;
      }, 0);

      await AsyncStorage.setItem(STORAGE_KEYS.cashTally, String(initialCash));
      return initialCash;
    } catch {
      return 0;
    }
  },

  async addCash(amount: number, orderId: number | string, clientName: string): Promise<number> {
    try {
      const current = await this.getCashTally();
      const next = current + Math.max(0, amount);
      await AsyncStorage.setItem(STORAGE_KEYS.cashTally, String(next));

      const historyRaw = await AsyncStorage.getItem(STORAGE_KEYS.cashHistory);
      const history: CashEntry[] = historyRaw ? JSON.parse(historyRaw) : [];
      history.unshift({
        id: `cash-${Date.now()}`,
        orderId,
        clientName,
        amount,
        timestamp: Date.now(),
      });
      await AsyncStorage.setItem(STORAGE_KEYS.cashHistory, JSON.stringify(history.slice(0, 50)));

      notifyListeners();
      return next;
    } catch {
      return 0;
    }
  },

  async getOutbox(): Promise<OutboxAction[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.outbox);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as OutboxAction[]) : [];
    } catch {
      return [];
    }
  },

  async getPendingCount(): Promise<number> {
    const outbox = await this.getOutbox();
    return outbox.filter((a) => a.status === 'pending' || a.status === 'failed').length;
  },

  async enqueueAction(
    type: OutboxActionType,
    payload: Record<string, unknown>,
    orderId?: number | string,
  ): Promise<OutboxAction> {
    const action: OutboxAction = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      orderId,
      payload,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0,
    };

    const outbox = await this.getOutbox();
    outbox.push(action);
    await AsyncStorage.setItem(STORAGE_KEYS.outbox, JSON.stringify(outbox));
    notifyListeners();

    void this.syncOutbox();

    return action;
  },

  async sendSos(
    emergencyType: 'Falla Mecánica' | 'Accidente' | 'Vía Bloqueada',
    coords: { latitude: number; longitude: number } | null,
  ): Promise<void> {
    const alert: SosAlert = {
      id: `sos-${Date.now()}`,
      type: emergencyType,
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,
      timestamp: Date.now(),
      synced: false,
    };

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.sos);
      const list: SosAlert[] = raw ? JSON.parse(raw) : [];
      list.unshift(alert);
      await AsyncStorage.setItem(STORAGE_KEYS.sos, JSON.stringify(list));
    } catch {
    }

    await this.enqueueAction('SEND_SOS', {
      emergencyType,
      description: `S.O.S. Conductor: ${emergencyType}`,
      latitude: coords?.latitude ?? null,
      longitude: coords?.longitude ?? null,
      reported_at: new Date().toISOString(),
    });
  },

  async getSosAlerts(): Promise<SosAlert[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.sos);
      return raw ? (JSON.parse(raw) as SosAlert[]) : [];
    } catch {
      return [];
    }
  },

  async resolveSosAlert(id: string): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.sos);
      const list: SosAlert[] = raw ? JSON.parse(raw) : [];
      const updated = list.filter((a) => a.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.sos, JSON.stringify(updated));
      notifyListeners();
    } catch {
    }
  },

  async syncOutbox(): Promise<{ synced: number; failed: number }> {
    if (syncInFlight) {
      return syncInFlight;
    }

    syncInFlight = (async () => {
      const outbox = await this.getOutbox();
      const pending = outbox.filter((a) => a.status === 'pending' || a.status === 'failed');

      if (pending.length === 0) return { synced: 0, failed: 0 };

      let syncedCount = 0;
      let failedCount = 0;

      for (const item of pending) {
        item.status = 'syncing';
        try {
          switch (item.type) {
            case 'COMPLETE_DELIVERY': {
              const orderId = item.orderId ?? (item.payload.orderId as string | number | undefined);
              if (orderId != null) {
                const returns = Array.isArray(item.payload.returns)
                  ? (item.payload.returns as DeliveryReturnInput[])
                  : undefined;
                const result = await deliveryService.completeDelivery(orderId, {
                  payment_method: (item.payload.paymentMethod as PaymentMethod) ?? 'cash',
                  received_amount:
                    item.payload.receivedAmount !== undefined
                      ? Number(item.payload.receivedAmount)
                      : undefined,
                  reference:
                    typeof item.payload.reference === 'string'
                      ? item.payload.reference
                      : undefined,
                  client_event_id: item.id,
                  returns,
                  pod_photo_uri:
                    typeof item.payload.photoUri === 'string' ? item.payload.photoUri : null,
                  transfer_receipt_uri:
                    typeof item.payload.transferReceiptUri === 'string'
                      ? item.payload.transferReceiptUri
                      : null,
                  signature_base64:
                    typeof item.payload.signatureBase64 === 'string'
                      ? item.payload.signatureBase64
                      : null,
                });

                if (result.order) {
                  await this.updateLocalOrder(orderId, result.order);
                }
              }
              break;
            }

            case 'REJECT_DELIVERY': {
              const orderId = item.orderId ?? (item.payload.orderId as string | number | undefined);
              if (orderId != null) {
                const result = await deliveryService.rejectDelivery(orderId, {
                  reason: String(item.payload.reason ?? 'Rechazo en sitio'),
                  disposition:
                    (item.payload.disposition as 'quarantine' | 'restock' | 'waste') ??
                    'quarantine',
                  client_event_id: item.id,
                  pod_photo_uri:
                    typeof item.payload.photoUri === 'string' ? item.payload.photoUri : null,
                  latitude:
                    typeof item.payload.latitude === 'number' ? item.payload.latitude : null,
                  longitude:
                    typeof item.payload.longitude === 'number' ? item.payload.longitude : null,
                });
                if (result.order) {
                  await this.updateLocalOrder(orderId, result.order);
                }
              }
              break;
            }

            case 'SEND_SOS': {
              await deliveryService.reportSos({
                description: String(
                  item.payload.description ??
                    `S.O.S. Conductor: ${String(item.payload.emergencyType ?? 'Emergencia')}`,
                ),
                latitude:
                  typeof item.payload.latitude === 'number' ? item.payload.latitude : null,
                longitude:
                  typeof item.payload.longitude === 'number' ? item.payload.longitude : null,
              });
              break;
            }

            case 'REGISTER_PAYMENT': {
              const orderId = item.orderId ?? (item.payload.orderId as string | number | undefined);
              if (orderId != null) {
                await deliveryService.updatePayment({
                  orderId,
                  paymentMethod: (item.payload.paymentMethod as PaymentMethod) ?? 'cash',
                  receivedAmount: Number(item.payload.receivedAmount ?? 0),
                  reference:
                    typeof item.payload.reference === 'string'
                      ? item.payload.reference
                      : undefined,
                  clientEventId: item.id,
                });
              }
              break;
            }

            case 'REPORT_INCIDENT': {
              const orderId = item.orderId ?? (item.payload.orderId as string | number | undefined);
              await deliveryService.reportIncident({
                orderId: orderId ?? null,
                type: (item.payload.type as IncidentType) ?? 'OTHER',
                description: String(item.payload.description ?? ''),
                routeId: typeof item.payload.routeId === 'number' ? item.payload.routeId : null,
                latitude:
                  typeof item.payload.latitude === 'number' ? item.payload.latitude : null,
                longitude:
                  typeof item.payload.longitude === 'number' ? item.payload.longitude : null,
              });
              break;
            }
          }

          item.status = 'synced';
          item.errorMessage = undefined;
          syncedCount++;
        } catch (err: unknown) {
          const isNetworkOrServer =
            isApiFailure(err) && (err.status === 0 || err.status >= 500);
          item.status = isNetworkOrServer ? 'pending' : 'failed';
          item.retryCount = (item.retryCount ?? 0) + 1;
          item.errorMessage = getApiErrorMessage(err);
          failedCount++;
        }
      }

      const remaining = outbox.filter((a) => a.status !== 'synced');
      await AsyncStorage.setItem(STORAGE_KEYS.outbox, JSON.stringify(remaining));
      notifyListeners();

      return { synced: syncedCount, failed: failedCount };
    })();

    try {
      return await syncInFlight;
    } finally {
      syncInFlight = null;
    }
  },
};
