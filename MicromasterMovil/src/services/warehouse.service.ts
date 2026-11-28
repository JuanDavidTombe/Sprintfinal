import { api } from '@/services/api';

export interface WarehouseHubData {
  success: boolean;
  operator: {
    name: string;
    dock: string;
    shift: string;
  };
  counts: {
    receptions: number;
    pickings: number;
    audits: number;
  };
}

export interface PickingBatchOption {
  id: number;
  batch_code: string;
  qr_code_hash?: string | null;
  storage_zone?: string | null;
  expiration_date?: string | null;
  available_quantity: number;
  unit_cost: number;
}

export interface ApprovedPickingItem {
  id: number;
  order_item_id: number;
  ingredient_id: number;
  product_name: string;
  sku?: string | null;
  quantity: number;
  quantity_ordered: number;
  quantity_dispatched: number;
  unit: string;
  location: string;
  storage_zone?: string | null;
  fefo_suggested_batch: PickingBatchOption | null;
  available_batches: PickingBatchOption[];
  ready: boolean;
}

export interface ApprovedPickingOrder {
  id: number;
  order_number: string;
  client_id?: number | null;
  customer_name: string;
  destination: string;
  delivery_zone?: string | null;
  route_id?: number | null;
  route_code?: string | null;
  driver_name: string;
  vehicle: string;
  status: string;
  amount: number;
  pallet_ready: boolean;
  items: ApprovedPickingItem[];
}

export type AuditNature = 'INSUMO' | 'PRODUCTO_TERMINADO';
export type MeasurementMode = 'WEIGHT' | 'UNIT';
export type AuditReason = 'FALTANTE' | 'AVERIA' | 'VENCIDO';

export interface AuditZone {
  id: string;
  nature: AuditNature;
  measurement_mode: MeasurementMode;
  name: string;
  batches_count: number;
  products_count: number;
  status: string;
}

export interface AuditBatch {
  id: number;
  batch_code: string;
  expiration_date?: string | null;
  expected_quantity: number;
  physical_quantity: number;
  is_quarantined?: boolean;
  storage_zone?: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'DISCREPANCY';
  discrepancy_reason?: AuditReason | null;
  notes?: string | null;
}

export interface AuditProductGroup {
  id: number;
  name: string;
  sku?: string | null;
  nature: AuditNature;
  measurement_mode: MeasurementMode;
  unit: string;
  cost_per_unit?: number;
  batches: AuditBatch[];
}

export interface UnlistedItem {
  id: number | string;
  product_name: string;
  batch_code: string;
  physical_quantity: number;
  unit: string;
  found_at: string;
}

export interface AuditPlan {
  zone_id: string;
  zone_name: string;
  nature: AuditNature;
  status: string;
  products: AuditProductGroup[];
}

export interface AdjustBatchResponse {
  success: boolean;
  batch?: unknown;
  system_stock: number;
  physical_stock: number;
  difference: number;
  loss_cost?: number;
  reason: AuditReason;
  reason_label: string;
  approval_created: boolean;
  approval_request?: unknown;
  message: string;
}

class WarehouseService {
  async getHub(): Promise<WarehouseHubData> {
    const response = await api.get<WarehouseHubData>('/warehouse/hub');
    return response.data;
  }

  async getApprovedPickingOrders(): Promise<ApprovedPickingOrder[]> {
    const response = await api.get<{ success: boolean; orders: ApprovedPickingOrder[] }>(
      '/warehouse/picking/approved-orders',
    );
    return Array.isArray(response.data?.orders) ? response.data.orders : [];
  }

  async completeOrderPicking(
    orderId: number,
    batchOverrides?: Record<number, number>,
  ): Promise<{
    success: boolean;
    message: string;
    order?: unknown;
    stock_deductions?: unknown[];
    ready_for_driver?: boolean;
  }> {
    const payload: Record<string, unknown> = {
      order_id: Number(orderId),
    };

    if (batchOverrides && Object.keys(batchOverrides).length > 0) {
      const normalizedOverrides: Record<string, number> = {};
      Object.entries(batchOverrides).forEach(([orderItemId, batchId]) => {
        normalizedOverrides[String(orderItemId)] = Number(batchId);
      });
      payload.batch_overrides = normalizedOverrides;
    }

    const response = await api.post('/warehouse/picking/complete-order', payload);
    return response.data;
  }

  async getAuditZones(nature?: AuditNature): Promise<AuditZone[]> {
    const url = nature
      ? `/warehouse/audit/zones?nature=${encodeURIComponent(nature)}`
      : '/warehouse/audit/zones';
    const response = await api.get<{ success: boolean; zones: AuditZone[] }>(url);
    return Array.isArray(response.data?.zones) ? response.data.zones : [];
  }

  async getAuditPlan(zoneId: string, nature: AuditNature = 'INSUMO'): Promise<AuditPlan> {
    const params = new URLSearchParams();
    if (zoneId && zoneId !== 'all') {
      params.set('zone_id', zoneId);
    }
    params.set('nature', nature);

    const response = await api.get<{ success: boolean; plan: AuditPlan }>(
      `/warehouse/audit/plan?${params.toString()}`,
    );
    return response.data.plan;
  }

  async confirmBatch(
    batchId: number,
  ): Promise<{ success: boolean; batch_id: number; batch_code: string; message: string; status: string }> {
    const response = await api.post('/warehouse/audit/confirm-batch', {
      batch_id: Number(batchId),
    });
    return response.data;
  }

  async adjustBatch(data: {
    batchId: number;
    physicalQuantity: number;
    reason: AuditReason;
    notes?: string;
  }): Promise<AdjustBatchResponse> {
    const response = await api.post<AdjustBatchResponse>('/warehouse/audit/adjust-batch', {
      batch_id: Number(data.batchId),
      physical_quantity: data.physicalQuantity,
      reason: data.reason,
      notes: data.notes,
    });
    return response.data;
  }

  async registerUnlisted(data: {
    ingredientId: number;
    batchCode: string;
    physicalQuantity: number;
    storageZone?: string;
    expirationDate?: string;
    supplierName?: string;
  }): Promise<{ success: boolean; message: string; batch: any }> {
    const response = await api.post('/warehouse/audit/register-unlisted', {
      ingredient_id: Number(data.ingredientId),
      batch_code: data.batchCode.trim(),
      physical_quantity: data.physicalQuantity,
      storage_zone: data.storageZone,
      expiration_date: data.expirationDate,
      supplier_name: data.supplierName,
    });
    return response.data;
  }

  async finalizeZone(zoneId: string): Promise<{ success: boolean; zone_id: string; audited_batches: number; message: string }> {
    const response = await api.post('/warehouse/audit/finalize-zone', {
      zone_id: zoneId,
    });
    return response.data;
  }
}

export const warehouseService = new WarehouseService();
