import { roleLabel } from '@/constants/roles';
import { api } from '@/services/api';

export interface FinancialKpis {
  cash_in_street: number;
  inventory_value: number;
  daily_waste_cost: number;
  routes_completed: number;
  routes_total: number;
}

export interface StockDepletionItem {
  id: string;
  name: string;
  title: string;
  message: string;
  affected_entity: string;
  trigger_reason: string;
  current_stock: number;
  criticality: 'HIGH' | 'CRITICAL' | 'EMERGENCY';
}

export interface OperationalUserItem {
  id: number;
  name: string;
  email: string;
  role?: string;
  role_label: string;
  vehicle?: string | null;
  is_active: boolean;
  phone?: string | null;
}

export interface DriverSosSignal {
  id: string;
  driver_name: string;
  title: string;
  message: string;
  affected_entity: string;
  phone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  maps_url?: string | null;
  created_at: string;
  status: 'ACTIVE' | 'RESOLVED';
}

export interface AdminDashboardData {
  kpis: FinancialKpis;
  summary: {
    pending_approvals_count: number;
    pending_users_count?: number;
    critical_alerts_count: number;
    currency: string;
    updated_at: string;
    routes_completed: number;
    routes_total: number;
  };
}

export interface ApprovalItem {
  id: string | number;
  event_type:
    | 'USER_REGISTRATION'
    | 'CREDIT_LIMIT_EXCEEDED'
    | 'HIGH_VALUE_WASTE'
    | 'INVOICE_CANCELLATION'
    | string;
  title: string;
  description: string;
  requester_name: string;
  requester_role: string;
  amount: number;
  target_client?: string;
  details: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  status_label: string;
  created_at: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  admin_comment?: string | null;
}

export interface CriticalAlertItem {
  id: string;
  type:
    | 'SOS_ALERT'
    | 'VITAL_STOCK_DEPLETED'
    | 'ROUTE_CRITICAL_DELAY'
    | 'SANITARY_QUARANTINE'
    | string;
  title: string;
  message: string;
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'EMERGENCY' | string;
  category: string;
  affected_entity: string;
  trigger_reason: string;
  latitude?: number | null;
  longitude?: number | null;
  maps_url?: string | null;
  created_at: string;
  dismissed: boolean;
}

function mapSosFromAlert(alert: CriticalAlertItem): DriverSosSignal {
  const lat = typeof alert.latitude === 'number' ? alert.latitude : null;
  const lng = typeof alert.longitude === 'number' ? alert.longitude : null;
  const mapsUrl =
    alert.maps_url ||
    (lat != null && lng != null ? `https://maps.google.com/?q=${lat},${lng}` : null);

  const driverName = alert.affected_entity
    ? alert.affected_entity.split(' · ')[0]
    : alert.title;

  return {
    id: String(alert.id),
    driver_name: driverName,
    title: alert.title,
    message: alert.message,
    affected_entity: alert.affected_entity,
    latitude: lat,
    longitude: lng,
    maps_url: mapsUrl,
    created_at: alert.created_at,
    status: alert.dismissed ? 'RESOLVED' : 'ACTIVE',
  };
}

function mapDepletionFromAlert(alert: CriticalAlertItem): StockDepletionItem {
  const cleanedName = alert.title.replace(/^Quiebre de Stock:\s*/i, '').trim() || alert.affected_entity;
  return {
    id: String(alert.id),
    name: cleanedName,
    title: alert.title,
    message: alert.message,
    affected_entity: alert.affected_entity,
    trigger_reason: alert.trigger_reason,
    current_stock: 0,
    criticality: alert.severity === 'EMERGENCY' ? 'EMERGENCY' : 'CRITICAL',
  };
}

