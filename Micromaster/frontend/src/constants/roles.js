export const WEB_ROLES = [
  'ADMINISTRADOR',
  'SUPERVISOR_LOGISTICO',
  'SUPERVISOR_PRODUCCION',
  'CONTADOR',
];

export const MOBILE_ONLY_ROLES = [
  'OPERARIO_BODEGA',
  'TRANSPORTISTA',
];

const ROLE_PERMISSIONS = {
  ADMINISTRADOR: {
    channel: 'web',
    modules: ['dashboard', 'inventory_stock', 'recipes_production', 'orders_delivery', 'reports_simulations', 'administration'],
    read_modules: [],
    can: ['create', 'read', 'update', 'delete', 'download'],
    abilities: ['*', 'quality.release', 'quality.recall', 'admin.emergency_revoke', 'admin.audit_logs', 'cash.close', 'cash.read'],
  },
  SUPERVISOR_LOGISTICO: {
    channel: 'web',
    modules: ['inventory_stock', 'orders_delivery'],
    read_modules: [],
    can: ['create', 'read', 'update'],
    abilities: [
      'suppliers.*',
      'purchase_orders.*',
      'inventory.read',
      'inventory.receive',
      'inventory.quarantine',
      'inventory.adjust',
      'clients.create',
      'clients.read',
      'clients.update',
      'orders.create',
      'orders.read',
      'orders.update',
      'orders.consolidate',
      'routes.*',
      'picking.execute',
      'returns.record',
      'cash.close',
      'cash.read',
      'traceability.read',
    ],
  },
  SUPERVISOR_PRODUCCION: {
    channel: 'web',
    modules: ['recipes_production'],
    read_modules: ['inventory_stock'],
    can: ['create', 'read', 'update'],
    abilities: [
      'recipes.create',
      'recipes.read',
      'recipes.update',
      'recipes.deactivate',
      'production.create',
      'production.read',
      'production.close',
      'inventory.read',
      'traceability.read',
    ],
  },
  CONTADOR: {
    channel: 'web',
    modules: ['reports_simulations'],
    read_modules: [],
    can: ['read', 'download'],
    abilities: [
      'reports.*',
      'inventory.read',
      'inventory.snapshot',
      'bank.reconcile',
      'cash.close',
      'cash.read',
      'clients.read',
      'clients.credit',
      'traceability.read',
    ],
  },
  OPERARIO_BODEGA: {
    channel: 'mobile',
    modules: [],
    read_modules: [],
    can: ['create', 'read', 'update'],
    abilities: ['warehouse.picking', 'warehouse.audit'],
  },
  TRANSPORTISTA: {
    channel: 'mobile',
    modules: ['orders_delivery'],
    read_modules: [],
    can: ['create', 'read', 'update'],
    abilities: ['driver.routes', 'driver.deliveries', 'driver.incidents'],
  },
};

const ROLE_LABELS = {
  ADMINISTRADOR: 'Administrador',
  SUPERVISOR_LOGISTICO: 'Supervisor Logístico',
  SUPERVISOR_PRODUCCION: 'Supervisor Producción',
  CONTADOR: 'Contador',
  OPERARIO_BODEGA: 'Operario de Bodega (Móvil)',
  TRANSPORTISTA: 'Transportista (Móvil)',
};

export const REGISTRABLE_ROLES = [
  {
    value: 'SUPERVISOR_LOGISTICO',
    label: 'Supervisor Logístico',
    description: 'Proveedores, inventario, pedidos, picking y rutas por zona',
  },
  {
    value: 'SUPERVISOR_PRODUCCION',
    label: 'Supervisor de Producción',
    description: 'Recetas BOM, tandas WIP y cierre de balance de masas',
  },
  {
    value: 'CONTADOR',
    label: 'Contador',
    description: 'Reportes, conciliación bancaria, cierre de caja y valorización',
  },
  {
    value: 'OPERARIO_BODEGA',
    label: 'Operario de Bodega (Solo Móvil)',
    description: 'Alistamiento FEFO y conteo físico en piso desde app móvil',
  },
  {
    value: 'TRANSPORTISTA',
    label: 'Transportista / Conductor (Solo Móvil)',
    description: 'Entregas en ruta, cobros POD e incidencias desde app móvil',
  },
];

