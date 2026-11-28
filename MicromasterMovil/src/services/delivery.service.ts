import { api } from '@/services/api';
import type {
  DeliveryIncident,
  DeliveryOrder,
  DeliveryRoute,
  IncidentSummary,
  IncidentType,
  PaymentMethod,
  RouteSummary,
} from '@/types/models';
import { pickCollection, pickObject } from '@/utils/payload';

function unwrap<T>(data: unknown, key: string): T {
  const found = pickObject(data, key);
  if (!found) throw new Error('La respuesta del servidor no incluye los datos esperados.');
  return found as unknown as T;
}

export interface DeliveryReturnInput {
  order_item_id: number;
  quantity_returned: number;
  reason?: string;
  disposition?: 'quarantine' | 'restock' | 'waste';
}

export interface CompleteDeliveryPayload {
  payment_method: PaymentMethod;
  received_amount?: number;
  reference?: string;
  client_event_id?: string;
  returns?: DeliveryReturnInput[];
  pod_photo_uri?: string | null;
  transfer_receipt_uri?: string | null;
  signature_base64?: string | null;
}

export interface RejectDeliveryPayload {
  reason: string;
  disposition?: 'quarantine' | 'restock' | 'waste';
  client_event_id?: string;
  pod_photo_uri?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

function buildImagePart(uri: string, prefix: string, orderId: number | string) {
  const cleanName = `${prefix}-${orderId}-${Date.now()}.jpg`;
  return {
    uri,
    name: cleanName,
    type: 'image/jpeg',
  };
}

export const deliveryService = {
  async getRoutes(): Promise<{ routes: DeliveryRoute[]; summary: RouteSummary }> {
    const { data } = await api.get('/delivery/routes');
    return {
      routes: pickCollection(data, 'routes') as DeliveryRoute[],
      summary: (pickObject(data, 'summary') ?? {}) as unknown as RouteSummary,
    };
  },

  async getRoute(routeId: number | string): Promise<DeliveryRoute> {
    const { data } = await api.get(`/delivery/routes/${routeId}`);
    return unwrap<DeliveryRoute>(data, 'route');
  },

  async getOrders(params?: { route_id?: number | string; status?: string }): Promise<{
    orders: DeliveryOrder[];
    summary: Record<string, number>;
  }> {
    const { data } = await api.get('/orders', { params });
    return {
      orders: pickCollection(data, 'orders') as DeliveryOrder[],
      summary: (pickObject(data, 'summary') ?? {}) as unknown as Record<string, number>,
    };
  },

  async getOrder(orderId: number | string): Promise<DeliveryOrder> {
    const { data } = await api.get(`/orders/${orderId}`);
    return unwrap<DeliveryOrder>(data, 'order');
  },

  async updatePayment(input: {
    orderId: number | string;
    paymentMethod: PaymentMethod;
    receivedAmount: number;
    reference?: string;
    clientEventId?: string;
  }): Promise<{ order: DeliveryOrder; changeDue: number; idempotentHit?: boolean }> {
    const { data } = await api.patch('/delivery/update-payment', {
      order_id: Number(input.orderId),
      payment_method: input.paymentMethod,
      received_amount: input.receivedAmount,
      reference: input.reference,
      client_event_id: input.clientEventId,
    });
    const order = unwrap<DeliveryOrder>(data, 'order');
    const changeDue =
      typeof data.change_due === 'number' ? data.change_due : Number(data.change_due ?? 0);
    return { order, changeDue, idempotentHit: Boolean(data?.idempotent_hit) };
  },

  async completeDelivery(
    orderId: number | string,
    payload: CompleteDeliveryPayload,
  ): Promise<{
    order: DeliveryOrder;
    changeDue: number;
    message: string;
    idempotentHit?: boolean;
  }> {
    const hasFiles = Boolean(payload.pod_photo_uri || payload.transfer_receipt_uri);

    if (hasFiles) {
      const formData = new FormData();
      formData.append('payment_method', payload.payment_method);
      if (payload.received_amount !== undefined) {
        formData.append('received_amount', String(payload.received_amount));
      }
      if (payload.reference) {
        formData.append('reference', payload.reference);
      }
      if (payload.client_event_id) {
        formData.append('client_event_id', payload.client_event_id);
      }
      if (payload.signature_base64 && payload.signature_base64.startsWith('data:image/')) {
        formData.append('signature_base64', payload.signature_base64);
      }
      if (payload.returns && payload.returns.length > 0) {
        formData.append('returns', JSON.stringify(payload.returns));
      }
      if (payload.pod_photo_uri) {
        formData.append('pod_photo', buildImagePart(payload.pod_photo_uri, 'pod', orderId) as any);
      }
      if (payload.transfer_receipt_uri) {
        formData.append(
          'transfer_proof',
          buildImagePart(payload.transfer_receipt_uri, 'proof', orderId) as any,
        );
      }

      const { data } = await api.post(`/driver/deliveries/${orderId}/complete`, formData);
      return {
        order: unwrap<DeliveryOrder>(data, 'order'),
        changeDue: Number(data?.change_due ?? 0),
        message: String(data?.message ?? 'Entrega registrada correctamente.'),
        idempotentHit: Boolean(data?.idempotent_hit),
      };
    }

    const body: Record<string, unknown> = {
      payment_method: payload.payment_method,
    };
    if (payload.received_amount !== undefined) body.received_amount = payload.received_amount;
    if (payload.reference) body.reference = payload.reference;
    if (payload.client_event_id) body.client_event_id = payload.client_event_id;
    if (payload.signature_base64 && payload.signature_base64.startsWith('data:image/')) {
      body.signature_base64 = payload.signature_base64;
    }
    if (payload.returns && payload.returns.length > 0) {
      body.returns = payload.returns;
    }

    const { data } = await api.post(`/driver/deliveries/${orderId}/complete`, body);
    return {
      order: unwrap<DeliveryOrder>(data, 'order'),
      changeDue: Number(data?.change_due ?? 0),
      message: String(data?.message ?? 'Entrega registrada correctamente.'),
      idempotentHit: Boolean(data?.idempotent_hit),
    };
  },

  async rejectDelivery(
    orderId: number | string,
    payload: RejectDeliveryPayload,
  ): Promise<{ order: DeliveryOrder; message: string; idempotentHit?: boolean }> {
    if (payload.pod_photo_uri) {
      const formData = new FormData();
      formData.append('reason', payload.reason);
      formData.append('disposition', payload.disposition ?? 'quarantine');
      if (payload.client_event_id) formData.append('client_event_id', payload.client_event_id);
      if (payload.latitude != null) formData.append('latitude', String(payload.latitude));
      if (payload.longitude != null) formData.append('longitude', String(payload.longitude));
      formData.append('pod_photo', buildImagePart(payload.pod_photo_uri, 'reject-pod', orderId) as any);

      const { data } = await api.post(`/driver/deliveries/${orderId}/reject`, formData);
      return {
        order: unwrap<DeliveryOrder>(data, 'order'),
        message: String(data?.message ?? 'Rechazo registrado correctamente.'),
        idempotentHit: Boolean(data?.idempotent_hit),
      };
    }

    const { data } = await api.post(`/driver/deliveries/${orderId}/reject`, {
      reason: payload.reason,
      disposition: payload.disposition ?? 'quarantine',
      client_event_id: payload.client_event_id,
      latitude: payload.latitude ?? undefined,
      longitude: payload.longitude ?? undefined,
    });

    return {
      order: unwrap<DeliveryOrder>(data, 'order'),
      message: String(data?.message ?? 'Rechazo registrado correctamente.'),
      idempotentHit: Boolean(data?.idempotent_hit),
    };
  },

  async reportSos(payload: {
    description: string;
    latitude?: number | null;
    longitude?: number | null;
  }): Promise<DeliveryIncident> {
    const { data } = await api.post('/delivery/incidents', {
      type: 'SOS_ALERT',
      order_id: null,
      description: payload.description,
      latitude: payload.latitude ?? null,
      longitude: payload.longitude ?? null,
    });
    return unwrap<DeliveryIncident>(data, 'incident');
  },

  async getIncidents(): Promise<{ incidents: DeliveryIncident[]; summary: IncidentSummary }> {
    const { data } = await api.get('/delivery/incidents');
    return {
      incidents: pickCollection(data, 'incidents') as DeliveryIncident[],
      summary: (pickObject(data, 'summary') ?? {}) as unknown as IncidentSummary,
    };
  },

  async reportIncident(input: {
    orderId?: number | string | null;
    type: IncidentType;
    description?: string;
    routeId?: number | null;
    latitude?: number | null;
    longitude?: number | null;
  }): Promise<DeliveryIncident> {
    const { data } = await api.post('/delivery/incidents', {
      order_id: input.orderId ?? null,
      type: input.type,
      description: input.description,
      route_id: input.routeId ?? undefined,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
    });
    return unwrap<DeliveryIncident>(data, 'incident');
  },

  async sendLocation(input: {
    latitude: number;
    longitude: number;
    speedKmh?: number;
  }): Promise<void> {
    await api.post('/delivery/location', {
      latitude: input.latitude,
      longitude: input.longitude,
      speed_kmh: input.speedKmh,
    });
  },
};