export const adminService = {
  async getFinancialDashboard(): Promise<AdminDashboardData> {
    const { data } = await api.get('/admin/dashboard');
    const kpis = data?.kpis ?? {};
    const summary = data?.summary ?? {};

    const routesCompleted = Number(kpis.routes_completed ?? summary.routes_completed ?? 0);
    const routesTotal = Number(kpis.routes_total ?? summary.routes_total ?? 0);

    return {
      kpis: {
        cash_in_street: Number(kpis.cash_in_street ?? 0),
        inventory_value: Number(kpis.inventory_value ?? 0),
        daily_waste_cost: Number(kpis.daily_waste_cost ?? 0),
        routes_completed: routesCompleted,
        routes_total: routesTotal,
      },
      summary: {
        pending_approvals_count: Number(summary.pending_approvals_count ?? 0),
        pending_users_count: Number(summary.pending_users_count ?? 0),
        critical_alerts_count: Number(summary.critical_alerts_count ?? 0),
        currency: String(summary.currency ?? 'COP'),
        updated_at: String(summary.updated_at ?? new Date().toISOString()),
        routes_completed: routesCompleted,
        routes_total: routesTotal,
      },
    };
  },

  async getApprovals(
    statusFilter?: string,
  ): Promise<{ approvals: ApprovalItem[]; pending_count: number }> {
    const params = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : undefined;
    const { data } = await api.get('/admin/approvals', { params });
    const items = Array.isArray(data?.approvals) ? (data.approvals as ApprovalItem[]) : [];

    return {
      approvals: items.map((item) => ({ ...item, id: String(item.id) })),
      pending_count:
        typeof data?.pending_count === 'number'
          ? data.pending_count
          : items.filter((a) => a.status === 'PENDING').length,
    };
  },

  async actionApproval(
    id: string | number,
    action: 'approve' | 'reject',
    comment?: string,
  ): Promise<ApprovalItem> {
    const { data } = await api.post(`/admin/approvals/${id}/action`, { action, comment });
    if (!data?.approval) {
      throw new Error('El servidor no devolvió el registro actualizado.');
    }
    return { ...(data.approval as ApprovalItem), id: String(data.approval.id) };
  },

  async getCriticalAlerts(): Promise<{ alerts: CriticalAlertItem[]; active_count: number }> {
    const { data } = await api.get('/admin/critical-alerts');
    const items = Array.isArray(data?.alerts) ? (data.alerts as CriticalAlertItem[]) : [];

    return {
      alerts: items,
      active_count:
        typeof data?.active_count === 'number'
          ? data.active_count
          : items.filter((a) => !a.dismissed).length,
    };
  },

  async dismissCriticalAlert(id: string): Promise<void> {
    await api.patch(`/admin/critical-alerts/${encodeURIComponent(id)}/dismiss`);
  },

  async getStockDepletions(): Promise<StockDepletionItem[]> {
    const { alerts } = await this.getCriticalAlerts();
    return alerts
      .filter((a) => a.type === 'VITAL_STOCK_DEPLETED' && !a.dismissed)
      .map(mapDepletionFromAlert);
  },

  async getSosSignals(): Promise<DriverSosSignal[]> {
    const { alerts } = await this.getCriticalAlerts();
    return alerts
      .filter((a) => a.type === 'SOS_ALERT' && !a.dismissed)
      .map(mapSosFromAlert);
  },

  async resolveSosSignal(alertId: string): Promise<void> {
    await api.patch(`/admin/critical-alerts/${encodeURIComponent(alertId)}/dismiss`);
  },

  async getOperationalUsers(): Promise<OperationalUserItem[]> {
    const { data } = await api.get('/settings/users');
    const rawUsers = Array.isArray(data?.users) ? data.users : [];
    return rawUsers
      .filter((u: any) => u?.role !== 'ADMINISTRADOR')
      .map((u: any) => ({
        id: Number(u.id),
        name: String(u.name ?? ''),
        email: String(u.email ?? ''),
        role: u.role ? String(u.role) : undefined,
        role_label: String(u.role_label ?? roleLabel(u.role)),
        vehicle: u.vehicle ?? (u.role === 'OPERARIO_BODEGA' ? 'Bodega Principal' : null),
        is_active: Boolean(u.is_active),
        phone: u.phone ?? null,
      }));
  },

  async toggleUserEmergencyStatus(user: OperationalUserItem): Promise<OperationalUserItem> {
    const { data } = user.is_active
      ? await api.post(`/admin/users/${user.id}/emergency-revoke`, {
          reason: 'Suspensión inmediata desde Centro de Control Móvil',
        })
      : await api.patch(`/settings/users/${user.id}/status`);

    const u = data?.user;
    if (!u) {
      return { ...user, is_active: !user.is_active };
    }

    return {
      id: Number(u.id),
      name: String(u.name ?? user.name),
      email: String(u.email ?? user.email),
      role: u.role ? String(u.role) : user.role,
      role_label: String(u.role_label ?? roleLabel(u.role)),
      vehicle: u.vehicle ?? user.vehicle ?? null,
      is_active: Boolean(u.is_active),
      phone: u.phone ?? user.phone ?? null,
    };
  },
};