export const REGISTRATION_STATUS = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  REJECTED: 'REJECTED',
};

export const REGISTRATION_STATUS_META = {
  PENDING: { label: 'Pendiente', badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  ACTIVE: { label: 'Activo', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  REJECTED: { label: 'Rechazado', badge: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
};

export const NAV_ITEMS = [
  { id: '01', label: 'INICIO', icon: 'speedometer2', path: '/', module: 'dashboard', section: 'principal', description: 'KPIs y estado general' },
  { id: '02', label: 'INVENTARIO & STOCK', icon: 'box-seam', path: '/stock', module: 'inventory_stock', section: 'operacion', description: 'Lotes FEFO, proveedor y QR' },
  { id: '03', label: 'RECETAS & PRODUCCIÓN', icon: 'gear', path: '/cost', module: 'recipes_production', section: 'operacion', description: 'Recetas BOM, WIP y masas' },
  { id: '04', label: 'PEDIDOS & ENTREGAS', icon: 'list-task', path: '/orders', altPaths: ['/delivery'], module: 'orders_delivery', section: 'operacion', description: 'Órdenes, rutas y liquidación' },
  { id: '05', label: 'REPORTES & FINANZAS', icon: 'bar-chart-line', path: '/reports', module: 'reports_simulations', section: 'analisis', description: 'Exportación, caja y conciliación' },
  { id: '06', label: 'ADMINISTRACIÓN', icon: 'sliders', path: '/settings', module: 'administration', section: 'analisis', description: 'RBAC, auditoría y sistema' },
];

function permsFor(role) {
  return ROLE_PERMISSIONS[role] || { modules: [], read_modules: [], can: [], abilities: [] };
}

export function isMobileOnlyRole(role) {
  return MOBILE_ONLY_ROLES.includes(role);
}

export function getModules(role) {
  return permsFor(role).modules;
}

export function getReadModules(role) {
  return permsFor(role).read_modules;
}

export function getVisibleNavItems(role) {
  const allowed = permsFor(role).modules;
  return NAV_ITEMS.filter((item) => allowed.includes(item.module));
}

export function getDefaultRoute(role) {
  const moduleMap = {
    ADMINISTRADOR: '/',
    SUPERVISOR_LOGISTICO: '/stock',
    SUPERVISOR_PRODUCCION: '/cost',
    CONTADOR: '/reports',
  };
  return moduleMap[role] || '/login';
}

export function hasModuleAccess(role, module) {
  return permsFor(role).modules.includes(module);
}

export function hasReadAccess(role, module) {
  const p = permsFor(role);
  return p.modules.includes(module) || p.read_modules.includes(module);
}

export function hasAbility(userOrRole, ability) {
  const role = typeof userOrRole === 'string' ? userOrRole : userOrRole?.role;
  const serverAbilities = typeof userOrRole === 'object' ? userOrRole?.abilities || userOrRole?.role_permissions?.abilities : null;
  const abilities = Array.isArray(serverAbilities) ? serverAbilities : permsFor(role).abilities || [];

  if (abilities.includes('*') || abilities.includes(ability)) {
    return true;
  }
  if (ability.includes('.')) {
    const [resource] = ability.split('.');
    if (abilities.includes(`${resource}.*`)) {
      return true;
    }
  }
  return false;
}

export function can(role, action) {
  return permsFor(role).can.includes(action);
}

export function hasPermission(role, permission) {
  return can(role, permission);
}

export { ROLE_PERMISSIONS, ROLE_LABELS };
