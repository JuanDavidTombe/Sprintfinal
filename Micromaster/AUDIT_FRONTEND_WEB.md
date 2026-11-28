# MicroMaster — Auditoría 360° Frontend Web (React + Vite)

Generado: 2026-11-23T13:21:50.147Z

## 1. Configuración Base (`package.json`, `vite.config.*`, `.env.example`)

### frontend/package.json

```json
{
  "name": "@micromaster/frontend",
  "version": "2.5.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "start": "vite"
  },
  "dependencies": {
    "@tabler/icons-react": "^3.50.0",
    "axios": "^1.6.0",
    "bootstrap-icons": "^1.13.1",
    "lucide-react": "^1.69.0",
    "qrcode": "^1.5.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "concurrently": "^8.2.0",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "vite": "^5.0.0"
  }
}
```

### frontend/vite.config.js

```javascript
const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

module.exports = defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://api.micromaster.test:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
  },
});
```

### frontend/.env.example

```text
VITE_API_URL=http://api.micromaster.test:8080/api
VITE_MAP_PROVIDER=openstreetmap
VITE_MAP_TILE_URL=https://tile.openstreetmap.org/{z}/{x}/{y}.png
VITE_MAP_ATTRIBUTION=&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors
```

## 2. Punto de Entrada, Enrutador y Constantes

### frontend/src/main.jsx

```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

### frontend/src/App.jsx

```jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import MicroCost from './pages/MicroCost';
import MicroStock from './pages/MicroStock';
import Traceability from './pages/Traceability';
import MicroDelivery from './pages/MicroDelivery';
import DispatchRoutes from './pages/DispatchRoutes';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import PendingApproval from './pages/PendingApproval';
import { auth } from './services/api';
import { getDefaultRoute, hasModuleAccess, hasReadAccess, isMobileOnlyRole } from './constants/roles';
import ErrorBoundary from './components/ErrorBoundary';

const TRACEABILITY_ROLES = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'SUPERVISOR_PRODUCCION', 'CONTADOR'];
const CASH_CLOSURE_ROLES = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'CONTADOR'];

const ROUTE_MODULES = {
  '/': 'dashboard',
  '/stock': 'inventory_stock',
  '/stock/lotes': 'inventory_stock',
  '/stock/entradas': 'inventory_stock',
  '/stock/qr': 'inventory_stock',
  '/stock/alertas': 'inventory_stock',
  '/stock/trazabilidad': 'inventory_stock',
  '/cost': 'recipes_production',
  '/cost/recetas': 'recipes_production',
  '/cost/tandas': 'recipes_production',
  '/cost/cierre': 'recipes_production',
  '/cost/insumos': 'recipes_production',
  '/orders': 'orders_delivery',
  '/delivery': 'orders_delivery',
  '/delivery/cobro': 'orders_delivery',
  '/delivery/incidencias': 'orders_delivery',
  '/reports': 'reports_simulations',
  '/reports/ventas': 'reports_simulations',
  '/reports/pedidos': 'reports_simulations',
  '/reports/inventario': 'reports_simulations',
  '/reports/exportar': 'reports_simulations',
  '/settings': 'administration',
  '/settings/config': 'administration',
};

function canVisitPath(role, pathname) {
  if (pathname === '/stock/trazabilidad') {
    return TRACEABILITY_ROLES.includes(role);
  }
  if (pathname === '/delivery/cobro') {
    return CASH_CLOSURE_ROLES.includes(role);
  }
  const module = ROUTE_MODULES[pathname];
  if (!module) return false;

  if (pathname === '/stock' || pathname.startsWith('/stock/')) {
    return hasReadAccess(role, 'inventory_stock');
  }
  return hasModuleAccess(role, module);
}

function AuthenticatedApp({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moduleKey, setModuleKey] = useState(0);
  const mainRef = useRef(null);

  const role = user?.role || '';

  const userRef = useRef(user);
  userRef.current = user;

  const handleProfileUpdated = useCallback((patch) => {
    if (!patch) return;
    const next = { ...(userRef.current || {}), ...patch };
    localStorage.setItem('micromaster_user', JSON.stringify(next));
    setUser(next);
  }, [setUser]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('micromaster_token');
    localStorage.removeItem('micromaster_user');
    setUser(null);
    navigate('/login', { replace: true });
  }, [setUser, navigate]);

  useEffect(() => {
    if (!user || location.pathname === '/login') return;

    if (isMobileOnlyRole(role)) {
      handleLogout();
      return;
    }

    if (!canVisitPath(role, location.pathname)) {
      navigate(getDefaultRoute(role), { replace: true });
    }
  }, [role, user, location.pathname, navigate, handleLogout]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex h-dvh bg-cream overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar
        user={user}
        sidebarOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        onLogout={handleLogout}
      />
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
        <Topbar user={user} onMenuToggle={() => setSidebarOpen((v) => !v)} onProfileUpdated={handleProfileUpdated} />
        <main ref={mainRef} className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain p-2.5 sm:p-4 lg:p-5 bg-cream dark:bg-slate-900 transition-colors">
          <ErrorBoundary key={`${location.pathname}-${moduleKey}`} onReload={() => setModuleKey((k) => k + 1)}>
            <Routes>
              {hasModuleAccess(role, 'dashboard') && (
                <Route path="/" element={<Dashboard user={user} />} />
              )}

              {hasReadAccess(role, 'inventory_stock') && (
                <>
                  <Route path="/stock" element={<MicroStock user={user} />} />
                  <Route path="/stock/lotes" element={<Navigate to="/stock" replace />} />
                  <Route path="/stock/entradas" element={<MicroStock user={user} />} />
                  <Route path="/stock/qr" element={<MicroStock user={user} />} />
                  <Route path="/stock/alertas" element={<MicroStock user={user} />} />
                </>
              )}

              {TRACEABILITY_ROLES.includes(role) && (
                <Route path="/stock/trazabilidad" element={<Traceability user={user} />} />
              )}

              {hasModuleAccess(role, 'recipes_production') && (
                <>
                  <Route path="/cost" element={<MicroCost user={user} />} />
                  <Route path="/cost/recetas" element={<MicroCost user={user} />} />
                  <Route path="/cost/tandas" element={<MicroCost user={user} />} />
                  <Route path="/cost/cierre" element={<MicroCost user={user} />} />
                  <Route path="/cost/insumos" element={<MicroCost user={user} />} />
                </>
              )}

              {hasModuleAccess(role, 'orders_delivery') && (
                <>
                  <Route path="/orders" element={<Orders user={user} />} />
                  <Route path="/delivery" element={<DispatchRoutes user={user} />} />
                  <Route path="/delivery/incidencias" element={<MicroDelivery user={user} />} />
                </>
              )}

              {CASH_CLOSURE_ROLES.includes(role) && (
                <Route path="/delivery/cobro" element={<MicroDelivery user={user} />} />
              )}

              {hasModuleAccess(role, 'reports_simulations') && (
                <>
                  <Route path="/reports" element={<Reports user={user} />} />
                  <Route path="/reports/ventas" element={<Reports user={user} />} />
                  <Route path="/reports/pedidos" element={<Reports user={user} />} />
                  <Route path="/reports/inventario" element={<Reports user={user} />} />
                  <Route path="/reports/exportar" element={<Reports user={user} />} />
                </>
              )}

              {hasModuleAccess(role, 'administration') && (
                <>
                  <Route path="/settings" element={<Settings user={user} />} />
                  <Route path="/settings/config" element={<Settings user={user} />} />
                </>
              )}

              <Route path="*" element={<Navigate to={getDefaultRoute(role)} replace />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', user?.theme === 'dark');
  }, [user?.theme]);

  useEffect(() => {
    const token = localStorage.getItem('micromaster_token');
    const rawUser = localStorage.getItem('micromaster_user');

    if (!token) {
      localStorage.removeItem('micromaster_user');
      setBootstrapping(false);
      return;
    }

    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        if (isMobileOnlyRole(parsed?.role)) {
          localStorage.removeItem('micromaster_token');
          localStorage.removeItem('micromaster_user');
          setBootstrapping(false);
          return;
        }
        setUser(parsed);
      } catch {
        localStorage.removeItem('micromaster_user');
      }
    }

    auth
      .me()
      .then((res) => {
        const serverUser = res.data?.user;
        if (!serverUser || isMobileOnlyRole(serverUser.role) || serverUser.is_active === false) {
          localStorage.removeItem('micromaster_token');
          localStorage.removeItem('micromaster_user');
          setUser(null);
          return;
        }
        localStorage.setItem('micromaster_user', JSON.stringify(serverUser));
        setUser(serverUser);
      })
      .catch(() => {
        localStorage.removeItem('micromaster_token');
        localStorage.removeItem('micromaster_user');
        setUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, []);

  const handleLogin = (userData, token) => {
    if (isMobileOnlyRole(userData?.role)) {
      localStorage.removeItem('micromaster_token');
      localStorage.removeItem('micromaster_user');
      setUser(null);
      return;
    }
    localStorage.setItem('micromaster_token', token);
    localStorage.setItem('micromaster_user', JSON.stringify(userData));
    setUser(userData);
  };

  if (bootstrapping) {
    return (
      <div className="min-h-dvh bg-cream flex items-center justify-center">
        <div className="w-9 h-9 border-3 border-lime-400/30 border-t-slate-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/pending-approval" element={<PendingApproval />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <AuthenticatedApp user={user} setUser={setUser} />
    </Router>
  );
}

export default App;
```

### frontend/src/constants/roles.js

```javascript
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
  PENDING: { label: 'Pendiente', badge: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  ACTIVE: { label: 'Activo', badge: 'bg-green-500/10 text-green-700 border-green-200', dot: 'bg-green-500' },
  REJECTED: { label: 'Rechazado', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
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
```

### frontend/src/constants/sidebarMenu.js

```javascript
export const SIDEBAR_MENU = {
  SUPERVISOR_LOGISTICO: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Resumen Bodega', desc: 'Alertas de stock y entregas del día', to: '/stock' },
      ],
    },
    {
      id: 'operacion',
      num: '02',
      label: 'OPERACIÓN & LOGÍSTICA',
      items: [
        { icon: 'box-arrow-in-down', label: 'Entradas de Proveedores', desc: 'Recepción de mercancía', to: '/stock/entradas' },
        { icon: 'truck', label: 'Gestión de Pedidos', desc: 'Órdenes B2B y clientes', to: '/orders' },
        { icon: 'signpost-2', label: 'Despachos & Rutas por Zona', desc: 'Zonas, picking FEFO y devoluciones', to: '/delivery' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de conductor y actas de cierre', to: '/delivery/cobro' },
      ],
    },
    {
      id: 'campo',
      num: '03',
      label: 'CONTROL DE CAMPO',
      items: [
        { icon: 'exclamation-octagon', label: 'Novedades e Incidencias', desc: 'Alertas de conductores en ruta', to: '/delivery/incidencias' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y consulta INVIMA', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-text', label: 'Reportes de Bodega', desc: 'Movimientos, filtros y exportación', to: '/stock/alertas' },
      ],
    },
  ],

  SUPERVISOR_PRODUCCION: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Tablero de Cocina', desc: 'Tandas WIP y órdenes del día', to: '/cost' },
      ],
    },
    {
      id: 'produccion',
      num: '02',
      label: 'PRODUCCIÓN & RECETAS',
      items: [
        { icon: 'egg-fried', label: 'Catálogo BOM & Simulador', desc: 'Fórmulas, costeo y simulador', to: '/cost/recetas' },
        { icon: 'printer', label: 'Iniciar Tanda (WIP)', desc: 'Descuento FEFO y hoja de ruta', to: '/cost/tandas' },
        { icon: 'check2-square', label: 'Cierre Balance de Masas', desc: 'Alta PT, mermas y cierre de turno', to: '/cost/cierre' },
        { icon: 'check2-circle', label: 'Disponibilidad de Insumos', desc: 'Check automático de stock apto', to: '/cost/insumos' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y lotes en planta', to: '/stock/trazabilidad' },
      ],
    },
  ],

  CONTADOR: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Resumen Financiero', desc: 'Cartera, inventario, COGS y mermas', to: '/reports' },
      ],
    },
    {
      id: 'auditoria',
      num: '02',
      label: 'CONTABILIDAD & TESORERÍA',
      items: [
        { icon: 'boxes', label: 'Valoración de Inventario', desc: 'Cierre contable y congelación de stock', to: '/reports/inventario' },
        { icon: 'bank', label: 'Conciliación Bancaria y Caja', desc: 'Cruce con extractos bancarios', to: '/reports/pedidos' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de efectivo por conductor', to: '/delivery/cobro' },
        { icon: 'graph-up-arrow', label: 'Reportes de Ventas B2B', desc: 'Ingresos y cobros confirmados', to: '/reports/ventas' },
      ],
    },
    {
      id: 'exportacion',
      num: '03',
      label: 'INFORMES & EXCEL',
      items: [
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Auditoría lote MP→PT→Cliente', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-excel', label: 'Descarga de Informes', desc: 'Kardex, ventas y mermas DIAN', to: '/reports/exportar' },
      ],
    },
  ],

  ADMINISTRADOR: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Torre de Control', desc: 'KPIs y estado general', to: '/' },
      ],
    },
    {
      id: 'inventario',
      num: '02',
      label: 'INVENTARIO & STOCK',
      items: [
        { icon: 'box-seam', label: 'Inventario & Stock', desc: 'Resumen de alertas de bodega', to: '/stock' },
        { icon: 'box-arrow-in-down', label: 'Entradas de Proveedores', desc: 'Recepción de mercancía', to: '/stock/entradas' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y retiro sanitario', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-text', label: 'Reportes de Bodega', desc: 'Movimientos, filtros y exportación', to: '/stock/alertas' },
      ],
    },
    {
      id: 'produccion',
      num: '03',
      label: 'PRODUCCIÓN',
      items: [
        { icon: 'gear', label: 'Recetas & Producción', desc: 'Tablero de cocina WIP y stock', to: '/cost' },
        { icon: 'egg-fried', label: 'Catálogo BOM & Simulador', desc: 'Fórmulas, costeo y simulador', to: '/cost/recetas' },
        { icon: 'printer', label: 'Iniciar Tanda (WIP)', desc: 'Descuento FEFO y hoja de ruta', to: '/cost/tandas' },
        { icon: 'check2-square', label: 'Cierre Balance de Masas', desc: 'Alta PT, mermas y cierre de turno', to: '/cost/cierre' },
      ],
    },
    {
      id: 'logistica',
      num: '04',
      label: 'PEDIDOS & LOGÍSTICA',
      items: [
        { icon: 'list-task', label: 'Pedidos & Entregas', desc: 'Órdenes B2B y clientes', to: '/orders' },
        { icon: 'signpost-2', label: 'Despachos & Rutas por Zona', desc: 'Zonas, picking FEFO y devoluciones', to: '/delivery' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de conductor y actas de cierre', to: '/delivery/cobro' },
        { icon: 'exclamation-octagon', label: 'Novedades e Incidencias', desc: 'Alertas de conductores en ruta', to: '/delivery/incidencias' },
      ],
    },
    {
      id: 'analisis',
      num: '05',
      label: 'ANÁLISIS & SISTEMA',
      items: [
        { icon: 'bar-chart-line', label: 'Reportes & Finanzas', desc: 'Resumen financiero', to: '/reports' },
        { icon: 'graph-up-arrow', label: 'Ventas & Conciliación', desc: 'Ingresos y cobros confirmados', to: '/reports/ventas' },
        { icon: 'download', label: 'Descarga de Informes', desc: 'Exportador masivo en CSV', to: '/reports/exportar' },
      ],
    },
    {
      id: 'administracion',
      num: '06',
      label: 'ADMINISTRACIÓN',
      items: [
        { icon: 'people', label: 'Usuarios, RBAC & Auditoría', desc: 'Personal, matriz RBAC y audit logs', to: '/settings' },
        { icon: 'sliders', label: 'Configuración del Sistema', desc: 'Parámetros generales', to: '/settings/config' },
      ],
    },
  ],
};
```

## 3. Autenticación, Servicios y Hooks

### frontend/src/services/api.js

```javascript
import axios from 'axios';

// Comunicacion de peticiones: URL base que conecta el cliente React con las rutas de Laravel (igual que URL_SERVER_API en ClienteAdminSena)
const URL_SERVER_API = '/api';

const api = axios.create({
  baseURL: URL_SERVER_API,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-App': 'web',
  },
});

// Control de registro y roles: antes de enviar cualquier peticion a la ruta, adjunta el token Sanctum guardado al iniciar sesion
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('micromaster_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Control de registro y roles: si el backend responde 401 (token vencido o no autorizado), limpia la sesion y redirige al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('micromaster_token');
      localStorage.removeItem('micromaster_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Comunicacion de peticiones: funcion auxiliar para consultar una ruta del backend y obtener directamente el JSON (igual que fetchDataFromApi en ClienteAdminSena)
export async function fetchDataFromApi(endpoint, params = {}) {
  const response = await api.get(endpoint, { params });
  return response.data ?? [];
}

// Control de registro y roles: peticiones para iniciar sesion, registrar usuarios nuevos, consultar sesion activa y cerrar sesion
export const auth = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

// Comunicacion de peticiones (Dashboard): pide al backend los indicadores principales y recibe el JSON de respuesta
export const dashboard = {
  index: () => api.get('/dashboard'),
  getKpis: () => api.get('/dashboard'),
};

// Llenado de CRUDs (Pedidos - orders): organizado en el mismo orden index, store, show, update y destroy de adminSena
export const orders = {
  index: (params) => api.get('/orders', { params }),
  store: (data) => api.post('/orders', data),
  show: (id) => api.get(`/orders/${id}`),
  update: (id, data) => api.patch(`/orders/${id}`, data),
  destroy: (id) => api.delete(`/orders/${id}`),

  list: (params) => api.get('/orders', { params }),
  create: (data) => api.post('/orders', data),
  get: (id) => api.get(`/orders/${id}`),
  remove: (id) => api.delete(`/orders/${id}`),
  bulkRelease: (data) => api.post('/orders/bulk-release', data),
};

export const clients = {
  index: (params) => api.get('/clients', { params }),
  store: (data) => api.post('/clients', data),
  update: (id, data) => api.patch(`/clients/${id}`, data),
  destroy: (id) => api.delete(`/clients/${id}`),
};

export const traceability = {
  getByBatch: (code) => api.get(`/traceability/batch/${encodeURIComponent(code)}`),
  recall: (id, data) => api.post(`/traceability/batch/${id}/recall`, data),
};

export const warehouse = {
  hub: () => api.get('/warehouse/hub'),
  approvedOrders: () => api.get('/warehouse/picking/approved-orders'),
  completeOrderPicking: (data) => api.post('/warehouse/picking/complete-order', data),
  auditAdjust: (data) => api.post('/warehouse/audit/adjust', data),
  adjustBatch: (data) => api.post('/warehouse/audit/adjust-batch', data),
};

// Llenado de CRUDs (Recetas y Produccion - cost): peticiones a las rutas de recetas, insumos, tandas y mermas que devuelven JSON
export const cost = {
  index: () => api.get('/cost/recipes'),
  store: (data) => api.post('/cost/recipes', data),
  show: (recipeId) => api.get(`/cost/recipes/${recipeId}/stock-check`),
  update: (id, data) => api.patch(`/cost/recipes/${id}`, data),
  destroy: (id) => api.delete(`/cost/recipes/${id}`),

  getRecipes: () => api.get('/cost/recipes'),
  getStockCheck: (recipeId) => api.get(`/cost/recipes/${recipeId}/stock-check`),
  createRecipe: (data) => api.post('/cost/recipes', data),
  updateRecipe: (id, data) => api.patch(`/cost/recipes/${id}`, data),
  deleteRecipe: (id) => api.delete(`/cost/recipes/${id}`),
  simulateScale: (data) => api.post('/cost/simulate-scale', data),
  getIngredients: () => api.get('/cost/ingredients'),
  getProductionOrders: (params) => api.get('/cost/production-orders', { params }),
  createProductionOrder: (data) => api.post('/cost/production-orders', data),
  getProductionOrder: (id) => api.get(`/cost/production-orders/${id}`),
  closeProductionOrder: (id, data) => api.post(`/cost/production-orders/${id}/close`, data),
  getFloorWastes: () => api.get('/cost/floor-waste'),
  storeFloorWaste: (data) => api.post('/cost/floor-waste', data),
};

export const suppliers = {
  index: (params) => api.get('/suppliers', { params }),
  store: (data) => api.post('/suppliers', data),
  update: (id, data) => api.patch(`/suppliers/${id}`, data),
  destroy: (id) => api.delete(`/suppliers/${id}`),
};

// Llenado de CRUDs (Inventario y Lotes - stock): consulta de lotes FEFO, registro de entradas, cruce de ordenes de compra y salidas
export const stock = {
  index: (params) => api.get('/stock/batches', { params }),
  store: (data) => api.post('/stock/batches', data),
  show: (code) => api.get(`/stock/purchase-orders/${code}`),
  update: (id, data) => api.patch(`/stock/batches/${id}/block`, data),

  getInventorySummary: () => api.get('/inventory/summary'),
  getBatches: (params) => api.get('/stock/batches', { params }),
  createBatch: (data) => api.post('/stock/batches', data),
  blockBatch: (id, data) => api.patch(`/stock/batches/${id}/block`, data),
  getPurchaseOrders: () => api.get('/stock/purchase-orders'),
  getPurchaseOrder: (code) => api.get(`/stock/purchase-orders/${code}`),
  createPurchaseOrder: (formData) => api.post('/stock/purchase-orders', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadPurchaseOrderInvoice: (id, formData) => api.post(`/stock/purchase-orders/${id}/invoice`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getPurchaseOrderInvoice: (id) => api.get(`/stock/purchase-orders/${id}/invoice`, {
    responseType: 'blob',
  }),
  getTareStandards: () => api.get('/stock/tare-standards'),
  receptionMatch: (data) => api.post('/stock/reception-match', data),
  getAlerts: () => api.get('/stock/alerts'),
  getIngredientStock: () => api.get('/stock/ingredients'),
  createEntry: (data) => api.post('/stock/entry', data),
  createExit: (data) => api.post('/stock/exit', data),
  getMovements: (params) => api.get('/stock/movements', { params }),
  qrScan: (data) => api.post('/stock/qr-scan', data),
};

// Llenado de CRUDs (Rutas y Entregas - delivery): consulta, creacion y actualizacion de rutas de despacho, conductores y novedades
export const delivery = {
  index: (params) => api.get('/delivery/routes', { params }),
  store: (data) => api.post('/delivery/routes', data),
  show: (id) => api.get(`/delivery/routes/${id}`),
  update: (id, data) => api.patch(`/delivery/routes/${id}`, data),

  getRoutes: (params) => api.get('/delivery/routes', { params }),
  getRouteDetail: (id) => api.get(`/delivery/routes/${id}`),
  createRoute: (data) => api.post('/delivery/routes', data),
  updateRoute: (id, data) => api.patch(`/delivery/routes/${id}`, data),
  getDrivers: () => api.get('/delivery/drivers'),
  getOrders: (params) => api.get('/delivery/orders', { params }),
  updatePayment: (data) => api.patch('/delivery/update-payment', data),
  sendLocation: (data) => api.post('/delivery/location', data),
  getIncidents: (params) => api.get('/delivery/incidents', { params }),
  createIncident: (data) => api.post('/delivery/incidents', data),
  updateIncident: (id, data) => api.patch(`/delivery/incidents/${id}`, data),
  closeRoute: (id, data) => api.post(`/delivery/routes/${id}/close`, data || {}),
  recordReturn: (id, data) => api.post(`/delivery/orders/${id}/return`, data),
};

export const cashClosures = {
  index: (params) => api.get('/cash-closures', { params }),
  pending: () => api.get('/cash-closures/pending'),
  store: (data) => api.post('/cash-closures', data),
};

// Comunicacion de peticiones (Reportes Contables - reports): consultas de valorizacion, conciliacion bancaria y exportacion
export const reports = {
  index: () => api.get('/reports'),
  get: () => api.get('/reports'),
  getFinancialKpis: () => api.get('/reports/financial-kpis'),
  getInventoryValuation: () => api.get('/reports/inventory-valuation'),
  closeInventorySnapshot: (data) => api.post('/reports/inventory-snapshots', data),
  getBankReconciliation: () => api.get('/reports/bank-reconciliation'),
  reconcileOrder: (id, data) => api.post(`/reports/reconcile-order/${id}`, data),
  exportFiltered: (params) => api.get('/reports/export-filtered', { params, responseType: 'blob' }),
  costs: () => api.get('/reports/costs'),
  stock: () => api.get('/reports/stock'),
  orders: () => api.get('/reports/orders'),
  download: (type) => api.get('/reports/download', { params: { type }, responseType: 'blob' }),
};

// Llenado de CRUDs (Perfil de Usuario - profile): consulta y actualizacion de datos personales, foto y contrasena
export const profile = {
  show: () => api.get('/profile'),
  update: (data) => api.patch('/profile', data),
  get: () => api.get('/profile'),
  uploadPhoto: (file) => {
    const form = new FormData();
    form.append('photo', file);
    return api.post('/profile/photo', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  getPhoto: () => api.get('/profile/photo', { responseType: 'blob' }),
  deletePhoto: () => api.delete('/profile/photo'),
  changePassword: (data) => api.patch('/profile/password', data),
  revokeSessions: () => api.delete('/profile/sessions'),
  revokeSession: (tokenId) => api.delete(`/profile/sessions/${tokenId}`),
  updatePreferences: (data) => api.patch('/profile/preferences', data),
};

// Control de registro y roles + Llenado de CRUDs (Usuarios y Empresa - admin): listado, creacion, edicion y aprobacion de usuarios
export const admin = {
  index: () => api.get('/settings/users'),
  store: (data) => api.post('/settings/users', data),
  update: (id, data) => api.patch(`/settings/users/${id}`, data),

  getUsers: () => api.get('/settings/users'),
  createUser: (data) => api.post('/settings/users', data),
  updateUser: (id, data) => api.patch(`/settings/users/${id}`, data),
  toggleUserStatus: (id) => api.patch(`/settings/users/${id}/status`),
  emergencyRevoke: (id, data) => api.post(`/admin/users/${id}/emergency-revoke`, data || {}),
  getPendingUsers: () => api.get('/admin/pending-users'),
  approveUser: (id, data) => api.post(`/admin/users/${id}/approve`, data || {}),
  rejectUser: (id, data) => api.post(`/admin/users/${id}/reject`, data || {}),
  getCompany: () => api.get('/settings/company'),
  updateCompany: (data) => api.patch('/settings/company', data),
  getRbacMatrix: () => api.get('/settings/rbac-matrix'),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
};

export default api;
```

## 4. Páginas y Componentes Web

### frontend/src/pages/Dashboard.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboard } from '../services/api';
import FreshCard from '../components/FreshCard';
import AppIcon from '../components/AppIcon';
import { hasModuleAccess } from '../constants/roles';
import { formatHumanDate } from '../utils/dateFormatter';
import { formatCOP } from '../utils/currencyFormatter';

const TABS = [
  { id: 'resumen', label: 'Vista Integral Planta', icon: 'grid-1x2-fill' },
  { id: 'inventario', label: 'Cava Fría & FEFO', icon: 'box-seam-fill' },
  { id: 'logistica', label: 'Despacho B2B & Flota', icon: 'truck' },
  { id: 'finanzas', label: 'Finanzas & Mermas', icon: 'graph-up-arrow' },
];

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumen');
  const role = user?.role || 'ADMINISTRADOR';

  // Comunicacion de peticiones (Dashboard): llama a la ruta /api/dashboard y guarda el JSON de respuesta para pintar las tarjetas y alertas
  const loadDashboard = () => {
    setLoading(true);
    dashboard
      .getKpis()
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-9 h-9 border-3 border-lime-400/30 border-t-slate-900 rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const fefoMatrix = data?.fefo_matrix || [];
  const alerts = data?.alerts || {};
  const expiring = alerts.expiring_this_week || [];
  const pendingUsers = data?.pending_users || [];
  const pendingUsersCount = kpis.pending_users_count ?? pendingUsers.length;

  const criticalCount = kpis.critical_batches || 0;
  const warningCount = kpis.warning_batches || expiring.filter((b) => b.status === 'warning').length || 0;
  const optimalCount = kpis.optimal_batches || 0;
  const totalBatches = Math.max(1, criticalCount + warningCount + optimalCount);

  const totalRevenue = Number(kpis.total_revenue || 0);
  const totalCollected = Number(kpis.total_collected || 0);
  const collectionRate = totalRevenue > 0 ? Math.min(100, Math.round((totalCollected / totalRevenue) * 100)) : 0;

  return (
    <div className="space-y-3.5 animate-fade-in">
      <div className="bg-slate-900 text-white rounded-2xl p-3.5 sm:p-4 border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-lime-400/35 text-lime-400 flex items-center justify-center shrink-0">
            <AppIcon name="activity" size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                Torre de Control · Planta Alimenticia & Frío
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-lime-400/15 border border-lime-400/30 text-lime-400 text-[10px] font-mono font-bold">
                TURNO ACTIVO
              </span>
            </div>
            <p className="text-xs text-white/60 truncate mt-0.5">
              Operador en sesión: <strong className="text-white">{user?.name || 'Usuario'}</strong> · Normativa INVIMA BPM & Rotación FEFO
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {hasModuleAccess(role, 'inventory_stock') && (
            <Link
              to="/stock/entradas"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 btn-press transition-colors"
            >
              <AppIcon name="truck-flatbed" size={14} className="text-lime-400" />
              <span>Recepción ASN</span>
            </Link>
          )}
          {hasModuleAccess(role, 'recipes_production') && (
            <Link
              to="/cost/tandas"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 btn-press transition-colors"
            >
              <AppIcon name="fire" size={14} className="text-lime-400" />
              <span>Tandas BOM</span>
            </Link>
          )}
          {hasModuleAccess(role, 'orders_delivery') && (
            <Link
              to="/orders"
              className="px-3 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-500 text-slate-900 text-xs font-extrabold flex items-center gap-1.5 btn-press transition-colors shadow-xs"
            >
              <AppIcon name="box-seam-fill" size={14} />
              <span>Consolidar Picking B2B</span>
            </Link>
          )}
          <button
            type="button"
            onClick={loadDashboard}
            title="Actualizar telemetría"
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center btn-press transition-colors"
          >
            <AppIcon name="arrow-clockwise" size={14} />
          </button>
        </div>
      </div>

      {role === 'ADMINISTRADOR' && pendingUsersCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-slate-900 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-400/25 border border-amber-400 text-amber-900 flex items-center justify-center shrink-0">
              <AppIcon name="person-fill-exclamation" size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                  {pendingUsersCount === 1
                    ? '1 Solicitud de Alta Operativa Pendiente de Autorización'
                    : `${pendingUsersCount} Solicitudes de Alta Operativa Pendientes de Autorización`}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black bg-amber-400 text-slate-900">
                  CONTROL RBAC
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-0.5">
                {pendingUsers[0] ? (
                  <>
                    <strong className="font-bold">{pendingUsers[0].name}</strong> ({pendingUsers[0].email}) solicitó acceso como{' '}
                    <strong>{pendingUsers[0].role_label || pendingUsers[0].role}</strong>.
                  </>
                ) : (
                  'Personal registrado esperando habilitación de credenciales para turno.'
                )}
              </p>
            </div>
          </div>
          <Link
            to="/settings?tab=pending"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-xs font-extrabold transition-colors shrink-0 flex items-center gap-1.5 justify-center btn-press"
          >
            <AppIcon name="check2-circle" size={14} />
            <span>Autorizar Personal →</span>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <FreshCard
          title="Stock en Cava & Secos"
          value={
            (kpis.inventory_unit_breakdown || []).length > 0
              ? kpis.inventory_unit_breakdown
                  .map((u) => {
                    const label = u.unit === 'litro' || u.unit === 'litros' ? 'L' : u.unit === 'unidad' || u.unit === 'unidades' ? 'unid' : u.unit;
                    return `${Number(u.quantity || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })} ${label}`;
                  })
                  .join(' · ')
              : `${kpis.total_inventory_kg || 0} kg`
          }
          subtitle={`Valorizado: ${formatCOP(kpis.total_inventory_value || 0, true)}`}
          icon="box-seam"
          color="lime"
        />
        <FreshCard
          title="Lotes Frescos (FEFO)"
          value={optimalCount}
          subtitle={`${Math.round((optimalCount / totalBatches) * 100)}% del inventario total`}
          icon="shield-check"
          color="lime"
        />
        <FreshCard
          title="Riesgo Vencimiento"
          value={criticalCount + warningCount}
          subtitle={`${criticalCount} críticos · ${warningCount} preventivos`}
          icon="exclamation-triangle"
          color={criticalCount > 0 ? 'terracotta' : 'lime'}
        />
        <FreshCard
          title="Despachos B2B"
          value={kpis.completed_orders || 0}
          subtitle={`En ruta: ${kpis.in_transit_orders || 0} · Pendientes: ${kpis.pending_orders || 0}`}
          icon="truck"
          color="lime"
        />
      </div>

      <div className="no-scrollbar flex flex-nowrap gap-1.5 items-center overflow-x-auto py-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 btn-press transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-900 text-lime-400 shadow-xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <AppIcon name={tab.icon} size={14} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {(activeTab === 'resumen' || activeTab === 'inventario') && (
          <div className={`${activeTab === 'inventario' ? 'lg:col-span-12' : 'lg:col-span-5'} bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                    CONTROL DE CADUCIDAD INVIMA
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Matriz FEFO & Lotes con Salida Prioritaria
                  </h2>
                </div>
                <Link
                  to="/stock"
                  className="text-xs font-bold text-[#3E5500] hover:underline shrink-0"
                >
                  Ver Stock →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 my-3">
                {fefoMatrix.map((item) => (
                  <div
                    key={item.type}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[11px] font-bold text-slate-700 truncate">{item.type}</span>
                    </div>
                    <span className="text-sm font-black font-mono text-slate-900 tabular-data ml-1">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 mt-2">
                {expiring.slice(0, activeTab === 'inventario' ? 10 : 4).map((batch) => (
                  <div
                    key={batch.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-900">
                          {batch.batch_code}
                        </span>
                        <span className="text-xs font-semibold text-slate-700 truncate">
                          {batch.ingredient?.name || 'Materia Prima'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Vence: {formatHumanDate(batch.expiration_date)} · Disp: {batch.quantity} kg
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-lg border ${
                        batch.status === 'critical'
                          ? 'bg-rose-50 border-rose-200 text-rose-700'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      {batch.status === 'critical' ? 'URGENTE FEFO' : 'PRIORIZAR'}
                    </span>
                  </div>
                ))}
                {expiring.length === 0 && (
                  <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-center">
                    <p className="text-xs font-bold text-emerald-800">
                      100% de lotes dentro de ventana óptima de frescura
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Regla activa: Bloqueo automático de lotes vencidos en BOM</span>
              <Link to="/stock/alertas" className="font-bold text-slate-900 hover:underline">
                Auditar Alertas
              </Link>
            </div>
          </div>
        )}

        {(activeTab === 'resumen' || activeTab === 'logistica') && (
          <div className={`${activeTab === 'logistica' ? 'lg:col-span-12' : 'lg:col-span-4'} bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                    CADENA DE SUMINISTRO B2B
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Consolidación & Flota Refrigerada
                  </h2>
                </div>
                <Link
                  to="/delivery"
                  className="text-xs font-bold text-[#3E5500] hover:underline shrink-0"
                >
                  Despachos & Rutas por Zona →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 my-3">
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">Por Consolidar</span>
                  <p className="text-xl font-black font-mono text-amber-900 tabular-data mt-0.5">
                    {kpis.pending_orders || 0}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80">
                  <span className="text-[10px] font-bold uppercase text-sky-800 block">En Tránsito</span>
                  <p className="text-xl font-black font-mono text-sky-900 tabular-data mt-0.5">
                    {kpis.in_transit_orders || 0}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 block">Entregados</span>
                  <p className="text-xl font-black font-mono text-emerald-900 tabular-data mt-0.5">
                    {kpis.completed_orders || 0}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mt-2">
                <Link
                  to="/stock/entradas"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 flex items-center justify-center text-xs font-mono font-bold">
                      01
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Cruce ASN / Muelle de Recepción</p>
                      <p className="text-[10px] text-slate-500">Verificación de tara, pesaje neto y mermas en muelle</p>
                    </div>
                  </div>
                  <AppIcon name="chevron-right" size={14} className="text-slate-400" />
                </Link>

                <Link
                  to="/orders"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 flex items-center justify-center text-xs font-mono font-bold">
                      02
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Bandeja de Consolidación B2B</p>
                      <p className="text-[10px] text-slate-500">Asignación de ruta en bloque y liberación a Picking</p>
                    </div>
                  </div>
                  <AppIcon name="chevron-right" size={14} className="text-slate-400" />
                </Link>

                <Link
                  to="/delivery/cobro"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 flex items-center justify-center text-xs font-mono font-bold">
                      03
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Liquidación de Caja & Recaudos</p>
                      <p className="text-[10px] text-slate-500">Arqueo físico de conductores y cierre de ruta</p>
                    </div>
                  </div>
                  <AppIcon name="chevron-right" size={14} className="text-slate-400" />
                </Link>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Integración directa con App Móvil de Bodega y Conductores</span>
              <Link to="/orders" className="font-bold text-slate-900 hover:underline">
                Ir a Despacho
              </Link>
            </div>
          </div>
        )}

        {(activeTab === 'resumen' || activeTab === 'finanzas') && (
          <div className={`${activeTab === 'finanzas' ? 'lg:col-span-12' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
                    TESORERÍA & COSTOS (COP)
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Recaudo & Mermas Planta
                  </h2>
                </div>
                <Link
                  to="/reports"
                  className="text-xs font-bold text-[#3E5500] hover:underline shrink-0"
                >
                  P&G →
                </Link>
              </div>

              <div className="space-y-2.5 my-3">
                <div className="p-3 rounded-xl bg-slate-900 text-white">
                  <div className="flex items-center justify-between text-[10px] font-mono text-white/60 uppercase">
                    <span>Facturación B2B Acumulada</span>
                    <span className="text-lime-400">COP</span>
                  </div>
                  <p className="text-lg font-black font-mono text-white tabular-data mt-0.5">
                    {formatCOP(totalRevenue, true)}
                  </p>
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-white/70 mb-1">
                      <span>Efectividad de Recaudo</span>
                      <span className="font-mono font-bold text-lime-400">{collectionRate}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-lime-400 rounded-full"
                        style={{ width: `${collectionRate}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">
                      Recaudado en Caja / Banco
                    </span>
                    <p className="text-sm font-black font-mono text-[#3E5500] tabular-data">
                      {formatCOP(totalCollected, true)}
                    </p>
                  </div>
                  <AppIcon name="bank2" size={16} className="text-[#3E5500]" />
                </div>

                <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-rose-700 block">
                      Mermas Físicas Acumuladas
                    </span>
                    <p className="text-sm font-black font-mono text-rose-700 tabular-data">
                      {kpis.total_waste_kg || 0} kg
                    </p>
                  </div>
                  <Link
                    to="/stock/alertas"
                    className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-[10px] font-bold text-rose-700 hover:bg-rose-100 transition-colors"
                  >
                    Ver Bitácora
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Costeo por absorción BOM</span>
              <Link to="/cost/recetas" className="font-bold text-slate-900 hover:underline">
                Catálogo BOM & Simulador
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

### frontend/src/pages/DispatchRoutes.jsx

```jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AppIcon from '../components/AppIcon';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import RouteFormModal from '../components/RouteFormModal';
import DriverAvatar from '../components/DriverAvatar';
import { delivery, orders as ordersApi, warehouse } from '../services/api';
import { formatCOP } from '../utils/currencyFormatter';
import { hasModuleAccess } from '../constants/roles';

const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];
const POLL_MS = 10000;

export default function DispatchRoutes({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canAccess = hasModuleAccess(role, 'orders_delivery');
  const isManager = role === 'ADMINISTRADOR' || role === 'SUPERVISOR_LOGISTICO';

  const [routes, setRoutes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [approvedPickingMap, setApprovedPickingMap] = useState({});
  const [loading, setLoading] = useState(true);

  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [search, setSearch] = useState('');

  const [showRouteForm, setShowRouteForm] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);

  const [pickingOrderId, setPickingOrderId] = useState(null);
  const [batchOverrides, setBatchOverrides] = useState({});

  const [closeModalRoute, setCloseModalRoute] = useState(null);
  const [outcomesState, setOutcomesState] = useState({});
  const [closingRoute, setClosingRoute] = useState(false);

  const [returnOrderModal, setReturnOrderModal] = useState(null);
  const [returnType, setReturnType] = useState('partial');
  const [returnReason, setReturnReason] = useState('');
  const [returnDisposition, setReturnDisposition] = useState('quarantine');
  const [returnQuantities, setReturnQuantities] = useState({});
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async (silent = false) => {
    if (!canAccess) return;
    if (!silent) setLoading(true);
    try {
      const routeParams = {};
      if (zoneFilter !== 'all') routeParams.delivery_zone = zoneFilter;
      if (statusFilter !== 'all') routeParams.status = statusFilter;
      if (search.trim()) routeParams.search = search.trim();

      const requests = [delivery.getRoutes(routeParams)];
      if (isManager) {
        requests.push(
          delivery.getDrivers(),
          ordersApi.list({ status: 'pending' }),
          warehouse.approvedOrders()
        );
      }

      const [rRes, dRes, oRes, aRes] = await Promise.allSettled(requests);

      if (rRes.status === 'fulfilled') {
        setRoutes(rRes.value.data.routes || []);
        setSummary(rRes.value.data.summary || null);
      }
      if (dRes?.status === 'fulfilled') {
        setDrivers(dRes.value.data.drivers || []);
      }
      if (oRes?.status === 'fulfilled') {
        const list = oRes.value.data.orders || [];
        setPendingOrders(list.filter((o) => !o.route_id && o.status === 'pending'));
      }
      if (aRes?.status === 'fulfilled') {
        const map = {};
        (aRes.value.data.orders || []).forEach((ord) => {
          map[ord.id] = ord;
        });
        setApprovedPickingMap(map);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [canAccess, isManager, zoneFilter, statusFilter, search]);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => loadData(true), POLL_MS);
    return () => clearInterval(timer);
  }, [loadData]);

  const groupedByZone = useMemo(() => {
    const groups = {};
    ZONES.forEach((z) => {
      groups[z] = [];
    });

    routes.forEach((r) => {
      const zone = ZONES.includes(r.delivery_zone) ? r.delivery_zone : 'Centro';
      groups[zone].push(r);
    });

    return Object.entries(groups).filter(([, list]) => list.length > 0);
  }, [routes]);

  const handleCreateRoute = async (payload) => {
    setCreatingRoute(true);
    setFeedback(null);
    try {
      const res = await delivery.createRoute(payload);
      setFeedback({ type: 'success', message: res.data.message || 'Ruta de despacho creada.' });
      await loadData(true);
    } finally {
      setCreatingRoute(false);
    }
  };

  const handleCompletePicking = async (orderId) => {
    setPickingOrderId(orderId);
    setFeedback(null);
    try {
      const approvedOrd = approvedPickingMap[orderId];
      const overridesForOrder = {};
      if (approvedOrd?.items) {
        approvedOrd.items.forEach((it) => {
          const chosen = batchOverrides[`${orderId}-${it.id}`];
          if (chosen) {
            overridesForOrder[it.id] = Number(chosen);
          }
        });
      }

      const res = await warehouse.completeOrderPicking({
        order_id: orderId,
        batch_overrides: Object.keys(overridesForOrder).length > 0 ? overridesForOrder : undefined,
      });

      setFeedback({
        type: 'success',
        message: res.data.message || `Pedido #PED-${orderId} alistado por FEFO correctamente.`,
      });
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || `No se pudo confirmar el alistamiento del pedido #PED-${orderId}.`,
      });
    } finally {
      setPickingOrderId(null);
    }
  };

  const openCloseRouteModal = (route) => {
    const init = {};
    (route.stops || []).forEach((stop) => {
      if (stop.status === 'cancelled') return;
      const itemQtyMap = {};
      (stop.items || []).forEach((it) => {
        const base = Number(it.quantity_dispatched || it.quantity_ordered || 0);
        itemQtyMap[it.id] = base > 0 ? String(base) : '0';
      });
      init[stop.order_id] = {
        outcome: stop.status === 'delivered' ? 'delivered_full' : 'delivered_full',
        reason: '',
        disposition: 'quarantine',
        returnQty: itemQtyMap,
      };
    });
    setOutcomesState(init);
    setCloseModalRoute(route);
  };

  const handleSubmitCloseRoute = async () => {
    if (!closeModalRoute) return;
    setClosingRoute(true);
    setFeedback(null);
    try {
      const outcomes = (closeModalRoute.stops || [])
        .filter((s) => s.status !== 'cancelled')
        .map((stop) => {
          const cfg = outcomesState[stop.order_id] || { outcome: 'delivered_full' };
          const payload = {
            order_id: stop.order_id,
            outcome: cfg.outcome,
          };

          if (cfg.outcome === 'partial_return') {
            payload.reason = cfg.reason || 'Devolución parcial en cierre de ruta';
            payload.disposition = cfg.disposition || 'quarantine';
            payload.items = (stop.items || [])
              .map((it) => ({
                order_item_id: it.id,
                quantity_returned: Number(cfg.returnQty?.[it.id] || 0),
              }))
              .filter((x) => x.quantity_returned > 0);
          } else if (cfg.outcome === 'full_reject') {
            payload.reason = cfg.reason || 'Rechazo total del cliente en cierre de ruta';
            payload.disposition = cfg.disposition || 'quarantine';
          }

          return payload;
        });

      const res = await delivery.closeRoute(closeModalRoute.id, { outcomes });
      setFeedback({
        type: 'success',
        message: res.data.message || `Ruta ${closeModalRoute.route_code} cerrada correctamente.`,
      });
      setCloseModalRoute(null);
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || 'Error al cerrar la ruta.',
      });
    } finally {
      setClosingRoute(false);
    }
  };

  const openSingleReturnModal = (stop) => {
    const qtyMap = {};
    (stop.items || []).forEach((it) => {
      qtyMap[it.id] = '';
    });
    setReturnType('partial');
    setReturnReason('');
    setReturnDisposition('quarantine');
    setReturnQuantities(qtyMap);
    setReturnOrderModal(stop);
  };

  const handleSubmitSingleReturn = async () => {
    if (!returnOrderModal) return;
    setSubmittingReturn(true);
    setFeedback(null);
    try {
      const payload = {
        return_type: returnType,
        reason: returnReason.trim() || (returnType === 'full_reject' ? 'Rechazo total en punto de entrega' : 'Devolución parcial en ruta'),
        disposition: returnDisposition,
      };

      if (returnType === 'partial') {
        payload.items = (returnOrderModal.items || [])
          .map((it) => ({
            order_item_id: it.id,
            quantity_returned: Number(returnQuantities[it.id] || 0),
          }))
          .filter((x) => x.quantity_returned > 0);
      }

      const res = await delivery.recordReturn(returnOrderModal.order_id, payload);
      setFeedback({
        type: 'success',
        message: res.data.message || `Devolución registrada en #PED-${returnOrderModal.order_id}.`,
      });
      setReturnOrderModal(null);
      await loadData(true);
    } catch (e) {
      setFeedback({
        type: 'error',
        message: e.response?.data?.message || 'No se pudo registrar la devolución.',
      });
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AppIcon name="lock-fill" size={40} className="text-slate-400 mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-1">No tienes permisos para Despachos y Rutas por Zona.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Despachos & Rutas por Zona</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Planificación por zona geográfica, alistamiento FEFO en bodega, cierre de ruta y devoluciones a cuarentena.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <TechBadge label="DESPACHOS POR ZONA" color="lime" />
          {isManager && (
            <button
              type="button"
              onClick={() => setShowRouteForm(true)}
              className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900 text-lime-400 hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nueva Ruta ({pendingOrders.length} pend.)</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-sm border flex items-center justify-between gap-2 ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-lime-50 border-lime-300 text-lime-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <AppIcon name={feedback.type === 'error' ? 'exclamation-octagon' : 'check2-circle'} size={16} />
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold opacity-70 hover:opacity-100"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <FreshCard title="Total Rutas" value={summary?.total || 0} subtitle="En programación" icon="signpost-2" color="slate" />
        <FreshCard title="En Curso" value={summary?.active || 0} subtitle="Despacho activo" icon="truck" color="lime" />
        <FreshCard title="Completadas" value={summary?.completed || 0} subtitle="Cerradas con liquidación" icon="check2-circle" color="lime" />
        <FreshCard
          title="Alertas S.O.S."
          value={summary?.active_sos || 0}
          subtitle={`${summary?.open_incidents || 0} novedades abiertas`}
          icon="exclamation-triangle"
          color={(summary?.active_sos || 0) > 0 ? 'terracotta' : 'slate'}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/90">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoneFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              zoneFilter === 'all' ? 'bg-slate-900 text-lime-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todas las Zonas
          </button>
          {ZONES.map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                zoneFilter === z ? 'bg-lime-400 text-slate-900 shadow-xs' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">Todos los Estados</option>
            <option value="in_progress">En Curso</option>
            <option value="pending">Pendientes</option>
            <option value="completed">Completadas</option>
          </select>

          <div className="relative">
            <AppIcon name="search" size={13} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código o destino..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs w-48 focus:ring-2 focus:ring-lime-400 outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 ${viewMode === 'cards' ? 'bg-slate-900 text-lime-400' : 'bg-white text-slate-600'}`}
            >
              <AppIcon name="grid-1x2-fill" size={13} />
              <span>Zonas</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 ${viewMode === 'table' ? 'bg-slate-900 text-lime-400' : 'bg-white text-slate-600'}`}
            >
              <AppIcon name="table" size={13} />
              <span>Tabla</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-3 border-lime-400/30 border-t-slate-900 rounded-full animate-spin" />
        </div>
      ) : routes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
          No hay rutas registradas con los filtros actuales.
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 uppercase text-[10px] font-bold text-slate-500">
                <th className="py-3 px-3">Código</th>
                <th className="py-3 px-3">Zona</th>
                <th className="py-3 px-3">Conductor & Vehículo</th>
                <th className="py-3 px-3">Destino</th>
                <th className="py-3 px-3">Progreso</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3">S.O.S.</th>
                <th className="py-3 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {routes.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{r.route_code}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      {r.delivery_zone}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-slate-900">{r.driver?.name || 'Sin asignar'}</p>
                    <p className="text-[11px] text-slate-500">{r.driver?.vehicle || '—'}</p>
                  </td>
                  <td className="py-3 px-3 text-slate-700 max-w-xs truncate">{r.destination}</td>
                  <td className="py-3 px-3 font-mono font-bold">
                    {r.delivered_count}/{r.stops_count} ({r.progress}%)
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="py-3 px-3">
                    {r.active_sos ? (
                      <a
                        href={r.active_sos.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-600 text-white font-bold text-[10px] hover:bg-red-700"
                      >
                        <AppIcon name="exclamation-octagon-fill" size={11} />
                        <span>S.O.S. Ver Maps</span>
                      </a>
                    ) : (
                      <span className="text-slate-400">Sin S.O.S.</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {isManager && r.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => openCloseRouteModal(r)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 text-lime-400 font-bold text-[11px] hover:bg-slate-800"
                      >
                        Cerrar Ruta / Devolución
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByZone.map(([zone, zoneRoutes]) => (
            <section key={zone} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 flex items-center justify-center">
                    <AppIcon name="geo-alt-fill" size={14} />
                  </span>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                    Zona {zone}
                  </h2>
                  <span className="text-xs font-mono text-slate-500">
                    ({zoneRoutes.length} {zoneRoutes.length === 1 ? 'ruta' : 'rutas'})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {zoneRoutes.map((route) => (
                  <div
                    key={route.id}
                    className={`bg-white rounded-2xl border p-4 shadow-xs space-y-3 ${
                      route.active_sos ? 'border-red-400 ring-2 ring-red-100' : 'border-slate-200'
                    }`}
                  >
                    {route.active_sos && (
                      <div className="rounded-xl bg-red-600 text-white p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <AppIcon name="exclamation-octagon-fill" size={18} />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold uppercase tracking-wider">Alerta S.O.S. Activa</p>
                            <p className="text-xs text-red-100 truncate">
                              {route.active_sos.description || 'Emergencia reportada por conductor'}
                            </p>
                          </div>
                        </div>
                        <a
                          href={route.active_sos.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-white text-red-700 text-xs font-extrabold hover:bg-red-50"
                        >
                          Abrir Ubicación Maps →
                        </a>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <DriverAvatar driver={route.driver} size="md" showSignal={false} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-extrabold text-sm text-slate-900">
                              {route.route_code}
                            </span>
                            <StatusBadge status={route.status} />
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700">
                              Zona {route.delivery_zone}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                            {route.driver?.name || 'Sin conductor'} · {route.driver?.vehicle || 'Sin vehículo'}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{route.destination}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-900">
                          {route.delivered_count}/{route.stops_count} entregas
                        </span>
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1 ml-auto">
                          <div className="h-full bg-lime-400" style={{ width: `${route.progress}%` }} />
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{route.scheduled_date}</p>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Paradas & Picking FEFO ({route.stops?.length || 0})
                      </p>

                      {(route.stops || []).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Sin pedidos asignados.</p>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {route.stops.map((stop) => {
                            const approvedOrder = approvedPickingMap[stop.order_id];
                            return (
                              <div
                                key={stop.order_id}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 space-y-2"
                              >
                                <div className="flex items-start justify-between gap-2 flex-wrap">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-mono font-bold text-xs text-slate-900">
                                        #PED-{stop.order_id}
                                      </span>
                                      <span className="text-xs font-bold text-slate-800">{stop.client_name}</span>
                                      <StatusBadge status={stop.status} />
                                    </div>
                                    <p className="text-[11px] text-slate-500 truncate">{stop.destination}</p>
                                  </div>
                                  <span className="font-mono font-extrabold text-xs text-slate-900">
                                    {formatCOP(stop.amount, true)}
                                  </span>
                                </div>

                                {(stop.items || []).length > 0 && (
                                  <div className="space-y-1 text-[11px] bg-white rounded-lg p-2 border border-slate-200/60">
                                    {stop.items.map((it) => {
                                      const appItem = approvedOrder?.items?.find((a) => a.id === it.id);
                                      return (
                                        <div key={it.id} className="flex items-center justify-between gap-2 flex-wrap">
                                          <span className="text-slate-700 font-medium">
                                            {it.ingredient_name || `Producto #${it.ingredient_id}`} —{' '}
                                            <strong className="font-mono">{it.quantity_ordered} {it.unit}</strong>
                                          </span>

                                          {stop.status === 'assigned' && isManager && appItem?.available_batches?.length > 0 && (
                                            <select
                                              value={batchOverrides[`${stop.order_id}-${it.id}`] || appItem.fefo_suggested_batch?.id || ''}
                                              onChange={(e) =>
                                                setBatchOverrides((prev) => ({
                                                  ...prev,
                                                  [`${stop.order_id}-${it.id}`]: e.target.value,
                                                }))
                                              }
                                              className="px-2 py-0.5 rounded-md border border-slate-200 text-[10px] font-mono bg-slate-50"
                                              title="Lote FEFO sugerido (puedes hacer override manual)"
                                            >
                                              {appItem.available_batches.map((b) => (
                                                <option key={b.id} value={b.id}>
                                                  {b.batch_code} · {b.storage_zone} · Vence {b.expiration_date} (Disp {b.available_quantity})
                                                </option>
                                              ))}
                                            </select>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                                <div className="flex items-center justify-end gap-2 flex-wrap">
                                  {stop.status === 'assigned' && isManager && (
                                    <button
                                      type="button"
                                      disabled={pickingOrderId === stop.order_id}
                                      onClick={() => handleCompletePicking(stop.order_id)}
                                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                      <AppIcon name="box-seam" size={12} />
                                      <span>
                                        {pickingOrderId === stop.order_id
                                          ? 'Descontando FEFO...'
                                          : 'Confirmar Alistamiento FEFO (Picking)'}
                                      </span>
                                    </button>
                                  )}

                                  {['assigned', 'in_transit'].includes(stop.status) && isManager && (
                                    <button
                                      type="button"
                                      onClick={() => openSingleReturnModal(stop)}
                                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold"
                                    >
                                      Devolución / Rechazo
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {isManager && route.status !== 'completed' && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => openCloseRouteModal(route)}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <AppIcon name="check2-square" size={13} />
                          <span>Cerrar Ruta / Registrar Devolución</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <RouteFormModal
        isOpen={showRouteForm}
        onClose={() => setShowRouteForm(false)}
        orders={pendingOrders}
        drivers={drivers}
        onSubmit={handleCreateRoute}
        creating={creatingRoute}
      />

      <Modal
        isOpen={!!closeModalRoute}
        onClose={() => setCloseModalRoute(null)}
        title={closeModalRoute ? `Cerrar Ruta ${closeModalRoute.route_code} · Zona ${closeModalRoute.delivery_zone}` : ''}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCloseModalRoute(null)}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={closingRoute}
              onClick={handleSubmitCloseRoute}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-lime-400 hover:bg-slate-800 disabled:opacity-50"
            >
              {closingRoute ? 'Cerrando Ruta...' : 'Confirmar Cierre de Ruta'}
            </button>
          </>
        }
      >
        {closeModalRoute && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Define el resultado final de cada pedido en la ruta. Las devoluciones o rechazos reingresan automáticamente a inventario (Cuarentena Devoluciones / Restock / Merma) y recalculan el monto facturable.
            </p>
            {(closeModalRoute.stops || []).filter((s) => s.status !== 'cancelled').map((stop) => {
              const cfg = outcomesState[stop.order_id] || { outcome: 'delivered_full', reason: '', disposition: 'quarantine', returnQty: {} };
              return (
                <div key={stop.order_id} className="rounded-2xl border border-slate-200 p-3.5 space-y-2.5 bg-slate-50/70">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <span className="font-mono font-bold text-xs text-slate-900">#PED-{stop.order_id}</span>{' '}
                      <span className="text-xs font-bold text-slate-800">{stop.client_name}</span>
                      <p className="text-[11px] text-slate-500">{stop.destination} · {formatCOP(stop.amount, true)}</p>
                    </div>
                    <select
                      value={cfg.outcome}
                      onChange={(e) =>
                        setOutcomesState((prev) => ({
                          ...prev,
                          [stop.order_id]: { ...cfg, outcome: e.target.value },
                        }))
                      }
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                    >
                      <option value="delivered_full">Entrega Total</option>
                      <option value="partial_return">Entrega Parcial (Devolución)</option>
                      <option value="full_reject">Rechazo Total</option>
                    </select>
                  </div>

                  {cfg.outcome !== 'delivered_full' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
                      <input
                        type="text"
                        placeholder="Motivo de devolución o rechazo..."
                        value={cfg.reason}
                        onChange={(e) =>
                          setOutcomesState((prev) => ({
                            ...prev,
                            [stop.order_id]: { ...cfg, reason: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                      <select
                        value={cfg.disposition}
                        onChange={(e) =>
                          setOutcomesState((prev) => ({
                            ...prev,
                            [stop.order_id]: { ...cfg, disposition: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        <option value="quarantine">Reingresar a Cuarentena</option>
                        <option value="restock">Reingresar Apto (Restock)</option>
                        <option value="waste">Dar de Baja (Merma)</option>
                      </select>

                      {cfg.outcome === 'partial_return' && (stop.items || []).length > 0 && (
                        <div className="sm:col-span-2 space-y-1.5 pt-1">
                          <p className="text-[10px] font-bold uppercase text-slate-500">Cantidades Devueltas por Ítem</p>
                          {stop.items.map((it) => (
                            <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
                              <span>
                                {it.ingredient_name} (Despachado: {it.quantity_dispatched || it.quantity_ordered} {it.unit})
                              </span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max={it.quantity_dispatched || it.quantity_ordered}
                                value={cfg.returnQty?.[it.id] ?? ''}
                                onChange={(e) =>
                                  setOutcomesState((prev) => ({
                                    ...prev,
                                    [stop.order_id]: {
                                      ...cfg,
                                      returnQty: { ...(cfg.returnQty || {}), [it.id]: e.target.value },
                                    },
                                  }))
                                }
                                className="w-28 px-2 py-1 rounded-lg border border-slate-200 text-right font-mono"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!returnOrderModal}
        onClose={() => setReturnOrderModal(null)}
        title={returnOrderModal ? `Registrar Devolución · #PED-${returnOrderModal.order_id}` : ''}
        footer={
          <>
            <button
              type="button"
              onClick={() => setReturnOrderModal(null)}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submittingReturn}
              onClick={handleSubmitSingleReturn}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-lime-400 hover:bg-slate-800 disabled:opacity-50"
            >
              {submittingReturn ? 'Registrando...' : 'Guardar Devolución'}
            </button>
          </>
        }
      >
        {returnOrderModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Tipo</label>
                <select
                  value={returnType}
                  onChange={(e) => setReturnType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                >
                  <option value="partial">Entrega Parcial</option>
                  <option value="full_reject">Rechazo Total</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Disposición Bodega</label>
                <select
                  value={returnDisposition}
                  onChange={(e) => setReturnDisposition(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                >
                  <option value="quarantine">Cuarentena Devoluciones</option>
                  <option value="restock">Restock Apto</option>
                  <option value="waste">Merma / Destrucción</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Motivo</label>
              <input
                type="text"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Ej: Empaque averiado, temperatura, local cerrado..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            {returnType === 'partial' && (returnOrderModal.items || []).length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold uppercase text-slate-500">Cantidades Devueltas</p>
                {returnOrderModal.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
                    <span>
                      {it.ingredient_name} ({it.quantity_dispatched || it.quantity_ordered} {it.unit})
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max={it.quantity_dispatched || it.quantity_ordered}
                      value={returnQuantities[it.id] ?? ''}
                      onChange={(e) =>
                        setReturnQuantities((prev) => ({ ...prev, [it.id]: e.target.value }))
                      }
                      placeholder="0"
                      className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-right"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
```

### frontend/src/pages/Login.jsx

```jsx
import React, { useState } from 'react';
import { auth } from '../services/api';
import AppIcon, { MicroMasterLogo } from '../components/AppIcon';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Control de registro y roles: envia el correo y la contrasena a la ruta /api/auth/login; si el backend valida el usuario devuelve el token y el JSON del perfil
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await auth.login(email, password);
      localStorage.setItem('micromaster_token', res.data.token);
      localStorage.setItem('micromaster_user', JSON.stringify(res.data.user));
      onLogin(res.data.user, res.data.token);
    } catch (err) {
      const data = err.response?.data;
      const status = data?.status;

      if (status === 'PENDING' || status === 'REJECTED') {
        setNotice(data?.error || 'Tu cuenta aún no está habilitada por el Administrador.');
      } else {
        setError(data?.error || data?.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
      }
    }
    setLoading(false);
  };

  // Control de vistas: renderiza el formulario de inicio de sesion seguro
  return (
    <div className="min-h-dvh bg-cream technical-grid flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden animate-fade-in">
        <div className="lg:col-span-5 bg-slate-900 text-white p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <MicroMasterLogo size={42} />
                <div>
                  <h1 className="text-lg font-black tracking-tight leading-none">
                    MICRO<span className="text-lime-400">MASTER</span>
                  </h1>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50 block mt-0.5">
                    Food ERP & Cold Chain
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-lime-400/15 border border-lime-400/30 text-lime-400 text-[10px] font-mono font-bold">
                BPM · INVIMA
              </span>
            </div>

            <div className="mt-6 space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug text-white">
                Control de Planta Alimenticia, Lotes FEFO y Distribución B2B.
              </h2>
              <p className="text-xs text-white/65 leading-relaxed">
                Trazabilidad desde el muelle de recepción (ASN/Factura), escandallo de recetas industriales y control de mermas hasta la entrega refrigerada con liquidación de caja.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-1.5 text-lime-400 text-xs font-mono font-bold">
                  <AppIcon name="scale" size={14} />
                  <span>WIP · Balance</span>
                </div>
                <p className="text-[10px] text-white/50 mt-0.5">Trazabilidad MP → PT y control de rendimientos</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-1.5 text-lime-400 text-xs font-mono font-bold">
                  <AppIcon name="qr-code-scan" size={14} />
                  <span>100% FEFO</span>
                </div>
                <p className="text-[10px] text-white/50 mt-0.5">Rotación estricta por vencimiento</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/40">
            <span>PLANTA CENTRAL · COLOMBIA (COP)</span>
            <span>v2.5.0</span>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-extrabold text-slate-900">Ingreso de Personal Autorizado</h2>
              <p className="text-xs text-slate-500">Autenticación por rol operativo RBAC</p>
            </div>

            {error && (
              <div className="mb-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-center gap-2">
                <AppIcon name="exclamation-octagon-fill" size={15} className="text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="mb-3 p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs font-medium text-amber-900 flex items-center gap-2">
                <AppIcon name="hourglass-split" size={15} className="text-amber-600 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 block">
                  Correo Corporativo
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 focus:ring-2 focus:ring-lime-400 focus:border-slate-900 outline-none transition-colors"
                  placeholder="operador@micromaster.com"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 block">
                  Contraseña de Turno
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-sm text-slate-900 focus:ring-2 focus:ring-lime-400 focus:border-slate-900 outline-none transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-lime-400 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider btn-press transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <AppIcon name="box-arrow-in-right" size={15} />
                {loading ? 'VERIFICANDO CREDENCIALES...' : 'INGRESAR A PLANTA'}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-200/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Acceso restringido a personal de planta</span>
            <span className="font-mono">Plataforma Web ERP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### frontend/src/pages/MicroCost.jsx

```jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation, useNavigate } from 'react-router-dom';
import { cost } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import { hasModuleAccess, can } from '../constants/roles';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

const VIEW_META = {
  tablero: {
    title: 'Inicio · Tablero de Cocina',
    desc: 'Supervisión operativa de tandas WIP, recetas BOM y balance de masas',
    badge: 'SUPERVISIÓN PLANTA',
    color: 'lime',
  },
  recetas: {
    title: 'Fase 1: Catálogo de Recetas (BOM) & Simulador',
    desc: 'Formulación técnica con vida útil, unidades controladas, tolerancia de merma y simulación de escala',
    badge: 'BOM & COSTEO',
    color: 'lime',
  },
  tandas: {
    title: 'Fase 2: Iniciar Tanda · Tránsito a WIP',
    desc: 'Validación FEFO obligatoria, descuento inmediato a Inventario en Proceso (WIP) y hoja de ruta',
    badge: 'TRÁNSITO A WIP',
    color: 'lime',
  },
  cierre: {
    title: 'Fase 3: Cierre por Balance de Masas',
    desc: 'Alta de Producto Terminado, merma física en báscula y cálculo automático de merma invisible',
    badge: 'BALANCE DE MASAS',
    color: 'terracotta',
  },
  insumos: {
    title: 'Disponibilidad de Insumos',
    desc: 'Check automático de existencias aptas en bodega (no vencidas ni en cuarentena) contra recetas',
    badge: 'DISPONIBILIDAD FEFO',
    color: 'slate',
  },
};

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function round4(num) {
  return Math.round((Number(num) + Number.EPSILON) * 10000) / 10000;
}

function normalizeUnit(u) {
  const s = String(u || '').toLowerCase().trim();
  if (['kg', 'kgs', 'kilo', 'kilos'].includes(s)) return 'kg';
  if (['g', 'gr', 'grs', 'gramo', 'gramos'].includes(s)) return 'g';
  if (['litro', 'litros', 'l', 'lt', 'lts'].includes(s)) return 'litro';
  if (['ml', 'cc', 'mililitro', 'mililitros'].includes(s)) return 'ml';
  if (['unidad', 'unidades', 'und', 'u'].includes(s)) return 'unidad';
  return s || 'kg';
}

function convertUnitQty(qty, fromUnit, toUnit) {
  const q = parseFloat(qty) || 0;
  const from = normalizeUnit(fromUnit);
  const to = normalizeUnit(toUnit);
  if (from === to) return q;
  if (from === 'g' && to === 'kg') return q / 1000;
  if (from === 'kg' && to === 'g') return q * 1000;
  if (from === 'ml' && to === 'litro') return q / 1000;
  if (from === 'litro' && to === 'ml') return q * 1000;
  return q;
}

function toMassKg(qty, unit) {
  const q = parseFloat(qty) || 0;
  const u = normalizeUnit(unit);
  if (u === 'kg' || u === 'litro') return q;
  if (u === 'g' || u === 'ml') return q / 1000;
  return null;
}

function compatibleUnitsFor(baseUnit) {
  const u = normalizeUnit(baseUnit);
  if (u === 'kg' || u === 'g') return ['kg', 'g'];
  if (u === 'litro' || u === 'ml') return ['litro', 'ml'];
  if (u === 'unidad') return ['unidad'];
  return ['kg', 'g', 'litro', 'ml', 'unidad'];
}

function printProductionOrder(order) {
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) {
    alert('Por favor habilita las ventanas emergentes en tu navegador para imprimir la hoja de ruta.');
    return;
  }
  const dateStr = new Date(order.started_at || order.created_at || Date.now()).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const items = order.bom_snapshot || [];

  w.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8"/>
  <title>Hoja de Ruta WIP ${order.order_code}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 28px; color: #0f172a; line-height: 1.4; }
    .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
    .title { font-size: 20px; font-weight: 800; text-transform: uppercase; margin: 0; }
    .subtitle { font-size: 11px; color: #475569; margin: 2px 0 0 0; text-transform: uppercase; letter-spacing: 0.1em; }
    .badge { background: #0f172a; color: #fff; padding: 5px 12px; border-radius: 6px; font-family: monospace; font-size: 14px; font-weight: 700; }
    .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 20px; font-size: 12px; }
    .meta-item b { display: block; font-size: 10px; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; }
    .meta-item span { font-weight: 700; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px; }
    th { background: #0f172a; color: #fff; text-align: left; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
    td { padding: 9px 10px; border-bottom: 1px solid #cbd5e1; vertical-align: top; }
    .lot-chip { display: inline-block; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px 6px; font-family: monospace; font-size: 11px; margin: 1px 4px 1px 0; }
    .chk { width: 20px; height: 20px; border: 1.5px solid #0f172a; border-radius: 4px; display: inline-block; }
    .notice { font-size: 11px; color: #334155; background: #f1f5f9; padding: 10px 12px; border-radius: 6px; border-left: 4px solid #0f172a; margin-bottom: 20px; }
    .closure-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8fafc; border: 1.5px solid #0f172a; border-radius: 8px; padding: 14px; margin-bottom: 18px; }
    .closure-box b { display: block; font-size: 10px; text-transform: uppercase; color: #475569; margin-bottom: 8px; }
    .closure-line { height: 32px; border-bottom: 1.5px solid #0f172a; text-align: right; font-size: 15px; font-weight: 700; padding-top: 8px; }
    .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; }
    .sig-line { border-top: 1px solid #0f172a; padding-top: 6px; text-align: center; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    @media print { body { padding: 15px; } .badge, th { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">MicroMaster · Planta de Transformación (WIP)</h1>
      <p class="subtitle">Hoja de Ruta de Producción & Trazabilidad FEFO (Zona Limpia -> Proceso)</p>
    </div>
    <div class="badge">${order.order_code}</div>
  </div>

  <div class="meta-grid">
    <div class="meta-item"><b>Receta / Fórmula:</b><span>${order.recipe?.name || 'Receta'}</span></div>
    <div class="meta-item"><b>Meta Planificada:</b><span>${order.target_quantity} ${order.target_unit || 'kg'}</span></div>
    <div class="meta-item"><b>Supervisor Emisor:</b><span>${order.supervisor?.name || 'Supervisor'}</span></div>
    <div class="meta-item"><b>Inicio WIP:</b><span>${dateStr}</span></div>
  </div>

  <div class="notice">
    <strong>PROTOCOLO BPM DE PISO:</strong> La materia prima abajo detallada ya fue descontada de bodega a Inventario en Proceso (WIP) según los lotes FEFO indicados. El operario ejecuta el proceso sin usar terminales ni celulares, y al finalizar pesa únicamente el Producto Terminado y la Merma Física en báscula para el cierre de turno.
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 28px;">#</th>
        <th>Insumo Requerido</th>
        <th style="text-align: right; width: 120px;">Cant. Descontada WIP</th>
        <th>Lotes FEFO Asignados</th>
        <th style="text-align: center; width: 65px;">Verif.</th>
      </tr>
    </thead>
    <tbody>
      ${items.map((it, idx) => {
        const lotsHtml = Array.isArray(it.lots_used) && it.lots_used.length > 0
          ? it.lots_used.map((l) => `<span class="lot-chip">${l.batch_code}: ${l.quantity} ${it.unit}</span>`).join('')
          : '<span style="color:#64748b">FEFO estándar</span>';
        return `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${it.name}</strong></td>
            <td style="text-align: right; font-family: monospace; font-weight: 700;">${it.theoretical_quantity} ${it.unit}</td>
            <td>${lotsHtml}</td>
            <td style="text-align: center;"><div class="chk"></div></td>
          </tr>
        `;
      }).join('')}
    </tbody>
  </table>

  <div class="closure-grid">
    <div class="closure-box">
      <b>1. Producto Terminado Real Obtenido (Báscula Zona Limpia):</b>
      <div class="closure-line">_____________ kg</div>
    </div>
    <div class="closure-box">
      <b>2. Merma Física Recolectada (Recortes / Huesos / Desperdicio):</b>
      <div class="closure-line">_____________ kg</div>
    </div>
  </div>

  <div style="font-size: 11px; color: #475569; margin-bottom: 16px;">
    <b>Observaciones del turno:</b>
    <div style="height: 36px; border-bottom: 1px dotted #94a3b8;"></div>
  </div>

  <div class="signatures">
    <div class="sig-line">Firma Operario de Planta</div>
    <div class="sig-line">Firma Supervisor / Cierre de Turno</div>
  </div>
</body>
</html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 350);
}

export default function MicroCost({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const navigate = useNavigate();
  const rawView = location.pathname === '/cost' ? 'tablero' : location.pathname.split('/')[2] || 'tablero';
  const view = rawView === 'simulador' ? 'recetas' : rawView;

  const [recipes, setRecipes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [productionOrders, setProductionOrders] = useState([]);

  const [recipeTab, setRecipeTab] = useState('catalogo');
  const [recipeName, setRecipeName] = useState('');
  const [wastePercentage, setWastePercentage] = useState(5);
  const [baseYieldKg, setBaseYieldKg] = useState('');
  const [shelfLifeDays, setShelfLifeDays] = useState(15);
  const [wasteTolerancePct, setWasteTolerancePct] = useState(3);
  const [bomItems, setBomItems] = useState([]);
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [expandedRecipeId, setExpandedRecipeId] = useState(null);

  const [tandaRecipeId, setTandaRecipeId] = useState('');
  const [tandaTargetKg, setTandaTargetKg] = useState('');
  const [tandaNotes, setTandaNotes] = useState('');
  const [tandaShortages, setTandaShortages] = useState([]);
  const [isEmitting, setIsEmitting] = useState(false);

  const [selectedOrderForClose, setSelectedOrderForClose] = useState(null);
  const [closeActualKg, setCloseActualKg] = useState('');
  const [closePhysicalWasteKg, setClosePhysicalWasteKg] = useState('0');
  const [closeNotes, setCloseNotes] = useState('');
  const [isClosing, setIsClosing] = useState(false);

  const [simulation, setSimulation] = useState(null);
  const [simQuantity, setSimQuantity] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const [formError, setFormError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const canAccess = hasModuleAccess(role, 'recipes_production');
  const canCreate = can(role, 'create');

  const searchInputRef = useRef(null);

  const fetchBaseData = () => {
    if (!canAccess) return;
    cost.getRecipes().then((res) => setRecipes(res.data.recipes || [])).catch(() => {});
    cost.getIngredients().then((res) => setIngredients(res.data.ingredients || [])).catch(() => {});
    cost.getProductionOrders().then((res) => setProductionOrders(res.data.orders || [])).catch(() => {});
  };

  useEffect(() => {
    fetchBaseData();
  }, [canAccess]);

  useEffect(() => {
    if (savedMsg) {
      const t = setTimeout(() => setSavedMsg(''), 5500);
      return () => clearTimeout(t);
    }
  }, [savedMsg]);

  const filteredSearchIngredients = useMemo(() => {
    if (!ingredientSearch.trim()) return [];
    const term = ingredientSearch.toLowerCase();
    return ingredients
      .filter(
        (ing) =>
          (ing.name?.toLowerCase().includes(term) || ing.sku?.toLowerCase().includes(term)) &&
          !bomItems.some((b) => b.ingredient_id === ing.id)
      )
      .slice(0, 8);
  }, [ingredientSearch, ingredients, bomItems]);

  const addIngredientToBom = (ing) => {
    const baseU = normalizeUnit(ing.unit || 'kg');
    setBomItems([
      ...bomItems,
      {
        ingredient_id: ing.id,
        name: ing.name,
        base_unit: baseU,
        unit: baseU,
        unit_cost: Number(ing.cost_per_unit || 0),
        quantity: 1,
      },
    ]);
    setIngredientSearch('');
    setIsSearchOpen(false);
  };

  const updateBomItem = (index, field, value) => {
    const updated = [...bomItems];
    updated[index] = { ...updated[index], [field]: value };
    setBomItems(updated);
  };

  const removeBomItem = (index) => {
    setBomItems(bomItems.filter((_, idx) => idx !== index));
  };

  const theoreticalBomSummary = useMemo(() => {
    let totalMassKg = 0;
    let baseCost = 0;

    bomItems.forEach((item) => {
      const q = parseFloat(item.quantity) || 0;
      const qtyInBase = convertUnitQty(q, item.unit, item.base_unit || item.unit);
      const c = parseFloat(item.unit_cost) || 0;
      const mass = toMassKg(q, item.unit);
      if (mass !== null) totalMassKg += mass;
      baseCost += qtyInBase * c;
    });

    const explicitYield = parseFloat(baseYieldKg);
    const effectiveYield = !Number.isNaN(explicitYield) && explicitYield > 0 ? explicitYield : totalMassKg;

    const wastePct = parseFloat(wastePercentage) || 0;
    const wasteImpact = baseCost * (wastePct / 100);
    const totalCost = baseCost + wasteImpact;
    const costPerKg = effectiveYield > 0 ? totalCost / effectiveYield : 0;

    return {
      totalWeight: round4(effectiveYield),
      baseCost: round2(baseCost),
      wasteImpact: round2(wasteImpact),
      totalCost: round2(totalCost),
      costPerKg: round2(costPerKg),
    };
  }, [bomItems, wastePercentage, baseYieldKg]);

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (!canCreate) return;
    setFormError('');

    if (!recipeName.trim()) {
      setFormError('Ingresa el nombre oficial de la receta.');
      return;
    }
    if (bomItems.length === 0) {
      setFormError('La fórmula debe contener al menos un insumo en el BOM.');
      return;
    }
    if (bomItems.some((i) => !i.quantity || parseFloat(i.quantity) <= 0)) {
      setFormError('Digita una cantidad neta válida para cada insumo de la receta.');
      return;
    }

    try {
      const payload = {
        name: recipeName.trim(),
        waste_percentage: parseFloat(wastePercentage) || 0,
        base_yield_kg: parseFloat(baseYieldKg) > 0 ? parseFloat(baseYieldKg) : undefined,
        shelf_life_days: parseInt(shelfLifeDays, 10) || 15,
        waste_tolerance_pct: parseFloat(wasteTolerancePct) >= 0 ? parseFloat(wasteTolerancePct) : 3,
        ingredients: bomItems.map((item) => ({
          ingredient_id: item.ingredient_id,
          quantity: parseFloat(item.quantity),
          unit: item.unit,
          unit_cost: item.unit_cost,
        })),
      };

      const res = await cost.createRecipe(payload);
      setRecipes([res.data.recipe, ...recipes]);
      setRecipeName('');
      setWastePercentage(5);
      setBaseYieldKg('');
      setShelfLifeDays(15);
      setWasteTolerancePct(3);
      setBomItems([]);
      setSavedMsg(`Receta «${res.data.recipe.name}» formulada y guardada con éxito.`);
    } catch (err) {
      const errMsg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err.response?.data?.message;
      setFormError(errMsg || 'Error al guardar la receta en el servidor.');
    }
  };

  const selectedTandaRecipe = useMemo(() => {
    return recipes.find((r) => r.id === parseInt(tandaRecipeId, 10));
  }, [tandaRecipeId, recipes]);

  const explodedTandaBom = useMemo(() => {
    if (!selectedTandaRecipe || !tandaTargetKg || parseFloat(tandaTargetKg) <= 0) return null;
    const target = parseFloat(tandaTargetKg);
    const fallbackSum = (selectedTandaRecipe.ingredients || []).reduce(
      (acc, i) => acc + (parseFloat(i.pivot?.quantity) || 0),
      0
    );
    const baseYield = parseFloat(selectedTandaRecipe.base_yield_kg) > 0
      ? parseFloat(selectedTandaRecipe.base_yield_kg)
      : Math.max(fallbackSum, 0.001);
    const scaleFactor = target / baseYield;

    const items = (selectedTandaRecipe.ingredients || []).map((ing) => {
      const pivotQty = parseFloat(ing.pivot?.quantity) || 0;
      const pivotUnit = ing.pivot?.unit || ing.unit;
      const qtyInBase = convertUnitQty(pivotQty, pivotUnit, ing.unit);
      const scaledQty = round4(qtyInBase * scaleFactor);
      const unitCost = parseFloat(ing.pivot?.unit_cost || ing.cost_per_unit || 0);
      const subtotal = round2(scaledQty * unitCost);
      const availableApt = parseFloat(
        ingredients.find((x) => x.id === ing.id)?.available_stock ?? 0
      );

      return {
        ingredient_id: ing.id,
        name: ing.name,
        unit: ing.unit,
        theoretical_quantity: scaledQty,
        unit_cost: unitCost,
        subtotal,
        available_apt: round4(availableApt),
        has_stock: availableApt >= scaledQty,
      };
    });

    const baseCost = items.reduce((acc, i) => acc + i.subtotal, 0);
    const wasteVal = baseCost * ((parseFloat(selectedTandaRecipe.waste_percentage) || 0) / 100);
    const totalCost = baseCost + wasteVal;
    const missingAny = items.some((i) => !i.has_stock);

    return {
      items,
      scaleFactor: round2(scaleFactor),
      baseCost: round2(baseCost),
      wasteVal: round2(wasteVal),
      totalCost: round2(totalCost),
      costPerKg: round2(totalCost / target),
      missingAny,
    };
  }, [selectedTandaRecipe, tandaTargetKg, ingredients]);

  const handleEmitProductionOrder = async () => {
    if (!selectedTandaRecipe || !tandaTargetKg) return;
    setIsEmitting(true);
    setFormError('');
    setTandaShortages([]);
    try {
      const res = await cost.createProductionOrder({
        recipe_id: selectedTandaRecipe.id,
        target_quantity: parseFloat(tandaTargetKg),
        notes: tandaNotes.trim() || undefined,
      });

      const newOrder = res.data.order;
      setProductionOrders([newOrder, ...productionOrders]);
      setTandaRecipeId('');
      setTandaTargetKg('');
      setTandaNotes('');
      setSavedMsg(res.data.message || `Tanda ${newOrder.order_code} iniciada y descontada a WIP.`);

      fetchBaseData();
      printProductionOrder(newOrder);
    } catch (err) {
      if (Array.isArray(err.response?.data?.shortages)) {
        setTandaShortages(err.response.data.shortages);
      }
      setFormError(err.response?.data?.message || 'Error al iniciar la orden de producción.');
    } finally {
      setIsEmitting(false);
    }
  };

  const activeOrdersForClose = useMemo(() => {
    return productionOrders.filter((o) => o.status === 'in_progress');
  }, [productionOrders]);

  const completedOrders = useMemo(() => {
    return productionOrders.filter((o) => o.status === 'completed');
  }, [productionOrders]);

  const totalPhysicalWasteKg = useMemo(() => {
    return round2(
      completedOrders.reduce((acc, o) => acc + (parseFloat(o.physical_waste_kg) || 0), 0)
    );
  }, [completedOrders]);

  const handleSelectOrderToClose = (order) => {
    setSelectedOrderForClose(order);
    setCloseActualKg(order.target_quantity || '');
    setClosePhysicalWasteKg('0');
    setCloseNotes('');
    setFormError('');
  };

  const wipCloseSummary = useMemo(() => {
    if (!selectedOrderForClose) {
      return { rows: [], inputTotalKg: 0, totalRealCost: 0 };
    }

    const lotConsumptions = selectedOrderForClose.lot_consumptions || [];
    let rows = [];
    let inputTotalKg = 0;
    let totalRealCost = 0;

    if (lotConsumptions.length > 0) {
      rows = lotConsumptions.map((c) => {
        const qty = parseFloat(c.quantity_used) || 0;
        const unit = c.ingredient?.unit || 'kg';
        const cost = parseFloat(c.unit_cost) || 0;
        const subtotal = round2(qty * cost);
        const mass = toMassKg(qty, unit);
        if (mass !== null) inputTotalKg += mass;
        totalRealCost += subtotal;
        return {
          key: `lc-${c.id}`,
          batch_code: c.raw_batch?.batch_code || 'Lote FEFO',
          name: c.ingredient?.name || 'Insumo',
          quantity: round4(qty),
          unit,
          unit_cost: cost,
          subtotal,
        };
      });
    } else {
      rows = (selectedOrderForClose.bom_snapshot || []).map((s, idx) => {
        const qty = parseFloat(s.theoretical_quantity) || 0;
        const unit = s.unit || 'kg';
        const cost = parseFloat(s.unit_cost) || 0;
        const subtotal = round2(qty * cost);
        const mass = toMassKg(qty, unit);
        if (mass !== null) inputTotalKg += mass;
        totalRealCost += subtotal;
        return {
          key: `snap-${idx}`,
          batch_code: 'Estimado BOM',
          name: s.name || 'Insumo',
          quantity: round4(qty),
          unit,
          unit_cost: cost,
          subtotal,
        };
      });
    }

    if (inputTotalKg <= 0) {
      inputTotalKg = parseFloat(selectedOrderForClose.target_quantity) || 0;
    }

    return {
      rows,
      inputTotalKg: round4(inputTotalKg),
      totalRealCost: round2(totalRealCost),
    };
  }, [selectedOrderForClose]);

  const massBalancePreview = useMemo(() => {
    const inputKg = wipCloseSummary.inputTotalKg;
    const totalCost = wipCloseSummary.totalRealCost;
    const actualKg = parseFloat(closeActualKg) || 0;
    const physicalWasteKg = Math.max(0, parseFloat(closePhysicalWasteKg) || 0);
    const maxAllowedKg = round4(inputKg * 1.15);
    const exceedsMax = inputKg > 0 && (actualKg + physicalWasteKg) > maxAllowedKg;
    const invisibleWasteKg = Math.max(0, round4(inputKg - actualKg - physicalWasteKg));
    const yieldPct = inputKg > 0 ? round2((actualKg / inputKg) * 100) : 0;
    const realUnitCost = actualKg > 0 ? round2(totalCost / actualKg) : 0;

    return {
      inputKg,
      totalCost,
      actualKg,
      physicalWasteKg,
      maxAllowedKg,
      exceedsMax,
      invisibleWasteKg,
      yieldPct,
      realUnitCost,
    };
  }, [wipCloseSummary, closeActualKg, closePhysicalWasteKg]);

  const handleExecuteCloseProduction = async () => {
    if (!selectedOrderForClose) return;
    const actual = parseFloat(closeActualKg);
    const physWaste = parseFloat(closePhysicalWasteKg);

    if (Number.isNaN(actual) || actual <= 0) {
      setFormError('Digita una cantidad válida de Producto Terminado obtenido (> 0).');
      return;
    }
    if (Number.isNaN(physWaste) || physWaste < 0) {
      setFormError('Digita una Merma Física válida (>= 0 kg).');
      return;
    }
    if (massBalancePreview.exceedsMax) {
      setFormError(`Balance de masas excedido: Producto Terminado + Merma Física supera el máximo de ${massBalancePreview.maxAllowedKg} kg (115% del WIP ingresado).`);
      return;
    }

    setIsClosing(true);
    setFormError('');
    try {
      const payload = {
        actual_quantity: actual,
        physical_waste_kg: physWaste,
        notes: closeNotes.trim() || undefined,
      };

      const res = await cost.closeProductionOrder(selectedOrderForClose.id, payload);
      const updatedOrder = res.data.order;

      setProductionOrders(productionOrders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
      setSelectedOrderForClose(null);
      setCloseActualKg('');
      setClosePhysicalWasteKg('0');
      setCloseNotes('');
      setSavedMsg(res.data.message);

      fetchBaseData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error al ejecutar el cierre por balance de masas.');
    } finally {
      setIsClosing(false);
    }
  };

  const handleSimulate = async (recipeOverride = null, qtyOverride = null) => {
    const targetRecipe = recipeOverride || selectedRecipe;
    const targetQty = qtyOverride || simQuantity;
    if (!targetRecipe || !targetQty) return;
    setFormError('');
    try {
      const res = await cost.simulateScale({
        recipe_id: targetRecipe.id,
        quantity_kg: parseFloat(targetQty),
      });
      setSimulation(res.data);
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo simular la escala.');
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center">
          <div className="text-6xl mb-4"><AppIcon name="lock-fill" aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-2">No tienes permisos para acceder al módulo de Producción.</p>
        </div>
      </div>
    );
  }

  const meta = VIEW_META[view] || VIEW_META.tablero;
  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none bg-white transition-all';
  const labelClass = 'text-xs uppercase tracking-wider text-slate-500 mb-1 block font-semibold';

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{meta.title}</h1>
          <p className="text-xs sm:text-sm text-slate-500">{meta.desc}</p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={meta.badge} color={meta.color} />
        </div>
      </div>

      {formError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm flex items-start gap-2 animate-slide-up">
          <AppIcon name="exclamation-octagon-fill" className="text-lg shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{formError}</p>
            {tandaShortages.length > 0 && (
              <ul className="text-xs list-disc pl-4 space-y-0.5">
                {tandaShortages.map((s) => (
                  <li key={s.ingredient_id}>
                    <strong>{s.name}</strong>: requiere {s.required} {s.unit}, disponible apto {s.available} {s.unit} (faltan <strong>{s.missing} {s.unit}</strong>)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {savedMsg && (
        <div className="p-4 bg-lime-50 border border-lime-300 text-lime-900 rounded-2xl text-sm flex items-center gap-2 animate-slide-up">
          <AppIcon name="check-circle-fill" className="text-lg text-[#3F5600] shrink-0" aria-hidden="true" />
          <span className="font-semibold">{savedMsg}</span>
        </div>
      )}

      {view === 'tablero' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
            <FreshCard title="Recetas Formuladas" value={recipes.length} subtitle="Fórmulas con BOM" icon="clipboard-data" color="lime" />
            <FreshCard title="Tandas Activas (WIP)" value={activeOrdersForClose.length} subtitle="En proceso en cocina" icon="fire" color="terracotta" />
            <FreshCard title="Tandas Cerradas" value={completedOrders.length} subtitle="Balance de masas aplicado" icon="check2-all" color="lime" />
            <FreshCard title="Merma Física (OP)" value={`${totalPhysicalWasteKg} kg`} subtitle="Desperdicio físico registrado" icon="scale" color="slate" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                  <AppIcon name="clock-history" className="text-amber-500" /> Tandas en Proceso WIP ({activeOrdersForClose.length})
                </h2>
                <button
                  onClick={() => navigate('/cost/tandas')}
                  className="text-xs font-bold text-lime-600 hover:text-lime-700 flex items-center gap-1"
                >
                  <AppIcon name="plus-circle" /> Nueva Tanda WIP
                </button>
              </div>

              <div className="space-y-3">
                {activeOrdersForClose.map((order) => (
                  <div key={order.id} className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border">
                          {order.order_code}
                        </span>
                        <p className="font-bold text-slate-900 text-sm mt-1">{order.recipe?.name}</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Meta: {order.target_quantity} {order.target_unit}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-amber-200/60 text-xs">
                      <span className="text-slate-500">Valor WIP Descontado: {formatCOP(order.theoretical_cost)}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => printProductionOrder(order)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 flex items-center gap-1"
                        >
                          <AppIcon name="printer" /> Hoja Ruta
                        </button>
                        <button
                          onClick={() => {
                            handleSelectOrderToClose(order);
                            navigate('/cost/cierre');
                          }}
                          className="px-3 py-1 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 flex items-center gap-1"
                        >
                          <AppIcon name="check2" /> Cerrar Tanda
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {activeOrdersForClose.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No hay tandas WIP activas en este momento.</p>
                )}
              </div>
            </div>

            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                  <AppIcon name="egg-fried" className="text-lime-600" /> Catálogo Rápido de Recetas
                </h2>
                <button
                  onClick={() => navigate('/cost/recetas')}
                  className="text-xs font-bold text-lime-600 hover:text-lime-700 flex items-center gap-1"
                >
                  <AppIcon name="sliders" /> Ver Todas / Simular
                </button>
              </div>

              <div className="space-y-3">
                {recipes.slice(0, 4).map((recipe) => (
                  <div key={recipe.id} className="p-3.5 rounded-2xl border border-slate-200 bg-white/60 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{recipe.name}</p>
                      <p className="text-xs text-slate-500">
                        Base: {recipe.base_yield_kg || 1} kg · Vida útil: {recipe.shelf_life_days || 15}d · Merma: {recipe.waste_percentage}%
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold bg-lime-400/20 text-[#2D3F00] px-2.5 py-1 rounded-lg border border-lime-300 whitespace-nowrap">
                      {formatCOP(recipe.total_cost || 0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'recetas' && (
        <div className="space-y-5">
          <div className="inline-flex rounded-2xl bg-slate-200/70 p-1 border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRecipeTab('catalogo')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                recipeTab === 'catalogo' ? 'bg-slate-900 text-lime-400 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AppIcon name="egg-fried" size={14} />
              Formulación & Catálogo BOM
            </button>
            <button
              type="button"
              onClick={() => setRecipeTab('simulador')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                recipeTab === 'simulador' ? 'bg-slate-900 text-lime-400 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AppIcon name="calculator" size={14} />
              Simulador de Escala & Margen
            </button>
          </div>

          {recipeTab === 'catalogo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white/90 rounded-3xl border border-slate-200 p-5 md:p-6 space-y-5 shadow-sm">
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <AppIcon name="pencil-square" className="text-lime-600" /> Formulación de la Receta (BOM)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Estructura matemática con unidades controladas, rendimiento base, vida útil del lote PT y tolerancia de merma.
                  </p>
                </div>

                <form onSubmit={handleSaveRecipe} className="space-y-4">
                  <div>
                    <label className={labelClass}>Nombre de la Receta / Producto</label>
                    <input
                      type="text"
                      value={recipeName}
                      onChange={(e) => setRecipeName(e.target.value)}
                      placeholder="Ej: Chorizo Artesanal de Cerdo"
                      className={inputClass}
                      disabled={!canCreate}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelClass}>Rendimiento Base (kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={baseYieldKg}
                        onChange={(e) => setBaseYieldKg(e.target.value)}
                        placeholder={theoreticalBomSummary.totalWeight > 0 ? String(theoreticalBomSummary.totalWeight) : 'Auto'}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Vida Útil PT (días)</label>
                      <input
                        type="number"
                        min="1"
                        max="3650"
                        value={shelfLifeDays}
                        onChange={(e) => setShelfLifeDays(e.target.value)}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tolerancia Merma (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={wasteTolerancePct}
                        onChange={(e) => setWasteTolerancePct(e.target.value)}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className={labelClass}>Buscador Predictivo de Insumos</label>
                    <div className="relative">
                      <AppIcon name="search" className="absolute left-3.5 top-3 text-slate-400 text-sm" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={ingredientSearch}
                        onChange={(e) => {
                          setIngredientSearch(e.target.value);
                          setIsSearchOpen(true);
                        }}
                        onFocus={() => setIsSearchOpen(true)}
                        placeholder="Escribe el nombre o SKU del insumo (ej: Cebolla, Pollo, SKU-001)..."
                        className={`${inputClass} pl-10`}
                        disabled={!canCreate}
                      />
                    </div>

                    {isSearchOpen && filteredSearchIngredients.length > 0 && (
                      <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100 animate-slide-up">
                        {filteredSearchIngredients.map((ing) => (
                          <button
                            type="button"
                            key={ing.id}
                            onClick={() => addIngredientToBom(ing)}
                            className="w-full text-left px-4 py-2.5 hover:bg-lime-50/80 transition-colors flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-bold text-slate-900">
                                {ing.sku ? <span className="font-mono text-slate-400 mr-1.5">[{ing.sku}]</span> : null}
                                {ing.name}
                              </p>
                              <p className="text-[10px] text-slate-400 uppercase">
                                Unidad base: {ing.unit} · Stock apto: {round4(ing.available_stock ?? 0)} {ing.unit}
                              </p>
                            </div>
                            <span className="font-mono font-bold text-lime-700 bg-lime-100 px-2 py-0.5 rounded">
                              {formatUnitCOP(ing.cost_per_unit, ing.unit)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className={labelClass}>Insumos en la Fórmula ({bomItems.length})</label>
                      <span className="text-[11px] text-slate-400">Unidad controlada por tipo</span>
                    </div>

                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {bomItems.map((item, index) => {
                        const qtyInBase = convertUnitQty(item.quantity, item.unit, item.base_unit);
                        const lineSubtotal = qtyInBase * (parseFloat(item.unit_cost) || 0);
                        const unitOptions = compatibleUnitsFor(item.base_unit);

                        return (
                          <div key={item.ingredient_id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">{item.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-mono text-slate-500">
                                  {formatUnitCOP(item.unit_cost, item.base_unit)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeBomItem(index)}
                                  className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                                  title="Remover insumo"
                                >
                                  <AppIcon name="trash3" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-12 gap-2 items-center">
                              <div className="col-span-5">
                                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Cantidad Neta</label>
                                <input
                                  type="number"
                                  step="0.001"
                                  min="0.001"
                                  value={item.quantity}
                                  onChange={(e) => updateBomItem(index, 'quantity', e.target.value)}
                                  placeholder="0.00"
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold bg-white outline-none focus:ring-1 focus:ring-lime-400"
                                />
                              </div>
                              <div className="col-span-3">
                                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Unidad</label>
                                <select
                                  value={item.unit}
                                  onChange={(e) => updateBomItem(index, 'unit', e.target.value)}
                                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white outline-none focus:ring-1 focus:ring-lime-400"
                                >
                                  {unitOptions.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="col-span-4 text-right">
                                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Subtotal</label>
                                <span className="text-xs font-mono font-bold text-slate-900">
                                  {formatCOP(lineSubtotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {bomItems.length === 0 && (
                        <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400">
                          Usa el buscador predictivo arriba para agregar los insumos de esta receta.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className={labelClass}>% Merma Técnica Esperada</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={wastePercentage}
                            onChange={(e) => setWastePercentage(e.target.value)}
                            className={`${inputClass} font-bold`}
                          />
                          <span className="text-sm font-bold text-slate-500">%</span>
                        </div>
                      </div>

                      <div className="bg-lime-50/70 border border-lime-200 p-3 rounded-2xl text-right">
                        <p className="text-[10px] uppercase font-bold text-[#3F5600] tracking-wider">Costo Teórico / kg</p>
                        <p className="text-xl font-black text-[#2D3F00] font-mono">
                          {formatCOP(theoreticalBomSummary.costPerKg)} / kg
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Rend. Base: {theoreticalBomSummary.totalWeight} kg · Total: {formatCOP(theoreticalBomSummary.totalCost)}
                        </p>
                      </div>
                    </div>

                    {canCreate && (
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-slate-900 text-lime-400 font-bold text-sm hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2"
                      >
                        <AppIcon name="save2" /> Guardar Formulación de Receta (BOM)
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold">
                      Catálogo de Recetas ({recipes.length})
                    </h2>
                    <span className="text-[11px] text-slate-400 font-mono">BOM Estándar</span>
                  </div>

                  <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                    {recipes.map((recipe) => {
                      const check = recipe.stock_check;
                      const enough = check?.sufficient;
                      const isExpanded = expandedRecipeId === recipe.id;

                      return (
                        <div key={recipe.id} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-slate-900 text-base">{recipe.name}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-xs font-mono font-bold bg-lime-400/20 text-[#2D3F00] px-2 py-0.5 rounded border border-lime-300">
                                  {formatCOP(recipe.total_cost || 0)}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  Rend. Base: {recipe.base_yield_kg || 1} kg · Vida: {recipe.shelf_life_days || 15}d · Tol: {recipe.waste_tolerance_pct || 3}%
                                </span>
                              </div>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${enough ? 'bg-lime-50 border-lime-300 text-[#3F5600]' : 'bg-red-50 border-red-300 text-[#A44B1F]'}`}>
                              {enough ? 'Con stock' : 'Faltan insumos'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedRecipeId(isExpanded ? null : recipe.id)}
                              className="text-xs font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-1 py-1 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-all"
                            >
                              <AppIcon name={isExpanded ? 'chevron-up' : 'chevron-down'} />
                              {isExpanded ? 'Ocultar BOM' : 'Ver Insumos (BOM)'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRecipe(recipe);
                                const suggestedQty = String(Math.max(100, Math.round(parseFloat(recipe.base_yield_kg) || 100)));
                                setSimQuantity(suggestedQty);
                                setRecipeTab('simulador');
                                handleSimulate(recipe, suggestedQty);
                              }}
                              className="text-xs font-bold text-[#2D3F00] bg-lime-100 hover:bg-lime-200 border border-lime-300 py-1 px-2.5 rounded-lg flex items-center gap-1 transition-all"
                            >
                              <AppIcon name="calculator" size={12} />
                              Simular Escala
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs animate-slide-up space-y-2">
                              <p className="font-bold text-slate-800 text-[10px] uppercase tracking-wider">
                                Estructura de Insumos (BOM)
                              </p>
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="border-b border-slate-200 text-[10px] text-slate-400 uppercase">
                                    <th className="pb-1">Insumo</th>
                                    <th className="pb-1">Cant.</th>
                                    <th className="pb-1">Costo Base</th>
                                    <th className="pb-1 text-right">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {(recipe.ingredients || []).map((ing) => {
                                    const q = parseFloat(ing.pivot?.quantity) || 0;
                                    const u = ing.pivot?.unit || ing.unit;
                                    const qtyInBase = convertUnitQty(q, u, ing.unit);
                                    const c = parseFloat(ing.pivot?.unit_cost || ing.cost_per_unit || 0);
                                    return (
                                      <tr key={ing.id} className="text-slate-700">
                                        <td className="py-1 font-medium">{ing.name}</td>
                                        <td className="py-1">{q} {u}</td>
                                        <td className="py-1 font-mono text-[11px]">{formatUnitCOP(c, ing.unit)}</td>
                                        <td className="py-1 font-mono font-bold text-right">{formatCOP(qtyInBase * c)}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                              <div className="pt-1.5 border-t border-slate-200 flex justify-between items-center text-[11px]">
                                <span className="text-slate-500">Merma técnica ({recipe.waste_percentage}%)</span>
                                <span className="font-bold text-slate-900">Total: {formatCOP(recipe.total_cost || 0, true)}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {recipeTab === 'simulador' && (
            <div className="max-w-4xl bg-white/80 rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold">Simulador de Escala de Cocina</h2>
                <button
                  type="button"
                  onClick={() => setRecipeTab('catalogo')}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900"
                >
                  ← Volver al Catálogo BOM
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Receta Base</label>
                    <select
                      value={selectedRecipe?.id || ''}
                      onChange={(e) => {
                        const r = recipes.find((x) => x.id === parseInt(e.target.value, 10));
                        setSelectedRecipe(r || null);
                        setSimulation(null);
                      }}
                      className={inputClass}
                    >
                      <option value="">Seleccionar receta...</option>
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (Base: {r.base_yield_kg || 1} kg)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Cantidad Objetivo (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={simQuantity}
                      onChange={(e) => { setSimQuantity(e.target.value); setSimulation(null); }}
                      placeholder="Ej: 100"
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSimulate()}
                  disabled={!selectedRecipe || !simQuantity}
                  className="w-full bg-lime-400 hover:bg-lime-500 disabled:opacity-40 text-slate-900 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <AppIcon name="calculator-fill" /> SIMULAR ESCALA Y COSTOS
                </button>

                {simulation && (
                  <div className="bg-slate-900 rounded-2xl p-5 text-white animate-slide-up space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs uppercase tracking-wider text-lime-400 font-bold">
                        Resultado de Simulación ({simulation.recipe_name})
                      </h3>
                      <span className="text-xs font-mono font-bold text-slate-900 bg-lime-400 px-3 py-1 rounded-lg">
                        Lote Objetivo: {simulation.target_quantity_kg} kg
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <span className="text-white/60 text-xs block mb-1">Costo Total Lote:</span>
                        <p className="font-black text-lime-400 text-base">{formatCOP(simulation.total_cost)}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <span className="text-white/60 text-xs block mb-1">Costo Unitario / kg:</span>
                        <p className="font-black text-lime-400 text-base">{formatUnitCOP(simulation.cost_per_kg, 'kg')}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <span className="text-white/60 text-xs block mb-1">Costo de Merma:</span>
                        <p className="font-black text-terracotta-400 text-base">{formatCOP(simulation.total_waste_cost)}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <span className="text-white/60 text-xs block mb-1">Precio Sugerido (+30%):</span>
                        <p className="font-black text-green-400 text-base">{formatCOP(simulation.selling_price)}</p>
                      </div>
                    </div>

                    <div className="bg-white/5 rounded-xl p-3 border border-white/10 space-y-2">
                      <p className="text-xs uppercase tracking-wider font-bold text-lime-400">
                        Impacto de Insumos en la Tanda Simulada (Lotes Aptos FEFO)
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[10px] text-white/50 uppercase tracking-wider">
                              <th className="pb-2">Insumo</th>
                              <th className="pb-2">Requerido</th>
                              <th className="pb-2">Costo Unit.</th>
                              <th className="pb-2">Impacto Total</th>
                              <th className="pb-2">% Costo</th>
                              <th className="pb-2">Stock Apto</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {(simulation.ingredients || []).map((ing) => {
                              const total = Number(simulation.total_cost) || 1;
                              const pct = ((Number(ing.scaled_cost) / total) * 100).toFixed(1);
                              return (
                                <tr key={ing.ingredient_id} className="text-white/80">
                                  <td className="py-2.5 font-semibold text-white">{ing.name}</td>
                                  <td className="py-2.5 font-mono">{ing.scaled_quantity} {ing.unit}</td>
                                  <td className="py-2.5 font-mono text-white/70">{formatUnitCOP(ing.unit_cost, ing.unit)}</td>
                                  <td className="py-2.5 font-mono font-bold text-lime-400">{formatCOP(ing.scaled_cost)}</td>
                                  <td className="py-2.5 font-mono font-bold text-white">{pct}%</td>
                                  <td className="py-2.5">
                                    {ing.has_stock ? (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                                        <AppIcon name="check-circle-fill" className="text-xs" /> {ing.available_in_stock} {ing.unit}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">
                                        <AppIcon name="x-circle-fill" className="text-xs" /> Falta ({ing.available_in_stock} {ing.unit})
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'tandas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white/90 rounded-3xl border border-slate-200 p-5 md:p-6 space-y-5 shadow-sm">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AppIcon name="printer" className="text-lime-600" /> Iniciar Tanda (Tránsito Inmediato a WIP)
              </h2>
              <p className="text-xs text-slate-500">
                Al iniciar la tanda, el sistema valida el stock apto FEFO (sin vencidos ni cuarentena), descuenta las materias primas a Inventario en Proceso (WIP) e imprime la hoja de ruta para planta.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Receta a Producir</label>
                <select
                  value={tandaRecipeId}
                  onChange={(e) => { setTandaRecipeId(e.target.value); setTandaShortages([]); setFormError(''); }}
                  className={inputClass}
                >
                  <option value="">Selecciona una receta del catálogo...</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Base: {r.base_yield_kg || 1} kg · Merma: {r.waste_percentage}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Meta de Producción del Turno (kg)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={tandaTargetKg}
                  onChange={(e) => { setTandaTargetKg(e.target.value); setTandaShortages([]); }}
                  placeholder="Ej: 100"
                  className={`${inputClass} text-base font-bold`}
                />
              </div>

              <div>
                <label className={labelClass}>Instrucciones Operativas / Notas de Turno (Opcional)</label>
                <textarea
                  rows="2"
                  value={tandaNotes}
                  onChange={(e) => setTandaNotes(e.target.value)}
                  placeholder="Ej: Procesar en línea #1. Empacar y enviar a cava de producto terminado."
                  className={inputClass}
                />
              </div>

              {explodedTandaBom && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3 animate-slide-up">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Descuento WIP para {tandaTargetKg} kg
                    </h3>
                    <span className="text-xs font-mono font-bold text-slate-900">
                      Valor Teórico: {formatCOP(explodedTandaBom.totalCost)}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[10px] text-slate-400 uppercase">
                          <th className="pb-1.5">Insumo</th>
                          <th className="pb-1.5">Requerido WIP</th>
                          <th className="pb-1.5">Apto en Bodega</th>
                          <th className="pb-1.5 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {explodedTandaBom.items.map((it) => (
                          <tr key={it.ingredient_id} className="text-slate-800">
                            <td className="py-2 font-semibold">{it.name}</td>
                            <td className="py-2 font-mono font-bold">
                              {it.theoretical_quantity} {it.unit}
                            </td>
                            <td className="py-2 font-mono">
                              <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                                it.has_stock ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {it.available_apt} {it.unit} {!it.has_stock ? '(Insuficiente)' : ''}
                              </span>
                            </td>
                            <td className="py-2 font-mono text-right font-semibold">{formatCOP(it.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleEmitProductionOrder}
                      disabled={isEmitting}
                      className="w-full py-3.5 rounded-xl bg-lime-400 hover:bg-lime-500 text-slate-900 font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <AppIcon name="printer-fill" className="text-lg" />
                      {isEmitting ? 'Validando FEFO y Descontando a WIP...' : 'Iniciar Tanda, Descontar WIP e Imprimir Hoja de Ruta'}
                    </button>
                    <p className="text-[11px] text-slate-500 text-center mt-2">
                      La materia prima pasará a Inventario en Proceso (WIP) sin contacto con pantallas durante la operación física.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                <AppIcon name="journal-text" /> Órdenes de Producción ({productionOrders.length})
              </h2>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {productionOrders.map((order) => (
                  <div key={order.id} className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {order.order_code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${order.status === 'in_progress' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {order.status === 'in_progress' ? 'En Proceso (WIP)' : 'Cerrada'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{order.recipe?.name}</p>
                        <p className="text-slate-500">
                          Meta: {order.target_quantity} {order.target_unit}
                          {order.status === 'completed' && order.actual_quantity != null
                            ? ` · PT: ${order.actual_quantity} kg · Merma Fís: ${order.physical_waste_kg ?? 0} kg`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => printProductionOrder(order)}
                        className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                        title="Reimprimir hoja de ruta WIP"
                      >
                        <AppIcon name="printer" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'cierre' && (
        <div className="space-y-5">
          {!selectedOrderForClose ? (
            <div className="bg-white/80 rounded-3xl border border-slate-200 p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <AppIcon name="check2-square" className="text-amber-500" /> Selecciona una Tanda WIP para Cierre de Turno
                </h2>
                <p className="text-xs text-slate-500">
                  La materia prima ya fue descontada a WIP al iniciar la tanda. Registra aquí únicamente el Producto Terminado obtenido y la Merma Física pesada en báscula.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrdersForClose.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => handleSelectOrderToClose(order)}
                    className="p-4 rounded-2xl border-2 border-slate-200 hover:border-lime-400 bg-white cursor-pointer transition-all hover:shadow-md space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono font-bold bg-slate-900 text-lime-400 px-2.5 py-0.5 rounded-md">
                        {order.order_code}
                      </span>
                      <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                        <AppIcon name="hourglass-split" /> En Proceso WIP
                      </span>
                    </div>

                    <div>
                      <p className="font-bold text-slate-900 text-base">{order.recipe?.name}</p>
                      <p className="text-xs text-slate-500">Meta Planificada: {order.target_quantity} {order.target_unit}</p>
                      <p className="text-xs text-slate-500">Costo WIP Asignado: {formatCOP(order.theoretical_cost)}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Inicio: {(order.started_at || order.created_at)?.slice(0, 10)}</span>
                      <span className="font-bold text-slate-900 flex items-center gap-1">
                        Cerrar por Balance <AppIcon name="arrow-right" />
                      </span>
                    </div>
                  </div>
                ))}
                {activeOrdersForClose.length === 0 && (
                  <p className="text-sm text-slate-400 col-span-full text-center py-10">
                    No hay tandas WIP pendientes de cierre en este momento. Inicia una nueva tanda en «Nueva Tanda».
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white/90 rounded-3xl border-2 border-slate-900 p-5 md:p-6 space-y-5 shadow-xl animate-slide-up">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono font-black bg-slate-900 text-lime-400 px-3 py-1 rounded-lg">
                      {selectedOrderForClose.order_code}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900">
                      Cierre por Balance de Masas: {selectedOrderForClose.recipe?.name}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Las materias primas indicadas abajo ya salieron a WIP. Registra únicamente los pesos reales de salida.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOrderForClose(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <AppIcon name="x-lg" className="mr-1" /> Cancelar Cierre
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs uppercase tracking-wider font-bold text-slate-700 flex items-center gap-2">
                    <AppIcon name="layers-half" /> Genealogía WIP Descontada (Solo Lectura)
                  </h3>
                  <div className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                    Entrada WIP Total: {wipCloseSummary.inputTotalKg} kg · Costo WIP: {formatCOP(wipCloseSummary.totalRealCost)}
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs md:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500 bg-slate-50">
                        <th className="py-2.5 px-3">Lote Origen (FEFO)</th>
                        <th className="py-2.5 px-3">Insumo Descontado</th>
                        <th className="py-2.5 px-3">Cantidad WIP</th>
                        <th className="py-2.5 px-3">Costo Unitario Lote</th>
                        <th className="py-2.5 px-3 text-right">Subtotal WIP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {wipCloseSummary.rows.map((r) => (
                        <tr key={r.key} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{r.batch_code}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-800">{r.name}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-700">{r.quantity} {r.unit}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-600">{formatUnitCOP(r.unit_cost, r.unit)}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-right text-slate-900">{formatCOP(r.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-cream border border-slate-200">
                <div>
                  <label className="text-xs uppercase font-bold text-slate-800 block mb-1.5">
                    1. Producto Terminado Obtenido (kg) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={closeActualKg}
                      onChange={(e) => setCloseActualKg(e.target.value)}
                      placeholder="Ej: 92.5"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-300 font-mono font-black text-xl text-slate-900 bg-white outline-none focus:ring-2 focus:ring-lime-400"
                    />
                    <span className="text-sm font-bold text-slate-700 shrink-0">kg PT</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Se dará de alta como nuevo lote de Producto Terminado para despachos.
                  </p>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-rose-800 block mb-1.5">
                    2. Merma Física Recolectada en Báscula (kg) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={closePhysicalWasteKg}
                      onChange={(e) => setClosePhysicalWasteKg(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-rose-200 font-mono font-black text-xl text-rose-900 bg-white outline-none focus:ring-2 focus:ring-rose-400"
                    />
                    <span className="text-sm font-bold text-rose-700 shrink-0">kg Merma</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Recortes, huesos o desperdicio tangible pesado en caneca al final del turno.
                  </p>
                </div>
              </div>

              <div className={`rounded-2xl p-4 border ${
                massBalancePreview.exceedsMax
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-slate-900 border-slate-800 text-white'
              }`}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/50'}`}>
                      Entrada WIP Total
                    </p>
                    <p className="text-lg font-black font-mono">{massBalancePreview.inputKg} kg</p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/50'}`}>
                      Merma Invisible (Cocción)
                    </p>
                    <p className={`text-lg font-black font-mono ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-amber-400'}`}>
                      {massBalancePreview.invisibleWasteKg} kg
                    </p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/50'}`}>
                      Rendimiento Real
                    </p>
                    <p className={`text-lg font-black font-mono ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-sky-400'}`}>
                      {massBalancePreview.yieldPct}%
                    </p>
                  </div>
                  <div>
                    <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/50'}`}>
                      Costo Unitario PT Real
                    </p>
                    <p className={`text-lg font-black font-mono ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-lime-400'}`}>
                      {formatCOP(massBalancePreview.realUnitCost)} / kg
                    </p>
                  </div>
                </div>
                {massBalancePreview.exceedsMax && (
                  <p className="text-xs font-bold text-rose-700 mt-3 pt-2 border-t border-rose-200">
                    La suma Producto Terminado + Merma Física ({round4(massBalancePreview.actualKg + massBalancePreview.physicalWasteKg)} kg) supera el límite del 115% ({massBalancePreview.maxAllowedKg} kg) respecto al WIP ingresado. Verifica las básculas antes de guardar.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Observaciones del Cierre de Turno (Opcional)</label>
                <input
                  type="text"
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Ej: Cocción completada en tiempo óptimo. Desposte limpio sin incidentes."
                  className={inputClass}
                />
              </div>

              <div className="pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleExecuteCloseProduction}
                  disabled={isClosing || massBalancePreview.exceedsMax}
                  className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-lime-400 font-black text-base transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <AppIcon name="shield-check" className="text-xl" />
                  {isClosing ? 'Registrando Balance de Masas...' : 'Confirmar Cierre y Balance de Masas'}
                </button>
                <p className="text-center text-[11px] text-slate-400 mt-2">
                  Da de alta el lote de Producto Terminado al stock de despachos, registra la pérdida económica y calcula la merma invisible.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'insumos' && (
        <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 font-bold">
            Disponibilidad de Insumos por Receta (Check FEFO)
          </h2>
          <div className="space-y-3">
            {recipes.map((recipe) => {
              const check = recipe.stock_check;
              const enough = check?.sufficient;
              return (
                <div key={recipe.id} className="p-4 rounded-2xl border border-slate-200 bg-white/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{recipe.name}</p>
                      <p className="text-xs text-slate-500">
                        Rendimiento Base: {recipe.base_yield_kg || 1} kg · Merma: {recipe.waste_percentage}%
                      </p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${enough ? 'bg-lime-50 border-lime-300 text-[#3F5600]' : 'bg-red-50 border-red-300 text-[#A44B1F]'}`}>
                      {check?.label || (enough ? 'Suficiente' : 'Insuficiente')}
                    </span>
                  </div>
                  {!enough && check?.missing?.length > 0 && (
                    <ul className="text-[11px] text-red-700 space-y-0.5 pt-1">
                      {check.missing.map((m) => (
                        <li key={m.ingredient_id}>• {m.name}: falta <b>{m.missing_quantity} {m.unit}</b> (hay {m.available} disponibles aptos)</li>
                      ))}
                    </ul>
                  )}
                  {enough && (
                    <p className="text-[11px] text-[#4F6B00]">Todos los insumos cuentan con existencias aptas suficientes en bodega.</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
```

### frontend/src/pages/MicroDelivery.jsx

```jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { delivery, cashClosures as cashClosuresApi, orders as ordersApi } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import RouteFormModal from '../components/RouteFormModal';
import IncidentsPanel from '../components/IncidentsPanel';
import { hasModuleAccess, hasAbility, can } from '../constants/roles';
import { formatCOP } from '../utils/currencyFormatter';

const POLL_MS = 8000;

const DENOMINATIONS = [
  { key: 'bill_100k', label: 'Billetes $100.000', badge: '$100k', value: 100000, color: 'bg-indigo-500/20 text-indigo-300' },
  { key: 'bill_50k', label: 'Billetes $50.000', badge: '$50k', value: 50000, color: 'bg-emerald-500/20 text-emerald-300' },
  { key: 'bill_20k', label: 'Billetes $20.000', badge: '$20k', value: 20000, color: 'bg-sky-500/20 text-sky-300' },
  { key: 'bill_10k', label: 'Billetes $10.000', badge: '$10k', value: 10000, color: 'bg-rose-500/20 text-rose-300' },
  { key: 'bill_5k', label: 'Billetes $5.000', badge: '$5k', value: 5000, color: 'bg-purple-500/20 text-purple-300' },
  { key: 'bill_2k', label: 'Billetes $2.000', badge: '$2k', value: 2000, color: 'bg-teal-500/20 text-teal-300' },
];

const EMPTY_DENOM = {
  bill_100k: '',
  bill_50k: '',
  bill_20k: '',
  bill_10k: '',
  bill_5k: '',
  bill_2k: '',
  coins: '',
};

const PAYMENT_METHOD_LABELS = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  credit: 'Crédito',
  qr: 'QR',
};

const VIEW_META = {
  cobro: {
    title: 'Liquidación de Caja & Recaudos',
    desc: 'Arqueo de efectivo físico por conductor/ruta, separación de medios digitales/crédito y actas inmutables',
    badge: 'TESORERÍA · CIERRE CAJA',
    color: 'lime',
  },
  incidencias: {
    title: 'Novedades e Incidencias',
    desc: 'Alertas de conductores en ruta y registro S.O.S.',
    badge: 'INCIDENCIAS DE CAMPO',
    color: 'terracotta',
  },
};

export default function MicroDelivery({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const view = location.pathname.endsWith('/incidencias') ? 'incidencias' : 'cobro';
  const meta = VIEW_META[view];

  const isManager = role === 'ADMINISTRADOR' || role === 'SUPERVISOR_LOGISTICO';
  const canCash = view === 'cobro' && (hasAbility(user, 'cash.close') || hasAbility(user, 'cash.read') || ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'CONTADOR'].includes(role));
  const canAccess = view === 'incidencias' ? hasModuleAccess(role, 'orders_delivery') : (hasModuleAccess(role, 'orders_delivery') || canCash);
  const canUpdatePayment = can(role, 'update') && hasModuleAccess(role, 'orders_delivery');
  const canBypass = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'SUPERVISOR_PRODUCCION'].includes(role);
  const canCloseCash = hasAbility(user, 'cash.close') || ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'CONTADOR'].includes(role);

  const [routes, setRoutes] = useState([]);
  const [routeSummary, setRouteSummary] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [incSummary, setIncSummary] = useState(null);

  const [cobroOrders, setCobroOrders] = useState([]);
  const [orderSummary, setOrderSummary] = useState(null);
  const [pendingClosures, setPendingClosures] = useState([]);
  const [closureHistory, setClosureHistory] = useState([]);
  const [selectedClosureKey, setSelectedClosureKey] = useState('');
  const [denominations, setDenominations] = useState(EMPTY_DENOM);
  const [closureNotes, setClosureNotes] = useState('');
  const [savingClosure, setSavingClosure] = useState(false);

  const [pendingOrders, setPendingOrders] = useState([]);
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentMode, setPaymentMode] = useState('normal');
  const [contingencyReason, setContingencyReason] = useState('');

  const [toast, setToast] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  const flash = useCallback((msg) => {
    setToast(msg);
    setErrorBanner('');
    setTimeout(() => setToast(''), 4000);
  }, []);

  const refreshCashData = useCallback(async () => {
    if (view !== 'cobro') return;
    const [oRes, pRes, hRes] = await Promise.allSettled([
      delivery.getOrders(),
      cashClosuresApi.pending(),
      cashClosuresApi.index(),
    ]);

    if (oRes.status === 'fulfilled') {
      setCobroOrders(oRes.value.data.orders || []);
      setOrderSummary(oRes.value.data.summary || null);
    }
    if (pRes.status === 'fulfilled') {
      const groups = pRes.value.data.pending_closures || [];
      setPendingClosures(groups);
      setSelectedClosureKey((prev) => {
        if (prev && groups.some((g) => g.key === prev)) return prev;
        return groups[0]?.key || '';
      });
    }
    if (hRes.status === 'fulfilled') {
      setClosureHistory(hRes.value.data.closures || []);
    }
  }, [view]);

  const refreshRoutes = useCallback(() => {
    if (!hasModuleAccess(role, 'orders_delivery')) return Promise.resolve();
    return delivery
      .getRoutes()
      .then((res) => {
        setRoutes(res.data.routes || []);
        setRouteSummary(res.data.summary || null);
      })
      .catch(() => {});
  }, [role]);

  const refreshIncidents = useCallback(() => {
    if (view !== 'incidencias' || !hasModuleAccess(role, 'orders_delivery')) return Promise.resolve();
    return delivery
      .getIncidents()
      .then((res) => {
        setIncidents(res.data.incidents || []);
        setIncSummary(res.data.summary || null);
      })
      .catch(() => {});
  }, [view, role]);

  useEffect(() => {
    if (!canAccess) return undefined;
    refreshCashData();
    refreshRoutes();
    refreshIncidents();

    if (isManager) {
      delivery.getDrivers().then((res) => setDrivers(res.data.drivers || [])).catch(() => {});
      ordersApi.list({ status: 'pending' }).then((res) => setPendingOrders(res.data.orders || [])).catch(() => {});
    }

    const id = setInterval(() => {
      refreshRoutes();
      refreshIncidents();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [canAccess, isManager, refreshCashData, refreshRoutes, refreshIncidents]);

  const activeGroup = useMemo(
    () => pendingClosures.find((g) => g.key === selectedClosureKey) || null,
    [pendingClosures, selectedClosureKey]
  );

  const totalPhysicalCash = useMemo(() => {
    const billsSum = DENOMINATIONS.reduce((acc, d) => {
      const count = parseInt(denominations[d.key], 10) || 0;
      return acc + Math.max(0, count) * d.value;
    }, 0);
    const coins = parseFloat(denominations.coins) || 0;
    return billsSum + Math.max(0, coins);
  }, [denominations]);

  const hasCashInputs = Object.values(denominations).some((v) => String(v).trim() !== '');
  const expectedCashForDriver = Number(activeGroup?.expected_cash || 0);
  const cashDifference = totalPhysicalCash - expectedCashForDriver;

  const handleSaveCashClosure = async () => {
    if (!activeGroup || !canCloseCash) return;
    setSavingClosure(true);
    setErrorBanner('');
    try {
      const res = await cashClosuresApi.store({
        driver_id: activeGroup.driver_id,
        route_id: activeGroup.route_id,
        denominations: {
          bill_100k: parseInt(denominations.bill_100k, 10) || 0,
          bill_50k: parseInt(denominations.bill_50k, 10) || 0,
          bill_20k: parseInt(denominations.bill_20k, 10) || 0,
          bill_10k: parseInt(denominations.bill_10k, 10) || 0,
          bill_5k: parseInt(denominations.bill_5k, 10) || 0,
          bill_2k: parseInt(denominations.bill_2k, 10) || 0,
          coins: parseFloat(denominations.coins) || 0,
        },
        notes: closureNotes.trim() || undefined,
      });

      flash(res.data.message || 'Acta de cierre de caja guardada exitosamente.');
      setDenominations(EMPTY_DENOM);
      setClosureNotes('');
      await refreshCashData();
    } catch (e) {
      setErrorBanner(e.response?.data?.message || 'Error al registrar el cierre de caja.');
    } finally {
      setSavingClosure(false);
    }
  };

  const handleCreateRoute = async (data) => {
    setCreatingRoute(true);
    try {
      const res = await delivery.createRoute(data);
      flash(res.data?.message || 'Ruta creada');
      await refreshRoutes();
    } finally {
      setCreatingRoute(false);
    }
  };

  const handleIncidentReport = async (data) => {
    try {
      const res = await delivery.createIncident(data);
      flash(res.data?.message || 'Novedad reportada');
      await refreshIncidents();
      await refreshRoutes();
    } catch (e) {
      setErrorBanner(e?.response?.data?.message || 'No se pudo reportar la novedad');
    }
  };

  const handleIncidentUpdate = async (id, data) => {
    try {
      const res = await delivery.updateIncident(id, data);
      flash(res.data?.message || 'Novedad actualizada');
      await refreshIncidents();
      await refreshRoutes();
    } catch (e) {
      setErrorBanner(e?.response?.data?.message || 'No se pudo actualizar la novedad');
    }
  };

  const openPayment = (order, mode) => {
    setSelectedOrder(order);
    setPaymentAmount(order?.amount != null ? String(order.amount) : '');
    setPaymentMethod(order?.payment_method || 'cash');
    setPaymentRef(order?.bank_reference || '');
    setPaymentMode(mode);
    setContingencyReason('');
    setShowPaymentModal(true);
  };

  const handleUpdatePayment = async (forcedMethod = null) => {
    if (!selectedOrder || !canUpdatePayment) return;
    if (paymentMode === 'contingency' && !contingencyReason.trim()) {
      setErrorBanner('Ingresa el motivo de contingencia');
      return;
    }
    const chosenMethod = typeof forcedMethod === 'string' ? forcedMethod : paymentMethod;
    setErrorBanner('');
    try {
      await delivery.updatePayment({
        order_id: selectedOrder.id,
        payment_method: chosenMethod,
        received_amount: parseFloat(paymentAmount) || Number(selectedOrder.amount || 0),
        reference: paymentRef.trim() || null,
        contingency: paymentMode === 'contingency',
        contingency_reason: paymentMode === 'contingency' ? contingencyReason.trim() : null,
      });
      flash(paymentMode === 'contingency' ? 'Pago registrado por contingencia' : 'Pago registrado correctamente');
      setShowPaymentModal(false);
      setSelectedOrder(null);
      setContingencyReason('');
      setPaymentRef('');
      setPaymentMode('normal');
      await refreshCashData();
    } catch (e) {
      setErrorBanner(e.response?.data?.message || 'Error al registrar pago');
    }
  };

  const reportableOrders = useMemo(() => {
    const seen = new Set();
    const acc = [];
    routes.forEach((r) =>
      (r.stops || []).forEach((s) => {
        if (s.order_id == null || seen.has(s.order_id)) return;
        seen.add(s.order_id);
        acc.push({ id: s.order_id, client_name: s.client_name, destination: s.destination, amount: s.amount });
      })
    );
    return acc;
  }, [routes]);

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center">
          <AppIcon name="lock-fill" className="text-6xl mb-4" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-2">No tienes permisos para acceder a este módulo</p>
          <p className="text-xs text-slate-400 mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  if (view === 'incidencias') {
    return (
      <div className="space-y-4 md:space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{meta.title}</h1>
            <p className="text-xs sm:text-sm text-slate-500">{meta.desc}</p>
          </div>
          <div className="self-start sm:self-auto shrink-0">
            <TechBadge label={meta.badge} color={meta.color} />
          </div>
        </div>

        {toast && <div className="px-4 py-3 rounded-2xl bg-slate-900 text-lime-400 text-xs font-bold shadow-lg">{toast}</div>}
        {errorBanner && <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{errorBanner}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
          <FreshCard title="Rutas Activas" value={routeSummary?.active ?? 0} subtitle="En curso" icon="signpost-2" color="lime" />
          <FreshCard title="Novedades Abiertas" value={incSummary?.open ?? 0} subtitle="Requieren gestión" icon="exclamation-octagon" color="terracotta" />
          <FreshCard title="Alertas S.O.S." value={routeSummary?.active_sos ?? 0} subtitle="Emergencias en ruta" icon="exclamation-triangle" color={(routeSummary?.active_sos ?? 0) > 0 ? 'terracotta' : 'slate'} />
          <FreshCard title="Rutas Cerradas" value={routeSummary?.completed ?? 0} subtitle="Despachos finalizados" icon="box-seam" color="cream" />
        </div>

        <IncidentsPanel
          incidents={incidents}
          summary={incSummary}
          canManage={isManager}
          drivers={drivers}
          routes={routes}
          reportableOrders={reportableOrders}
          onReport={handleIncidentReport}
          onUpdate={handleIncidentUpdate}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{meta.title}</h1>
          <p className="text-xs sm:text-sm text-slate-500">{meta.desc}</p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={meta.badge} color={meta.color} />
        </div>
      </div>

      {toast && <div className="px-4 py-3 rounded-2xl bg-slate-900 text-lime-400 text-xs font-bold shadow-lg">{toast}</div>}
      {errorBanner && <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{errorBanner}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
        <FreshCard title="Efectivo Total" value={formatCOP(orderSummary?.cash_total || 0, true)} subtitle="Base de arqueo físico" icon="cash-coin" color="lime" />
        <FreshCard title="Transferencias / QR" value={formatCOP(orderSummary?.digital_total || 0, true)} subtitle="Conciliación bancaria" icon="bank" color="slate" />
        <FreshCard title="Créditos B2B" value={formatCOP(orderSummary?.credit_total || 0, true)} subtitle="Cartera comercial" icon="wallet2" color="terracotta" />
        <FreshCard title="Pedidos Activos" value={orderSummary?.total || 0} subtitle={`Cobrado: ${formatCOP(orderSummary?.collected || 0, true)}`} icon="box-seam" color="lime" />
      </div>

      <div className="bg-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-white/5">
        <div className="px-4 md:px-6 py-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-lime-400" />
            <span className="text-sm uppercase tracking-[0.2em] text-lime-400 font-bold flex items-center gap-2">
              <AppIcon name="cash-stack" aria-hidden="true" /> Mesa de Arqueo & Cierre de Caja por Conductor
            </span>
          </div>
          {canBypass && canUpdatePayment && (
            <button
              type="button"
              onClick={() => openPayment(null, 'contingency')}
              className="bg-lime-400 hover:bg-lime-500 text-slate-900 px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-sm"
            >
              <AppIcon name="shield-check" size={14} aria-hidden="true" /> Registrar Pago Manual (Contingencia)
            </button>
          )}
        </div>

        <div className="p-4 md:p-6 text-white space-y-6">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-3">
            <label className="text-xs uppercase tracking-wider text-lime-400 font-bold block">
              1. Seleccionar Conductor / Ruta Pendiente de Liquidación *
            </label>
            {pendingClosures.length === 0 ? (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white/60">
                No hay conductores con pedidos entregados o cobrados pendientes por cerrar en caja.
              </div>
            ) : (
              <select
                value={selectedClosureKey}
                onChange={(e) => {
                  setSelectedClosureKey(e.target.value);
                  setDenominations(EMPTY_DENOM);
                }}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-white/20 text-sm font-semibold text-white outline-none focus:ring-2 focus:ring-lime-400"
              >
                {pendingClosures.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.driver_name} · {g.route_code} (Zona {g.delivery_zone}) — Efectivo esperado: {formatCOP(g.expected_cash, true)} ({g.total_orders_count} pedidos)
                  </option>
                ))}
              </select>
            )}

            {activeGroup && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-lime-400/15 border border-lime-400/35">
                  <span className="text-[10px] uppercase tracking-wider text-lime-300 font-bold block">
                    Efectivo Esperado en Mano
                  </span>
                  <span className="text-lg font-black font-mono text-lime-400 mt-0.5 block">
                    {formatCOP(activeGroup.expected_cash, true)}
                  </span>
                  <span className="text-[10px] text-white/60">{activeGroup.cash_orders_count} pedido(s) en efectivo</span>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-500/15 border border-sky-400/30">
                  <span className="text-[10px] uppercase tracking-wider text-sky-300 font-bold block">
                    Transferencias / QR
                  </span>
                  <span className="text-lg font-black font-mono text-sky-300 mt-0.5 block">
                    {formatCOP(activeGroup.digital_total, true)}
                  </span>
                  <span className="text-[10px] text-white/60">Pasa a Conciliación Bancaria</span>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/30">
                  <span className="text-[10px] uppercase tracking-wider text-amber-300 font-bold block">
                    Créditos Firmados
                  </span>
                  <span className="text-lg font-black font-mono text-amber-300 mt-0.5 block">
                    {formatCOP(activeGroup.credit_total, true)}
                  </span>
                  <span className="text-[10px] text-white/60">Pasa a Cartera B2B</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs uppercase tracking-wider text-lime-400 font-bold flex items-center gap-1.5">
                  <AppIcon name="table" aria-hidden="true" /> 2. Mesa de Conteo de Efectivo (COP)
                </h3>
                <span className="text-[11px] text-white/50">Cantidad de billetes por denominación</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-white/50 uppercase tracking-wider text-[10px]">
                      <th className="pb-2 font-semibold">Denominación</th>
                      <th className="pb-2 font-semibold text-center">Cantidad</th>
                      <th className="pb-2 font-semibold text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {DENOMINATIONS.map((d) => {
                      const qty = parseInt(denominations[d.key], 10) || 0;
                      const sub = Math.max(0, qty) * d.value;
                      return (
                        <tr key={d.key}>
                          <td className="py-2 font-medium flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${d.color}`}>
                              {d.badge}
                            </span>
                            <span>{d.label}</span>
                          </td>
                          <td className="py-2 text-center">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={denominations[d.key]}
                              onChange={(e) => setDenominations((prev) => ({ ...prev, [d.key]: e.target.value }))}
                              className="w-20 sm:w-24 px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-center font-mono text-white text-xs outline-none focus:ring-2 focus:ring-lime-400"
                            />
                          </td>
                          <td className="py-2 text-right font-mono font-bold text-white/90">
                            {formatCOP(sub, true)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td className="py-2 font-medium flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                          Moneda
                        </span>
                        <span>Monedas / Sencillo (Valor $)</span>
                      </td>
                      <td className="py-2 text-center">
                        <input
                          type="number"
                          step="50"
                          min="0"
                          placeholder="0"
                          value={denominations.coins}
                          onChange={(e) => setDenominations((prev) => ({ ...prev, coins: e.target.value }))}
                          className="w-20 sm:w-24 px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-center font-mono text-white text-xs outline-none focus:ring-2 focus:ring-lime-400"
                        />
                      </td>
                      <td className="py-2 text-right font-mono font-bold text-white/90">
                        {formatCOP(parseFloat(denominations.coins) || 0, true)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/20 font-bold">
                      <td colSpan={2} className="pt-3 text-white/70 uppercase tracking-wider text-[11px]">
                        Total Efectivo Contado en Mesa:
                      </td>
                      <td className="pt-3 text-right font-mono text-base text-lime-400">
                        {formatCOP(totalPhysicalCash, true)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-3">
                <h3 className="text-xs uppercase tracking-wider text-white/70 font-bold">
                  3. Cruce y Acta de Cierre
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-white/70">
                    <span>Efectivo Esperado ({activeGroup?.route_code || 'Sin selección'}):</span>
                    <span className="font-mono font-bold text-white">{formatCOP(expectedCashForDriver, true)}</span>
                  </div>
                  <div className="flex justify-between items-center text-white/70">
                    <span>Efectivo Físico Contado:</span>
                    <span className="font-mono font-bold text-lime-400">{formatCOP(totalPhysicalCash, true)}</span>
                  </div>
                </div>

                <div>
                  {!activeGroup ? (
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-white/50 text-[11px]">
                      Selecciona un conductor/ruta pendiente para ejecutar el arqueo.
                    </div>
                  ) : !hasCashInputs && expectedCashForDriver > 0 ? (
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-white/60 text-[11px]">
                      Digita los billetes entregados por el conductor.
                    </div>
                  ) : cashDifference === 0 ? (
                    <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="check-circle-fill" className="text-emerald-400 text-base" />
                      <div>
                        <p>¡Cuadre de Caja Exacto!</p>
                        <p className="text-[10px] text-emerald-300/80 font-normal">Diferencia $0 COP</p>
                      </div>
                    </div>
                  ) : cashDifference < 0 ? (
                    <div className="p-3.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="exclamation-octagon-fill" className="text-red-400 text-base" />
                      <div>
                        <p>Faltante en Caja: -{formatCOP(Math.abs(cashDifference), true)}</p>
                        <p className="text-[10px] text-red-300/80 font-normal">Se registrará novedad de diferencia en el acta.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 font-bold text-xs flex items-center gap-2">
                      <AppIcon name="info-circle-fill" className="text-amber-400 text-base" />
                      <div>
                        <p>Sobrante en Caja: +{formatCOP(cashDifference, true)}</p>
                        <p className="text-[10px] text-amber-200/80 font-normal">El físico supera el efectivo esperado.</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/60 block mb-1">
                    Observaciones del Acta (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={closureNotes}
                    onChange={(e) => setClosureNotes(e.target.value)}
                    placeholder="Notas de entrega, vales o novedades de efectivo..."
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-lime-400 resize-none"
                  />
                </div>

                {canCloseCash && (
                  <button
                    type="button"
                    disabled={!activeGroup || savingClosure}
                    onClick={handleSaveCashClosure}
                    className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-500 disabled:opacity-40 text-slate-900 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <AppIcon name="floppy-fill" size={14} />
                    <span>{savingClosure ? 'Guardando Acta...' : 'Guardar Acta de Cierre de Caja'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-wider text-white/70 font-bold">
              Pedidos y Recaudos Recientes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cobroOrders.map((order) => (
                <div key={order.id} className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-white/60">
                      #PED-{order.id} · {order.route?.route_code || 'Sin ruta'}
                    </span>
                    <StatusBadge status={order.payment_status} />
                  </div>
                  <p className="text-xs font-bold text-white truncate">
                    {order.client?.business_name || order.client_name || 'Cliente'}
                  </p>
                  <p className="text-[11px] text-white/60 truncate">{order.destination}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-white/70 font-semibold">
                      {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
                      {order.cash_closure_id ? ' · Liquidado' : ''}
                    </span>
                    <span className="text-sm font-bold font-mono text-lime-400">
                      {formatCOP(order.amount, true)}
                    </span>
                  </div>
                  {order.payment_status === 'pending' && canUpdatePayment && (
                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => openPayment(order, 'normal')}
                        className="flex-1 bg-lime-400 hover:bg-lime-500 text-slate-900 py-1.5 rounded-xl text-[11px] font-bold"
                      >
                        Registrar Pago
                      </button>
                      {canBypass && (
                        <button
                          type="button"
                          onClick={() => openPayment(order, 'contingency')}
                          className="bg-white/10 hover:bg-white/20 border border-white/20 text-white py-1.5 px-2.5 rounded-xl text-[11px] font-bold"
                          title="Pago por Contingencia"
                        >
                          <AppIcon name="shield-exclamation" size={13} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
            Historial de Cierres de Caja (Actas Inmutables)
          </h2>
          <span className="text-xs font-mono text-slate-500">{closureHistory.length} actas</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                <th className="py-2.5 px-3">Acta #</th>
                <th className="py-2.5 px-3">Fecha Cierre</th>
                <th className="py-2.5 px-3">Conductor</th>
                <th className="py-2.5 px-3">Ruta / Zona</th>
                <th className="py-2.5 px-3 text-right">Esperado</th>
                <th className="py-2.5 px-3 text-right">Contado</th>
                <th className="py-2.5 px-3 text-right">Diferencia</th>
                <th className="py-2.5 px-3">Cerrado por</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {closureHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Aún no se han guardado actas de cierre de caja.
                  </td>
                </tr>
              ) : (
                closureHistory.map((c) => {
                  const diff = Number(c.difference || 0);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">AC-{c.id}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{String(c.closure_date).slice(0, 10)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{c.driver?.name || `Conductor #${c.driver_id}`}</td>
                      <td className="py-2.5 px-3">
                        <span className="font-mono font-bold text-slate-700">{c.route?.route_code || 'Directa'}</span>
                        {c.route?.delivery_zone && (
                          <span className="text-[10px] text-slate-400 ml-1">({c.route.delivery_zone})</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">{formatCOP(c.expected_cash, true)}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">{formatCOP(c.counted_cash, true)}</td>
                      <td className={`py-2.5 px-3 text-right font-mono font-extrabold ${diff === 0 ? 'text-emerald-700' : diff < 0 ? 'text-red-600' : 'text-amber-700'}`}>
                        {diff > 0 ? `+${formatCOP(diff, true)}` : formatCOP(diff, true)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{c.closed_by?.name || 'Tesorería'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RouteFormModal
        isOpen={showRouteForm}
        onClose={() => setShowRouteForm(false)}
        orders={pendingOrders}
        drivers={drivers}
        onSubmit={handleCreateRoute}
        creating={creatingRoute}
      />

      <Modal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedOrder(null);
          setContingencyReason('');
          setPaymentRef('');
          setPaymentMode('normal');
        }}
        title={paymentMode === 'contingency' ? 'Pago Manual (Contingencia)' : 'Registrar Pago en Caja'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => handleUpdatePayment()}
              className="px-4 py-2 rounded-xl text-sm bg-slate-900 text-lime-400 font-bold hover:bg-slate-800"
            >
              Confirmar Pago
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {!selectedOrder && (
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Pedido a Cobrar</label>
              <select
                value={selectedOrder?.id || ''}
                onChange={(e) => {
                  const o = cobroOrders.find((x) => x.id === parseInt(e.target.value, 10));
                  setSelectedOrder(o || null);
                  setPaymentAmount(o?.amount != null ? String(o.amount) : '');
                  setPaymentMethod(o?.payment_method || 'cash');
                }}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none"
              >
                <option value="">Seleccionar pedido…</option>
                {cobroOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #PED-{o.id} · {o.client_name} · {formatCOP(o.amount, true)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedOrder && (
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-500">Pedido #PED-{selectedOrder.id}</p>
              <p className="text-lg font-bold font-mono text-slate-900">{formatCOP(selectedOrder.amount, true)}</p>
              <p className="text-xs text-slate-500">{selectedOrder.destination}</p>
            </div>
          )}

          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Método de Pago</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none"
            >
              <option value="cash">Efectivo</option>
              <option value="qr">QR</option>
              <option value="transfer">Transferencia Bancaria</option>
              <option value="credit">Crédito B2B</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Monto Recibido</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Referencia / Comprobante</label>
              <input
                type="text"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="Ej: REF-9981"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
          </div>

          {selectedOrder && (
            <div className="bg-cream rounded-xl p-3">
              <p className="text-xs text-slate-500">Cambio / Devuelta:</p>
              <p className="text-lg font-bold font-mono text-[#4F6B00]">
                {formatCOP(Math.max(0, (parseFloat(paymentAmount) || 0) - Number(selectedOrder.amount || 0)), true)}
              </p>
            </div>
          )}

          {paymentMode === 'contingency' && (
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">
                Motivo de Contingencia (Obligatorio)
              </label>
              <textarea
                value={contingencyReason}
                onChange={(e) => setContingencyReason(e.target.value)}
                placeholder="Ej: Pago verificado manualmente en caja"
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none resize-none"
              />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
```

### frontend/src/pages/MicroStock.jsx

```jsx
import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { stock, suppliers as suppliersApi } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import DynamicTable from '../components/DynamicTable';
import InventoryMasterDetailGrid from '../components/InventoryMasterDetailGrid';
import { formatHumanDate } from '../utils/dateFormatter';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';
import { hasReadAccess, hasModuleAccess, can } from '../constants/roles';
import { ModuleError } from '../components/ErrorBoundary';

const VARIABLE_WEIGHT_HINTS = ['pollo', 'carne', 'cerdo', 'pescado', 'filete', 'granel', 'carne de res', 'lomo', 'pechuga', 'costilla'];

function isVariableWeightIngredient(ing) {
  if (!ing) return false;
  if (ing.is_variable_weight === true || ing.is_variable_weight === 1) return true;
  const n = String(ing.name || '').toLowerCase();
  if (/\bres\b/.test(n)) return true;
  return VARIABLE_WEIGHT_HINTS.some((k) => n.includes(k));
}

function isoDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function movementTypeLabel(type) {
  if (type === 'entrada') return 'Entrada';
  if (type === 'merma') return 'Merma';
  if (type === 'salida') return 'Salida';
  return type || '-';
}

function exportMovementsExcel(rows) {
  const headers = ['Fecha', 'Tipo', 'Lote', 'Insumo', 'Cantidad', 'Unidad', 'Zona', 'Proveedor', 'Referencia', 'Notas'];
  const lines = [
    headers,
    ...rows.map((row) => [
      String(row.occurred_at || '').slice(0, 19).replace('T', ' '),
      movementTypeLabel(row.type),
      row.batch_code || '',
      row.ingredient || '',
      row.quantity ?? '',
      row.unit || '',
      row.storage_zone || '',
      row.supplier_name || '',
      row.reference || '',
      row.notes || '',
    ]),
  ];
  const csv = `\uFEFF${lines.map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\n')}`;
  const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reportes_bodega_${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

const ZONES = ['A-01', 'A-02', 'B-01', 'C-01', 'Refrigerado', 'Congelado'];

function defaultExpirationFor(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('pollo') || n.includes('carne') || n.includes('pescado') || n.includes('cerdo')) {
    return isoDateOffset(7);
  }
  if (n.includes('leche') || n.includes('queso') || n.includes('lact')) {
    return isoDateOffset(15);
  }
  if (n.includes('verdura') || n.includes('tomate') || n.includes('cebolla') || n.includes('piment')) {
    return isoDateOffset(12);
  }
  return isoDateOffset(90);
}

const QUALITY_CHECKS = [
  { key: 'packaging', label: 'Empaque íntegro, limpio y sin roturas ni derrames' },
  { key: 'labeling', label: 'Etiquetado con código de lote y fecha de vencimiento legible' },
  { key: 'sanitary_registry', label: 'Registro sanitario INVIMA vigente y documentación/factura legal' },
];

function QrPreview({ value, size = 136 }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    const text = String(value || 'SIN-CODIGO');
    QRCode.toDataURL(text, { width: size, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-mono"
      >
        QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`Código QR ${value || ''}`}
      width={size}
      height={size}
      className="bg-white rounded-xl border border-slate-200 p-1"
    />
  );
}

export default function MicroStock({ user }) {
  // Control de vistas: identifica que subvista de inventario mostrar segun la ruta activa en el navegador
  const location = useLocation();
  const view = location.pathname === '/stock/lotes'
    ? 'lotes'
    : location.pathname === '/stock/entradas'
      ? 'entradas'
      : location.pathname === '/stock/alertas'
        ? 'reportes'
        : 'resumen';

  const role = user?.role || 'ADMINISTRADOR';
  const canView = hasReadAccess(role, 'inventory_stock');
  const canWrite = hasModuleAccess(role, 'inventory_stock') && can(role, 'create');

  const [batches, setBatches] = useState([]);
  const [summary, setSummary] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterQuarantine, setFilterQuarantine] = useState(false);
  const [search, setSearch] = useState('');

  const [blockTarget, setBlockTarget] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [labelTarget, setLabelTarget] = useState(null);
  const [labelQrSvg, setLabelQrSvg] = useState('');

  const [suppliersList, setSuppliersList] = useState([]);
  const [tareStandards, setTareStandards] = useState([]);

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [poLoading, setPoLoading] = useState(false);
  const [poSearch, setPoSearch] = useState('');
  const [poFilterStatus, setPoFilterStatus] = useState('all');
  const [selectedPo, setSelectedPo] = useState(null);
  const [receptionZone, setReceptionZone] = useState('A-01');
  const [receptionChecklist, setReceptionChecklist] = useState({
    packaging: true,
    labeling: true,
    sanitary_registry: true,
  });
  const [receptionItems, setReceptionItems] = useState([]);
  const [receptionSubmitting, setReceptionSubmitting] = useState(false);
  const [receptionResult, setReceptionResult] = useState(null);

  const [newPoOpen, setNewPoOpen] = useState(false);
  const [newPoSupplierId, setNewPoSupplierId] = useState('');
  const [newPoExpectedDate, setNewPoExpectedDate] = useState(() => isoDateOffset(0));
  const [newPoInvoiceNumber, setNewPoInvoiceNumber] = useState('');
  const [newPoNotes, setNewPoNotes] = useState('');
  const [newPoInvoiceFile, setNewPoInvoiceFile] = useState(null);
  const [newPoItems, setNewPoItems] = useState([{ ingredient_id: '', expected_quantity: '' }]);
  const [newPoSubmitting, setNewPoSubmitting] = useState(false);

  const [quickSupOpen, setQuickSupOpen] = useState(false);
  const [quickSupName, setQuickSupName] = useState('');
  const [quickSupTaxId, setQuickSupTaxId] = useState('');
  const [quickSupPhone, setQuickSupPhone] = useState('');
  const [quickSupRegistry, setQuickSupRegistry] = useState('');
  const [quickSupSubmitting, setQuickSupSubmitting] = useState(false);

  const [invoiceModalPo, setInvoiceModalPo] = useState(null);
  const [invoiceUploadFile, setInvoiceUploadFile] = useState(null);
  const [invoiceUploadNumber, setInvoiceUploadNumber] = useState('');
  const [invoiceUploading, setInvoiceUploading] = useState(false);
  const [invoiceOpeningId, setInvoiceOpeningId] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [movements, setMovements] = useState([]);
  const [reportFrom, setReportFrom] = useState(() => isoDateOffset(-120));
  const [reportTo, setReportTo] = useState(() => isoDateOffset(0));
  const [reportType, setReportType] = useState('all');

  const defaultTareKg = useMemo(() => Number(tareStandards[0]?.weight_kg ?? 1.8), [tareStandards]);

  // Llenado de CRUDs (index - Listar): consulta por Axios las rutas de resumen de inventario, lotes FEFO, movimientos y ordenes de compra, guardando el JSON en cada estado
  const fetchInventorySummary = () => {
    setInventoryLoading(true);
    stock.getInventorySummary()
      .then((res) => {
        setInventoryItems(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []);
        if (res.data?.summary) setSummary(res.data.summary);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setInventoryLoading(false));
  };

  const fetchBatches = () => {
    stock.getBatches({
      status: filterStatus === 'all' ? undefined : filterStatus,
      quarantined: filterQuarantine ? 'true' : undefined,
      search: search || undefined,
    })
      .then((res) => {
        setBatches(Array.isArray(res.data?.batches) ? res.data.batches : []);
        setSummary(res.data?.summary || null);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const refreshSummary = () => {
    stock.getBatches()
      .then((res) => {
        setSummary(res.data?.summary || null);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const fetchMovements = () => {
    stock.getMovements({
      from: reportFrom || undefined,
      to: reportTo || undefined,
      type: reportType === 'all' ? 'all' : reportType,
    })
      .then((res) => {
        setMovements(Array.isArray(res.data?.movements) ? res.data.movements : []);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const fetchPurchaseOrders = () => {
    setPoLoading(true);
    stock.getPurchaseOrders()
      .then((res) => {
        const list = Array.isArray(res.data?.purchase_orders) ? res.data.purchase_orders : [];
        setPurchaseOrders(list);
        setSelectedPo((cur) => (cur ? list.find((p) => p.id === cur.id) || cur : null));
      })
      .catch((err) => {
        console.error('Error al cargar órdenes de compra:', err);
      })
      .finally(() => setPoLoading(false));
  };

  const fetchSuppliers = () => {
    suppliersApi.index({ only_active: 1 })
      .then((res) => {
        setSuppliersList(Array.isArray(res.data?.suppliers) ? res.data.suppliers : []);
      })
      .catch(() => {});
  };

  const fetchTareStandards = () => {
    stock.getTareStandards()
      .then((res) => {
        setTareStandards(Array.isArray(res.data?.tare_standards) ? res.data.tare_standards : []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!canView) return;
    fetchInventorySummary();
    stock.getIngredientStock()
      .then((res) => setIngredients(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []))
      .catch(() => setLoadError(true));
    refreshSummary();
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchTareStandards();
  }, [canView]);

  useEffect(() => {
    if (!canView) return;
    fetchBatches();
  }, [canView, filterStatus, filterQuarantine, search]);

  useEffect(() => {
    if (!canView || view !== 'reportes') return;
    fetchMovements();
  }, [canView, view, reportFrom, reportTo, reportType]);

  useEffect(() => {
    if (!canView || view !== 'entradas') return;
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchTareStandards();
  }, [canView, view]);

  useEffect(() => {
    if (!labelTarget) {
      setLabelQrSvg('');
      return;
    }
    const text = String(labelTarget.qr_code_hash || labelTarget.batch_code || '');
    QRCode.toString(text, { type: 'svg', width: 120, margin: 1, errorCorrectionLevel: 'M' })
      .then((svg) => setLabelQrSvg(svg))
      .catch(() => setLabelQrSvg(''));
  }, [labelTarget]);

  const handleSelectPo = (po) => {
    setSelectedPo(po);
    const hasRefrigerated = (po.items || []).some((it) => {
      const n = (it.ingredient_name || '').toLowerCase();
      return n.includes('pollo') || n.includes('carne') || n.includes('pescado');
    });
    setReceptionZone(hasRefrigerated ? 'Refrigerado' : 'A-01');
    setReceptionChecklist({
      packaging: true,
      labeling: true,
      sanitary_registry: true,
    });
    const tareInit = defaultTareKg;
    const defaultStdId = tareStandards[0]?.id ? String(tareStandards[0].id) : 'manual';
    setReceptionItems(
      (po.items || []).map((it) => {
        const isVarWeight = it.is_variable_weight || isVariableWeightIngredient({ name: it.ingredient_name });
        return {
          id: it.id,
          ingredient_id: it.ingredient_id,
          ingredient_name: it.ingredient_name,
          unit: it.unit,
          cost_per_unit: it.cost_per_unit,
          expected_quantity: it.expected_quantity,
          received_quantity: String(it.expected_quantity),
          is_variable_weight: isVarWeight,
          tare_standard_id: isVarWeight ? defaultStdId : 'manual',
          gross_weight: isVarWeight ? String((it.expected_quantity + tareInit).toFixed(2)) : '',
          tare_weight: isVarWeight ? String(tareInit.toFixed(2)) : '',
          expiration_date: defaultExpirationFor(it.ingredient_name),
          batch_code: '',
          supplier_batch_code: '',
        };
      })
    );
    setReceptionResult(null);
    setFeedback(null);
  };

  const updateReceptionItem = (idx, field, val) => {
    setReceptionItems((prev) => {
      const next = [...prev];
      const item = { ...next[idx], [field]: val };

      if (field === 'tare_standard_id') {
        if (val !== 'manual') {
          const found = tareStandards.find((t) => String(t.id) === String(val));
          if (found) {
            item.tare_weight = String(Number(found.weight_kg).toFixed(2));
            const g = parseFloat(item.gross_weight) || 0;
            const net = Math.max(0, g - Number(found.weight_kg));
            if (item.gross_weight) {
              item.received_quantity = net > 0 ? String(net.toFixed(2)) : '0';
            }
          }
        }
      } else if (field === 'gross_weight' || field === 'tare_weight') {
        if (field === 'tare_weight') {
          item.tare_standard_id = 'manual';
        }
        const g = parseFloat(field === 'gross_weight' ? val : item.gross_weight) || 0;
        const t = parseFloat(field === 'tare_weight' ? val : item.tare_weight) || 0;
        const net = Math.max(0, g - t);
        item.received_quantity = net > 0 ? String(net.toFixed(2)) : '0';
      }

      next[idx] = item;
      return next;
    });
  };

  const setItemExact = (idx) => {
    setReceptionItems((prev) => {
      const next = [...prev];
      const it = next[idx];
      const currentTare = parseFloat(it.tare_weight);
      const tareVal = !Number.isNaN(currentTare) && currentTare > 0 ? currentTare : defaultTareKg;
      next[idx] = {
        ...it,
        received_quantity: String(it.expected_quantity),
        gross_weight: it.is_variable_weight ? String((it.expected_quantity + tareVal).toFixed(2)) : '',
        tare_weight: it.is_variable_weight ? String(tareVal.toFixed(2)) : '',
      };
      return next;
    });
  };

  const setAllItemsExact = () => {
    setReceptionItems((prev) =>
      prev.map((it) => {
        const currentTare = parseFloat(it.tare_weight);
        const tareVal = !Number.isNaN(currentTare) && currentTare > 0 ? currentTare : defaultTareKg;
        return {
          ...it,
          received_quantity: String(it.expected_quantity),
          gross_weight: it.is_variable_weight ? String((it.expected_quantity + tareVal).toFixed(2)) : '',
          tare_weight: it.is_variable_weight ? String(tareVal.toFixed(2)) : '',
        };
      })
    );
  };

  const receptionCalculations = useMemo(() => {
    let totalExpectedValue = 0;
    let totalReceivedValue = 0;
    let totalLossValue = 0;
    let totalShortageCount = 0;
    let totalSurplusCount = 0;

    const itemsSummary = receptionItems.map((it) => {
      const expected = parseFloat(it.expected_quantity) || 0;
      const received = parseFloat(it.received_quantity) || 0;
      const cost = parseFloat(it.cost_per_unit) || 0;
      const diff = Math.round((received - expected) * 10000) / 10000;
      const expectedVal = Math.round(expected * cost);
      const receivedVal = Math.round(received * cost);
      const diffVal = Math.round(diff * cost);

      totalExpectedValue += expectedVal;
      totalReceivedValue += receivedVal;

      if (diff < 0) {
        totalLossValue += Math.abs(diffVal);
        totalShortageCount++;
      } else if (diff > 0) {
        totalSurplusCount++;
      }

      return {
        ...it,
        expected,
        received,
        diff,
        expectedVal,
        receivedVal,
        diffVal,
      };
    });

    return {
      itemsSummary,
      totalExpectedValue,
      totalReceivedValue,
      totalLossValue,
      totalShortageCount,
      totalSurplusCount,
      isPerfectMatch: totalShortageCount === 0 && totalSurplusCount === 0,
    };
  }, [receptionItems]);

  const handleCreateQuickSupplier = async () => {
    if (!quickSupName.trim()) {
      setFeedback({ type: 'error', message: 'Ingresa el nombre del proveedor.' });
      return;
    }
    setQuickSupSubmitting(true);
    try {
      const res = await suppliersApi.store({
        name: quickSupName.trim(),
        tax_id: quickSupTaxId.trim() || null,
        phone: quickSupPhone.trim() || null,
        sanitary_registry: quickSupRegistry.trim() || null,
      });
      const created = res.data?.supplier;
      if (created) {
        setSuppliersList((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        setNewPoSupplierId(String(created.id));
      }
      setQuickSupOpen(false);
      setQuickSupName('');
      setQuickSupTaxId('');
      setQuickSupPhone('');
      setQuickSupRegistry('');
      setFeedback({ type: 'success', message: res.data?.message || 'Proveedor registrado y seleccionado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'No se pudo crear el proveedor.' });
    } finally {
      setQuickSupSubmitting(false);
    }
  };

  const handleCreatePurchaseOrder = async (e) => {
    e?.preventDefault?.();
    if (!newPoSupplierId) {
      setFeedback({ type: 'error', message: 'Selecciona o crea un proveedor para la Orden de Compra.' });
      return;
    }
    const validItems = newPoItems
      .filter((it) => it.ingredient_id && parseFloat(it.expected_quantity) > 0)
      .map((it) => ({
        ingredient_id: Number(it.ingredient_id),
        expected_quantity: parseFloat(it.expected_quantity),
      }));

    if (validItems.length === 0) {
      setFeedback({ type: 'error', message: 'Agrega al menos un insumo con cantidad mayor a cero.' });
      return;
    }

    setNewPoSubmitting(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('supplier_id', newPoSupplierId);
      fd.append('expected_date', newPoExpectedDate || isoDateOffset(0));
      if (newPoInvoiceNumber.trim()) fd.append('invoice_number', newPoInvoiceNumber.trim());
      if (newPoNotes.trim()) fd.append('notes', newPoNotes.trim());
      if (newPoInvoiceFile) fd.append('invoice_file', newPoInvoiceFile);
      fd.append('items', JSON.stringify(validItems));

      const res = await stock.createPurchaseOrder(fd);
      setNewPoOpen(false);
      setNewPoSupplierId('');
      setNewPoInvoiceNumber('');
      setNewPoNotes('');
      setNewPoInvoiceFile(null);
      setNewPoItems([{ ingredient_id: '', expected_quantity: '' }]);
      setFeedback({ type: 'success', message: res.data?.message || 'Orden de Compra creada.' });
      fetchPurchaseOrders();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Error al crear la Orden de Compra.' });
    } finally {
      setNewPoSubmitting(false);
    }
  };

  const handleViewInvoice = async (po) => {
    if (!po?.has_invoice) return;
    setInvoiceOpeningId(po.id);
    try {
      const res = await stock.getPurchaseOrderInvoice(po.id);
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setFeedback({ type: 'error', message: 'No se pudo cargar la factura adjunta.' });
    } finally {
      setInvoiceOpeningId(null);
    }
  };

  const handleUploadInvoiceSubmit = async (e) => {
    e?.preventDefault?.();
    if (!invoiceModalPo || !invoiceUploadFile) return;
    setInvoiceUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('invoice_file', invoiceUploadFile);
      if (invoiceUploadNumber.trim()) {
        fd.append('invoice_number', invoiceUploadNumber.trim());
      }
      const res = await stock.uploadPurchaseOrderInvoice(invoiceModalPo.id, fd);
      setInvoiceModalPo(null);
      setInvoiceUploadFile(null);
      setInvoiceUploadNumber('');
      setFeedback({ type: 'success', message: res.data?.message || 'Factura cargada correctamente.' });
      fetchPurchaseOrders();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Error al subir el archivo de factura.' });
    } finally {
      setInvoiceUploading(false);
    }
  };

  const handleSubmitReception = async () => {
    if (!selectedPo) return;

    const allChecked = QUALITY_CHECKS.every((c) => receptionChecklist[c.key]);
    if (!allChecked) {
      setFeedback({ type: 'error', message: 'Todos los controles del checklist sanitario BPM deben ser verificados.' });
      return;
    }

    if (!receptionZone) {
      setFeedback({ type: 'error', message: 'Selecciona la zona de bodega de destino.' });
      return;
    }

    for (const it of receptionItems) {
      const r = parseFloat(it.received_quantity);
      if (isNaN(r) || r < 0) {
        setFeedback({ type: 'error', message: `Cantidad física inválida para el insumo ${it.ingredient_name}.` });
        return;
      }
      if (!it.expiration_date) {
        setFeedback({ type: 'error', message: `Fecha de vencimiento requerida para ${it.ingredient_name}.` });
        return;
      }
    }

    setReceptionSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        purchase_order_code: selectedPo.code,
        storage_zone: receptionZone,
        quality_checklist: receptionChecklist,
        items: receptionItems.map((it) => ({
          ingredient_id: it.ingredient_id,
          expected_quantity: it.expected_quantity,
          received_quantity: parseFloat(it.received_quantity) || 0,
          expiration_date: it.expiration_date,
          gross_weight: it.gross_weight ? parseFloat(it.gross_weight) : null,
          tare_weight: it.tare_weight ? parseFloat(it.tare_weight) : null,
          batch_code: it.batch_code?.trim() || null,
          supplier_batch_code: it.supplier_batch_code?.trim() || null,
        })),
      };

      const res = await stock.receptionMatch(payload);
      setReceptionResult(res.data);
      setFeedback({
        type: 'success',
        message: `¡Recepción completada! Se registraron ${res.data.batches_created_count} lotes en bodega para la orden ${selectedPo.code}.`,
      });
      fetchBatches();
      fetchInventorySummary();
      fetchPurchaseOrders();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Error al procesar la recepción por excepción.';
      setFeedback({ type: 'error', message: errMsg });
    } finally {
      setReceptionSubmitting(false);
    }
  };

  const confirmBlock = async () => {
    if (!blockTarget) return;
    const blocking = !blockTarget.is_quarantined;
    if (blocking && !blockReason.trim()) {
      setFeedback({ type: 'error', message: 'Indica el motivo de la cuarentena.' });
      return;
    }
    try {
      await stock.blockBatch(blockTarget.id, { is_quarantined: blocking, quarantine_reason: blockReason });
      setBlockTarget(null);
      setBlockReason('');
      setFeedback(null);
      fetchBatches();
      fetchInventorySummary();
    } catch (e) {
      setFeedback({ type: 'error', message: e.response?.data?.message || 'No se pudo actualizar el lote.' });
    }
  };

  const runPrint = async () => {
    if (!labelTarget) return;
    const codeVal = String(labelTarget.qr_code_hash || labelTarget.batch_code || '');
    const svgHtml = labelQrSvg || await QRCode.toString(codeVal, { type: 'svg', width: 120, margin: 1, errorCorrectionLevel: 'M' }).catch(() => '');
    const w = window.open('', '_blank', 'width=420,height=600');
    if (!w) return;
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" /><title>Etiqueta ${labelTarget.batch_code}</title><style>body{font-family:system-ui,sans-serif;margin:0;padding:24px;color:#0f172a}.card{border:2px solid #0f172a;border-radius:16px;padding:16px}.row{display:flex;align-items:center;gap:16px}.code{font-family:monospace;font-weight:700}.muted{color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:.12em}hr{border:none;border-top:1px solid #cbd5e1;margin:12px 0}</style></head><body><div class="card"><div class="row">${svgHtml}<div><p class="muted">Lote</p><p class="code">${labelTarget.batch_code}</p><p class="muted">Insumo</p><p>${labelTarget.ingredient?.name || '-'}</p></div></div><hr /><p class="muted">Vence</p><p>${formatHumanDate(labelTarget.expiration_date)}</p><p class="muted">Proveedor</p><p>${labelTarget.supplier_name || '-'}</p><p class="muted">Zona</p><p>${labelTarget.storage_zone || '-'}</p><p class="muted">Código QR</p><p class="code" style="font-size:11px">${codeVal}</p></div></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const filteredPurchaseOrders = useMemo(() => {
    return (purchaseOrders || []).filter((po) => {
      const matchSearch =
        !poSearch.trim() ||
        po.code?.toLowerCase().includes(poSearch.toLowerCase()) ||
        po.supplier_name?.toLowerCase().includes(poSearch.toLowerCase()) ||
        po.invoice_number?.toLowerCase().includes(poSearch.toLowerCase());
      const matchStatus =
        poFilterStatus === 'all'
          ? true
          : poFilterStatus === 'pending'
            ? po.status === 'pending' || po.status === 'partial'
            : po.status === poFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [purchaseOrders, poSearch, poFilterStatus]);

  if (loadError) {
    return (
      <ModuleError
        onReload={() => {
          setLoadError(false);
          fetchBatches();
          refreshSummary();
          if (view === 'reportes') fetchMovements();
          stock.getIngredientStock()
            .then((res) => setIngredients(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []))
            .catch(() => setLoadError(true));
        }}
      />
    );
  }

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center">
          <div className="mb-4 text-slate-700"><AppIcon name="lock-fill" size={48} /></div>
          <h2 className="text-xl font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-2">No tienes permisos para acceder a Inventario & Stock</p>
          <p className="text-xs text-slate-400 mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  const totalAlerts = (summary?.warning ?? 0) + (summary?.critical ?? 0);

  return (
    <div className="space-y-3 md:space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {view === 'reportes'
              ? 'Reportes de Bodega'
              : view === 'entradas'
                ? 'Entradas de Proveedores'
                : 'Inventario & Stock'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {view === 'reportes'
              ? 'Auditoría plana de movimientos de bodega: entradas, mermas y salidas'
              : view === 'entradas'
                ? 'Recepción por Excepción: cruce automático contra ASN / Órdenes de Compra y liquidación de mermas en muelle'
                : 'Control consolidado de insumos y desglose de lotes físicos FEFO en bodega'}
          </p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={canWrite ? 'CONTROL DE STOCK BODEGA' : 'SOLO LECTURA'} color={canWrite ? 'lime' : 'slate'} />
        </div>
      </div>

      {feedback?.type === 'error' && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
          <AppIcon name="exclamation-octagon"  aria-hidden="true" />
          {feedback.message}
        </div>
      )}
      {feedback?.type === 'success' && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-lime-50 border border-lime-300 text-lime-900 flex items-center gap-2">
          <AppIcon name="check2-circle"  aria-hidden="true" />
          {feedback.message}
        </div>
      )}

      {view === 'resumen' && (
        <div className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
            <FreshCard
              title="Zonas y Stock por Unidad"
              value={`${summary?.available_batches ?? 0} lotes`}
              subtitle={
                (summary?.unit_breakdown || []).length > 0
                  ? `${summary?.active_zones_count ?? 0} zonas · ${summary.unit_breakdown.map((u) => `${u.quantity} ${u.unit}`).join(' · ')}`
                  : `${summary?.active_zones_count ?? 0} zonas activas`
              }
              icon="box-seam"
              color="slate"
            />
            <FreshCard title="Valor Total Inventario" value={formatCOP(summary?.total_inventory_value || 0)} subtitle="Capital activo en bodega (COP)" icon="cash-coin" color="lime" />
            <FreshCard title="Lotes en Riesgo" value={totalAlerts} subtitle={`${summary?.critical ?? 0} vencidos · ${summary?.warning ?? 0} por vencer`} icon="exclamation-triangle" color="terracotta" />
            <FreshCard title="Quiebre & Reposición" value={(summary?.rupture?.length ?? 0) + (summary?.low_stock?.length ?? 0)} subtitle={`${summary?.rupture?.length ?? 0} quiebres · ${summary?.low_stock?.length ?? 0} bajos`} icon="slash-circle" color="slate" />
          </div>

          <InventoryMasterDetailGrid
            items={inventoryItems}
            loading={inventoryLoading}
            onPrintLabel={(batch) => setLabelTarget(batch)}
            onQuarantineToggle={(batch) => {
              setBlockTarget(batch);
              setBlockReason('');
            }}
            canWrite={canWrite}
            defaultExpandAll={false}
          />

          <div className="bg-white/80 rounded-3xl border border-slate-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-bold text-slate-900">Stock por Zona y Unidad de Medida</h3>
                <p className="text-[11px] text-slate-500">Desglose independiente sin mezclar kilogramos, litros ni unidades de empaque.</p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Antigüedad media {summary?.avg_age_days ?? 0} días · Frescura {summary?.freshness_index ?? 0}%
              </span>
            </div>
            {(summary?.unit_breakdown || []).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {summary.unit_breakdown.map((u) => (
                  <span key={u.unit} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-lime-400 text-xs font-mono font-bold">
                    {u.quantity} {u.unit}
                    <span className="text-white/50 font-normal">({u.batches} lotes)</span>
                  </span>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
              {(summary?.zones || []).map((z) => (
                <div key={z.zone} className="bg-cream rounded-2xl border border-slate-200 p-3">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Zona {z.zone}</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {(z.units || []).length > 0
                      ? z.units.map((u) => `${u.quantity} ${u.unit}`).join(' · ')
                      : 'Sin saldo'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{z.batches} lotes activos</p>
                </div>
              ))}
              {(!summary?.zones || summary.zones.length === 0) && (
                <p className="text-sm text-slate-400 col-span-full">Sin zonas con stock registrado.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5">
              <h3 className="font-bold text-slate-900 mb-3">Insumos Más Usados</h3>
              <div className="space-y-2">
                {(summary?.top_ingredients || []).map((ing) => (
                  <div key={ing.name} className="flex items-center justify-between bg-cream rounded-2xl px-4 py-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{ing.name}</p>
                      <p className="text-[11px] text-slate-400">{ing.usage_count} recetas</p>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{ing.demand} {ing.unit}</span>
                  </div>
                ))}
                {(!summary?.top_ingredients || summary.top_ingredients.length === 0) && (
                  <p className="text-sm text-slate-400">Sin recetas asociadas.</p>
                )}
              </div>
            </div>

            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5">
              <h3 className="font-bold text-slate-900 mb-3">Alertas de Quiebre & Reposición</h3>
              <div className="space-y-2">
                {[...(summary?.rupture || []), ...(summary?.low_stock || [])].map((ing) => (
                  <div key={ing.id} className="flex items-center justify-between bg-cream rounded-2xl px-4 py-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={ing.status} />
                      <span className="text-sm font-semibold text-slate-800">{ing.name}</span>
                    </div>
                    <span className="text-sm text-slate-600">{ing.available} / mín {ing.min_stock} {ing.unit}</span>
                  </div>
                ))}
                {(summary?.rupture?.length ?? 0) + (summary?.low_stock?.length ?? 0) === 0 && (
                  <p className="text-sm text-slate-400">Sin alertas de reposición.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 md:gap-4">
            <FreshCard title="Índice de Rotación" value={`${summary?.rotation_index ?? 0}%`} subtitle="Consumo sobre stock recibido" icon="arrow-repeat" color="cream" />
            <FreshCard title="Índice de Frescura" value={`${summary?.freshness_index ?? 0}%`} subtitle="Lotes óptimos sobre total" icon="shield-check" color="lime" />
            <FreshCard title="Lotes en Cuarentena" value={summary?.quarantined ?? 0} subtitle="Bloqueados por calidad" icon="shield-exclamation" color="terracotta" />
          </div>
        </div>
      )}

      {view === 'entradas' && !selectedPo && (
        <div className="space-y-4 md:space-y-6">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-5 md:p-6 text-white border border-slate-700 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-lime-400/20 text-lime-400 text-xs font-semibold">
                  <AppIcon name="box-arrow-in-down"  /> Recepción por Excepción (ASN / OC)
                </div>
                <h2 className="text-xl md:text-2xl font-bold">Muelle de Recepción de Mercancía</h2>
                <p className="text-xs md:text-sm text-slate-300 max-w-2xl">
                  Cruce automático contra la Orden de Compra precargada. Selecciona la orden que ingresa al muelle; el sistema despliega el manifiesto esperado y el operario únicamente registra el conteo físico real y controla mermas.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canWrite && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setNewPoOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold bg-lime-400 hover:bg-lime-500 text-slate-900 flex items-center gap-1.5 transition-colors shadow-xs btn-press"
                  >
                    <AppIcon name="plus-lg" size={14} />
                    Nueva Orden de Compra / Subir Factura
                  </button>
                )}
                <button
                  type="button"
                  onClick={fetchPurchaseOrders}
                  disabled={poLoading}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/10 text-white flex items-center gap-1.5 transition-colors"
                >
                  <AppIcon name="arrow-repeat" size={14} className={poLoading ? 'animate-spin' : ''} />
                  Actualizar Manifiestos
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white/90 rounded-2xl border border-slate-200 p-3 md:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <AppIcon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"  />
              <input
                type="text"
                value={poSearch}
                onChange={(e) => setPoSearch(e.target.value)}
                placeholder="Buscar por código (OC-...) o nombre de proveedor..."
                className="w-full pl-9 pr-4 py-2 text-xs md:text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto text-xs">
              {[
                { id: 'all', label: 'Todas' },
                { id: 'pending', label: 'Pendientes / Muelle' },
                { id: 'received', label: 'Recibidas' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPoFilterStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    poFilterStatus === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {poLoading && purchaseOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <AppIcon name="arrow-repeat" className="animate-spin text-3xl mb-2 block"  />
              Cargando manifiestos de órdenes de compra...
            </div>
          ) : filteredPurchaseOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-slate-500">
              <AppIcon name="inbox" className="text-4xl text-slate-300 mb-2 block"  />
              <p className="font-semibold text-slate-700">No se encontraron órdenes de compra esperadas.</p>
              <p className="text-xs text-slate-400 mt-1">Verifica los filtros aplicados o sincroniza los manifiestos de proveedores.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPurchaseOrders.map((po) => {
                const isCompleted = po.status === 'received';
                const isPartial = po.status === 'partial';
                return (
                  <div
                    key={po.id}
                    className={`bg-white rounded-3xl border transition-all p-5 flex flex-col justify-between shadow-xs card-hover ${
                      isCompleted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-lime-400'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {po.code}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : isPartial
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-lime-100 text-lime-900 border border-lime-300'
                          }`}
                        >
                          {isCompleted ? 'Recibido' : isPartial ? 'Parcial' : 'Esperado'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{po.supplier_name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <AppIcon name="calendar3"  />
                          Fecha esperada: <strong className="text-slate-600">{po.expected_date_human || po.expected_date}</strong>
                        </p>
                        {po.invoice_number && (
                          <p className="text-[11px] font-mono text-slate-600 mt-1 flex items-center gap-1">
                            <AppIcon name="receipt" size={12} className="text-slate-400" />
                            Factura: <strong>{po.invoice_number}</strong>
                          </p>
                        )}
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 space-y-1.5">
                        <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                          Manifiesto ASN ({po.items?.length || 0} insumos)
                        </p>
                        <div className="space-y-1">
                          {(po.items || []).slice(0, 3).map((it) => (
                            <div key={it.id} className="flex justify-between text-xs text-slate-600">
                              <span className="truncate pr-2">{it.ingredient_name}</span>
                              <span className="font-semibold text-slate-800 whitespace-nowrap">
                                {it.expected_quantity} {it.unit}
                              </span>
                            </div>
                          ))}
                          {(po.items?.length || 0) > 3 && (
                            <p className="text-[10px] text-slate-400 italic text-right">+ {(po.items.length - 3)} más...</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {po.has_invoice && (
                          <button
                            type="button"
                            onClick={() => handleViewInvoice(po)}
                            disabled={invoiceOpeningId === po.id}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 flex items-center gap-1 transition-colors"
                          >
                            <AppIcon name="file-earmark-text" size={12} />
                            {invoiceOpeningId === po.id ? 'Abriendo...' : 'Ver Factura'}
                          </button>
                        )}
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => {
                              setInvoiceModalPo(po);
                              setInvoiceUploadNumber(po.invoice_number || '');
                              setInvoiceUploadFile(null);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 flex items-center gap-1 transition-colors"
                          >
                            <AppIcon name="receipt" size={12} />
                            {po.has_invoice ? 'Cambiar Factura' : 'Subir Factura'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">Valor Esperado</p>
                        <p className="text-sm font-bold text-slate-900">{formatCOP(po.total_expected_value || 0)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectPo(po)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all btn-press ${
                          isCompleted
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-lime-400 hover:bg-lime-500 text-slate-900 shadow-xs active:scale-95'
                        }`}
                      >
                        <AppIcon name="truck" className="text-xs"  />
                        {isCompleted ? 'Reabrir / Revisar' : 'Descargar en Muelle'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {view === 'entradas' && selectedPo && (
        <div className="space-y-4 md:space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-4 md:p-5 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => { setSelectedPo(null); setFeedback(null); }}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shrink-0"
                  title="Volver a lista de órdenes"
                >
                  <AppIcon name="arrow-left" className="text-sm"  />
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                      {selectedPo.code}
                    </span>
                    <h2 className="text-lg md:text-xl font-bold text-slate-900">
                      {selectedPo.supplier_name}
                    </h2>
                    {selectedPo.invoice_number && (
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700">
                        Factura: {selectedPo.invoice_number}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cruce por Excepción ASN · Arribo programado: <strong>{selectedPo.expected_date_human || selectedPo.expected_date}</strong> · {receptionItems.length} insumos esperados
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end md:self-auto">
                {selectedPo.has_invoice && (
                  <button
                    type="button"
                    onClick={() => handleViewInvoice(selectedPo)}
                    disabled={invoiceOpeningId === selectedPo.id}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 flex items-center gap-1.5 transition-colors"
                  >
                    <AppIcon name="file-earmark-text" size={14} />
                    {invoiceOpeningId === selectedPo.id ? 'Abriendo...' : 'Ver Factura'}
                  </button>
                )}
                {canWrite && (
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceModalPo(selectedPo);
                      setInvoiceUploadNumber(selectedPo.invoice_number || '');
                      setInvoiceUploadFile(null);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    <AppIcon name="receipt" size={14} />
                    {selectedPo.has_invoice ? 'Cambiar Factura' : 'Subir Factura'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={setAllItemsExact}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <AppIcon name="check2-all" className="text-sm text-lime-600"  />
                  Marcar Todos 100% Conformes
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm md:text-base flex items-center gap-2">
                  <AppIcon name="clipboard2-check" className="text-lime-600"  />
                  Conteo Físico Real en Muelle vs Manifiesto ASN
                </h3>
                <p className="text-xs text-slate-400">
                  Digita la cantidad real recibida o el pesaje neto (Bruto − Tara). Las diferencias y mermas se calculan en vivo.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm">
                <thead className="bg-slate-50/80 text-[10px] uppercase font-bold tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Insumo</th>
                    <th className="py-3 px-4">Esperado (ASN)</th>
                    <th className="py-3 px-4">Costo Unitario</th>
                    <th className="py-3 px-4 min-w-[240px]">Conteo Físico Real</th>
                    <th className="py-3 px-4">Vencimiento</th>
                    <th className="py-3 px-4 min-w-[150px]">Lote Sugerido</th>
                    <th className="py-3 px-4">Desvío / Merma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receptionCalculations.itemsSummary.map((item, idx) => {
                    const isVarWeight = item.is_variable_weight;
                    const hasDiff = item.diff !== 0;
                    const isLoss = item.diff < 0;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{item.ingredient_name}</p>
                          <span className="text-[10px] text-slate-400">Unidad: {item.unit}</span>
                          {isVarWeight && (
                            <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                              <AppIcon name="speedometer2"  /> Cárnico / Balanza
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                          {item.expected} {item.unit}
                          <span className="block text-[11px] text-slate-400 font-sans">
                            {formatCOP(item.expectedVal)}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {formatCOP(item.cost_per_unit)}
                        </td>
                        <td className="py-3 px-4">
                          {isVarWeight ? (
                            <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Estándar de Tara</label>
                                <select
                                  value={item.tare_standard_id || 'manual'}
                                  onChange={(e) => updateReceptionItem(idx, 'tare_standard_id', e.target.value)}
                                  className="w-full px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:ring-1 focus:ring-lime-400 outline-none"
                                >
                                  {tareStandards.map((ts) => (
                                    <option key={ts.id} value={String(ts.id)}>
                                      {ts.name} ({Number(ts.weight_kg).toFixed(3)} kg)
                                    </option>
                                  ))}
                                  <option value="manual">Tara manual / personalizada</option>
                                </select>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Peso Bruto</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.gross_weight || ''}
                                    onChange={(e) => updateReceptionItem(idx, 'gross_weight', e.target.value)}
                                    placeholder="0.00"
                                    className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-1 focus:ring-lime-400 outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Tara (kg)</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.tare_weight || ''}
                                    onChange={(e) => updateReceptionItem(idx, 'tare_weight', e.target.value)}
                                    placeholder="0.00"
                                    className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white font-mono focus:ring-1 focus:ring-lime-400 outline-none"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
                                <span className="text-[10px] text-slate-500 font-medium">Peso Neto Ingresado:</span>
                                <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                  {item.received} {item.unit}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.received_quantity}
                                onChange={(e) => updateReceptionItem(idx, 'received_quantity', e.target.value)}
                                className="w-28 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white font-mono font-bold text-slate-900 focus:ring-2 focus:ring-lime-400 outline-none"
                              />
                              <span className="text-xs text-slate-500">{item.unit}</span>
                              <button
                                type="button"
                                onClick={() => setItemExact(idx)}
                                title="Restablecer al 100% esperado"
                                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                              >
                                = 100%
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="date"
                            value={item.expiration_date}
                            onChange={(e) => updateReceptionItem(idx, 'expiration_date', e.target.value)}
                            className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                          />
                        </td>
                        <td className="py-3 px-4 space-y-1.5">
                          <input
                            type="text"
                            value={item.batch_code}
                            onChange={(e) => updateReceptionItem(idx, 'batch_code', e.target.value)}
                            placeholder={`LOT-${selectedPo.code}-${item.ingredient_id}`}
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                          />
                          <input
                            type="text"
                            value={item.supplier_batch_code || ''}
                            onChange={(e) => updateReceptionItem(idx, 'supplier_batch_code', e.target.value)}
                            placeholder="Lote Proveedor (opcional)"
                            className="w-full px-2.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-lime-400 outline-none"
                          />
                        </td>
                        <td className="py-3 px-4">
                          {!hasDiff ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-xl">
                              <AppIcon name="check-circle-fill" className="text-emerald-600"  /> Conforme ($0)
                            </span>
                          ) : isLoss ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg">
                                <AppIcon name="exclamation-triangle-fill" className="text-rose-500"  />
                                Merma: {item.diff} {item.unit}
                              </span>
                              <span className="block text-[10px] font-mono font-bold text-rose-600">
                                - {formatCOP(Math.abs(item.diffVal))}
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-lg">
                                <AppIcon name="arrow-up-circle-fill" className="text-sky-500"  />
                                Sobrante: +{item.diff} {item.unit}
                              </span>
                              <span className="block text-[10px] font-mono font-bold text-sky-700">
                                + {formatCOP(item.diffVal)}
                              </span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <label className="text-xs uppercase font-bold tracking-wider text-slate-600 flex items-center gap-1.5">
                <AppIcon name="geo-alt-fill" className="text-lime-600 text-sm"  />
                Zona de Almacenamiento
              </label>
              <select
                value={receptionZone}
                onChange={(e) => setReceptionZone(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none font-semibold text-slate-800"
              >
                {ZONES.map((zone) => (
                  <option key={zone} value={zone}>Zona {zone}</option>
                ))}
              </select>
              <p className="text-xs text-slate-400">
                Ubicación física designada para el ingreso de los lotes generados.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <label className="text-xs uppercase font-bold tracking-wider text-slate-600 flex items-center gap-1.5">
                  <AppIcon name="shield-check" className="text-emerald-600 text-sm"  />
                  Control Sanitario (BPM)
                </label>
                <button
                  type="button"
                  onClick={() => setReceptionChecklist({ packaging: true, labeling: true, sanitary_registry: true })}
                  className="text-[10px] font-bold text-lime-700 hover:text-lime-800"
                >
                  Aprobar Todo
                </button>
              </div>
              <div className="space-y-1.5">
                {QUALITY_CHECKS.map((check) => (
                  <label key={check.key} className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!receptionChecklist[check.key]}
                      onChange={(e) => setReceptionChecklist((prev) => ({ ...prev, [check.key]: e.target.checked }))}
                      className="w-4 h-4 mt-0.5 accent-lime-500 rounded shrink-0"
                    />
                    <span>{check.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl p-5 md:p-6 text-white border border-slate-800 shadow-md">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/50">Valor Esperado ASN</p>
                  <p className="text-lg md:text-xl font-bold font-mono">{formatCOP(receptionCalculations.totalExpectedValue)}</p>
                  <p className="text-[11px] text-white/40">{receptionCalculations.itemsSummary.length} insumos contratados</p>
                </div>
                <div className="pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">Valor Físico en Muelle</p>
                  <p className="text-lg md:text-xl font-bold font-mono text-lime-400">{formatCOP(receptionCalculations.totalReceivedValue)}</p>
                  <p className="text-[11px] text-white/40">Liquidación real pesada</p>
                </div>
                <div className="pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">Desvío / Merma Neta</p>
                  <p className={`text-lg md:text-xl font-bold font-mono ${receptionCalculations.totalLossValue > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {receptionCalculations.totalLossValue > 0 ? `- ${formatCOP(receptionCalculations.totalLossValue)}` : '$0 COP'}
                  </p>
                  <p className="text-[11px] text-white/40">
                    {receptionCalculations.totalLossValue > 0 ? 'Pérdida registrada por merma' : 'Entrega 100% conforme'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-stretch lg:self-auto justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPo(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReception}
                  disabled={receptionSubmitting}
                  className="px-6 py-3 rounded-2xl text-xs md:text-sm font-bold bg-lime-400 hover:bg-lime-500 text-slate-900 flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {receptionSubmitting ? (
                    <>
                      <AppIcon name="arrow-repeat" className="animate-spin"  />
                      Registrando Lotes en Bodega...
                    </>
                  ) : (
                    <>
                      <AppIcon name="box-arrow-in-down"  />
                      Confirmar Recepción por Excepción
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <Modal
            isOpen={!!receptionResult}
            onClose={() => { setReceptionResult(null); setSelectedPo(null); }}
            title="Liquidación de Muelle - Recepción Completada"
            footer={
              <button
                type="button"
                onClick={() => { setReceptionResult(null); setSelectedPo(null); }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-lime-400 hover:bg-lime-500 text-slate-900 transition-all"
              >
                Finalizar y Volver a Órdenes
              </button>
            }
          >
            {receptionResult && (
              <div className="space-y-4">
                <div className="bg-lime-50 border border-lime-300 rounded-2xl p-4 text-slate-900">
                  <div className="flex items-center gap-2 font-bold text-lime-900">
                    <AppIcon name="check-circle-fill" className="text-lime-600 text-lg"  />
                    <span>{receptionResult.message}</span>
                  </div>
                  <p className="text-xs text-lime-800 mt-1">
                    Estado de la Orden: <strong>{receptionResult.status === 'received' ? 'Recibida / Cerrada' : 'Parcial (con mermas)'}</strong> · Lotes creados: <strong>{receptionResult.batches_created_count}</strong>
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Desglose de Desvíos & Mermas</h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {(receptionResult.deviations || []).map((dev, i) => (
                      <div key={i} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs">
                        <div>
                          <p className="font-bold text-slate-800">{dev.ingredient}</p>
                          <p className="text-slate-500 font-mono text-[11px]">
                            Lote: {dev.batch_code || 'N/A'} · Esperado: {dev.expected} {dev.unit} · Recibido: {dev.received} {dev.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          {dev.difference === 0 ? (
                            <span className="text-emerald-700 font-bold">100% Conforme</span>
                          ) : dev.difference < 0 ? (
                            <span className="text-rose-600 font-bold">
                              Merma: {dev.difference} {dev.unit} ({formatCOP(Math.abs(dev.difference_value))})
                            </span>
                          ) : (
                            <span className="text-sky-700 font-bold">
                              +{dev.difference} {dev.unit} (+{formatCOP(dev.difference_value)})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {receptionResult.total_loss_value > 0 && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-xs text-rose-800">
                    <span className="font-bold">Total Pérdida por Mermas Físicas:</span>
                    <span className="font-mono font-bold text-sm text-rose-700">
                      {formatCOP(receptionResult.total_loss_value)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </Modal>
        </div>
      )}

      {view === 'reportes' && (
        <div className="space-y-4">
          <div className="bg-white/80 rounded-3xl border border-slate-200 p-4 md:p-5">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Desde</label>
                <input
                  type="date"
                  value={reportFrom}
                  onChange={(e) => setReportFrom(e.target.value)}
                  className="px-4 py-2.5 rounded-xl text-sm border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Hasta</label>
                <input
                  type="date"
                  value={reportTo}
                  onChange={(e) => setReportTo(e.target.value)}
                  className="px-4 py-2.5 rounded-xl text-sm border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Tipo de movimiento</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="px-4 py-2.5 rounded-xl text-sm border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none min-w-[180px]"
                >
                  <option value="all">Todos</option>
                  <option value="entradas">Entradas</option>
                  <option value="mermas">Mermas</option>
                  <option value="salidas">Salidas</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => exportMovementsExcel(movements)}
                className="ml-auto inline-flex items-center gap-2 bg-lime-400 hover:bg-lime-500 text-slate-900 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm"
              >
                <AppIcon name="file-earmark-excel"  aria-hidden="true" />
                Exportar a Excel
              </button>
            </div>
          </div>

          <DynamicTable
            columns={[
              { key: 'occurred_at', label: 'Fecha' },
              { key: 'type', label: 'Tipo' },
              { key: 'batch_code', label: 'Lote' },
              { key: 'ingredient', label: 'Insumo' },
              { key: 'quantity', label: 'Cantidad' },
              { key: 'reference', label: 'Referencia' },
              { key: 'notes', label: 'Notas' },
            ]}
            data={movements}
            renderRow={(row) => (
              <>
                <td className="px-4 py-3 text-sm text-slate-700">{formatHumanDate(row.occurred_at) || String(row.occurred_at || '').slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] font-bold px-2 py-1 rounded-lg border ${
                    row.type === 'entrada' ? 'bg-lime-50 border-lime-300 text-[#3F5600]'
                      : row.type === 'merma' ? 'bg-rose-50 border-rose-300 text-rose-700'
                        : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}>
                    {movementTypeLabel(row.type)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-mono font-semibold text-slate-900">{row.batch_code}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.ingredient}</td>
                <td className="px-4 py-3 text-sm font-semibold text-slate-900">{row.quantity} {row.unit}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{row.reference || '—'}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{row.notes || '—'}</td>
              </>
            )}
          />

          {movements.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-6">No hay movimientos en el rango seleccionado.</p>
          )}
        </div>
      )}

      <Modal
        isOpen={!!blockTarget}
        onClose={() => { setBlockTarget(null); setBlockReason(''); }}
        title={blockTarget?.is_quarantined ? 'Liberar Lote Aislado' : 'Dar de Baja Lote (Registro de Merma)'}
        footer={
          <>
            <button onClick={() => { setBlockTarget(null); setBlockReason(''); }} className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50 transition-all">
              Cancelar
            </button>
            <button onClick={confirmBlock} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${blockTarget?.is_quarantined ? 'bg-lime-400 hover:bg-lime-500 text-slate-900' : 'bg-rose-600 hover:bg-rose-700 text-white'}`}>
              {blockTarget?.is_quarantined ? 'Liberar Lote' : 'Confirmar Baja (Merma)'}
            </button>
          </>
        }
      >
        {blockTarget && (
          <div className="space-y-3">
            <div className="bg-cream rounded-2xl border border-slate-200 p-3 text-sm">
              <p className="font-mono font-semibold text-slate-900">{blockTarget.batch_code}</p>
              <p className="text-slate-500">{blockTarget.ingredient?.name} · {blockTarget.quantity} {blockTarget.ingredient?.unit}</p>
            </div>
            {blockTarget.is_quarantined ? (
              <p className="text-sm text-slate-600">El lote quedará disponible nuevamente para despacho y procesos.</p>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  Aislar este producto con vida útil vigente por daños físicos (ruptura de empaque, rotura de cadena de frío o contaminación).
                </p>
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Motivo de Baja / Merma (Obligatorio)</label>
                  <textarea
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    rows={3}
                    placeholder="Ej: Empaque roto en estiba, pérdida de frío durante almacenamiento, etc."
                    className="w-full px-4 py-2.5 rounded-xl text-sm border border-slate-200 bg-white focus:ring-2 focus:ring-rose-400 outline-none resize-none"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!labelTarget}
        onClose={() => setLabelTarget(null)}
        title="Etiqueta de Trazabilidad QR"
        footer={
          <>
            <button onClick={() => setLabelTarget(null)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50 transition-all">
              Cerrar
            </button>
            <button onClick={runPrint} className="px-4 py-2 rounded-xl text-sm bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all flex items-center gap-2">
              <AppIcon name="printer"  aria-hidden="true" />
              Imprimir
            </button>
          </>
        }
      >
        {labelTarget && (
          <div className="border-2 border-slate-900 rounded-2xl p-4">
            <div className="flex items-center gap-4">
              <QrPreview value={labelTarget.qr_code_hash || labelTarget.batch_code} />
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Lote</p>
                  <p className="font-mono font-bold text-slate-900">{labelTarget.batch_code}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Insumo</p>
                  <p className="text-sm text-slate-700">{labelTarget.ingredient?.name}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-200 text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Vence</p>
                <p className="text-slate-700">{formatHumanDate(labelTarget.expiration_date)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Zona</p>
                <p className="text-slate-700">{labelTarget.storage_zone || '-'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Proveedor</p>
                <p className="text-slate-700">{labelTarget.supplier_name || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={newPoOpen}
        onClose={() => { setNewPoOpen(false); setQuickSupOpen(false); }}
        title="Nueva Orden de Compra / Subir Factura"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => { setNewPoOpen(false); setQuickSupOpen(false); }}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCreatePurchaseOrder}
              disabled={newPoSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-lime-400 hover:bg-lime-500 text-slate-900 shadow-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              <AppIcon name="save2" size={14} />
              {newPoSubmitting ? 'Guardando Orden...' : 'Crear Orden de Compra'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Proveedor *</label>
              <button
                type="button"
                onClick={() => setQuickSupOpen((v) => !v)}
                className="text-xs font-bold text-[#3E5500] hover:underline flex items-center gap-1"
              >
                <AppIcon name={quickSupOpen ? 'x-lg' : 'plus-circle'} size={12} />
                {quickSupOpen ? 'Cerrar formulario proveedor' : 'Crear Proveedor Rápido'}
              </button>
            </div>

            {quickSupOpen && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 animate-slide-up">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Alta Rápida de Proveedor</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={quickSupName}
                    onChange={(e) => setQuickSupName(e.target.value)}
                    placeholder="Razón social / Nombre *"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-lime-400"
                  />
                  <input
                    type="text"
                    value={quickSupTaxId}
                    onChange={(e) => setQuickSupTaxId(e.target.value)}
                    placeholder="NIT / RUC (opcional)"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-lime-400"
                  />
                  <input
                    type="text"
                    value={quickSupPhone}
                    onChange={(e) => setQuickSupPhone(e.target.value)}
                    placeholder="Teléfono (opcional)"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-lime-400"
                  />
                  <input
                    type="text"
                    value={quickSupRegistry}
                    onChange={(e) => setQuickSupRegistry(e.target.value)}
                    placeholder="Registro Sanitario / INVIMA"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-lime-400"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCreateQuickSupplier}
                    disabled={quickSupSubmitting}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-xs font-bold disabled:opacity-50"
                  >
                    {quickSupSubmitting ? 'Guardando...' : 'Guardar y Seleccionar'}
                  </button>
                </div>
              </div>
            )}

            <select
              value={newPoSupplierId}
              onChange={(e) => setNewPoSupplierId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            >
              <option value="">Selecciona un proveedor...</option>
              {suppliersList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.tax_id ? ` (${s.tax_id})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">Fecha Esperada *</label>
              <input
                type="date"
                value={newPoExpectedDate}
                onChange={(e) => setNewPoExpectedDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">N° Factura / Remisión</label>
              <input
                type="text"
                value={newPoInvoiceNumber}
                onChange={(e) => setNewPoInvoiceNumber(e.target.value)}
                placeholder="Ej: FAC-004521"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">
              Adjuntar Factura / Manifiesto (PDF o Imagen, máx 10MB)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setNewPoInvoiceFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-lime-400 hover:file:bg-slate-800 border border-slate-200 rounded-xl p-1.5 bg-slate-50"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Insumos Esperados *</label>
              <button
                type="button"
                onClick={() => setNewPoItems((prev) => [...prev, { ingredient_id: '', expected_quantity: '' }])}
                className="text-xs font-bold text-[#3E5500] hover:underline flex items-center gap-1"
              >
                <AppIcon name="plus-lg" size={12} /> Agregar Insumo
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {newPoItems.map((row, i) => {
                const chosenIng = ingredients.find((x) => String(x.id) === String(row.ingredient_id));
                return (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <select
                      value={row.ingredient_id}
                      onChange={(e) => setNewPoItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ingredient_id: e.target.value } : it)))}
                      className="col-span-7 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    >
                      <option value="">Seleccionar artículo...</option>
                      {ingredients.map((ing) => (
                        <option key={ing.id} value={ing.id}>
                          {ing.sku ? `[${ing.sku}] ` : ''}{ing.name} ({ing.unit})
                        </option>
                      ))}
                    </select>
                    <div className="col-span-4 relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={row.expected_quantity}
                        onChange={(e) => setNewPoItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, expected_quantity: e.target.value } : it)))}
                        placeholder="Cantidad"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-mono focus:ring-2 focus:ring-lime-400 outline-none"
                      />
                      {chosenIng && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">
                          {chosenIng.unit}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewPoItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev))}
                      className="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center"
                      title="Quitar línea"
                    >
                      <AppIcon name="trash3" size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">Notas de Muelle (Opcional)</label>
            <textarea
              rows={2}
              value={newPoNotes}
              onChange={(e) => setNewPoNotes(e.target.value)}
              placeholder="Indicaciones de descarga o transportadora..."
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!invoiceModalPo}
        onClose={() => { setInvoiceModalPo(null); setInvoiceUploadFile(null); }}
        title={`Factura de Compra · ${invoiceModalPo?.code || ''}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => { setInvoiceModalPo(null); setInvoiceUploadFile(null); }}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleUploadInvoiceSubmit}
              disabled={invoiceUploading || !invoiceUploadFile}
              className="px-5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-lime-400 disabled:opacity-50"
            >
              {invoiceUploading ? 'Subiendo...' : 'Guardar Factura Adjunta'}
            </button>
          </>
        }
      >
        {invoiceModalPo && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              Proveedor: <strong>{invoiceModalPo.supplier_name}</strong>
            </p>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">N° Factura</label>
              <input
                type="text"
                value={invoiceUploadNumber}
                onChange={(e) => setInvoiceUploadNumber(e.target.value)}
                placeholder="Ej: FAC-009812"
                className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 block">Archivo (PDF, JPG, PNG o WEBP) *</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setInvoiceUploadFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-lime-400 hover:file:bg-slate-800 border border-slate-200 rounded-xl p-1.5 bg-slate-50"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
```

### frontend/src/pages/Orders.jsx

```jsx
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
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center">
          <div className="text-6xl mb-4">
            <AppIcon name="lock-fill" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-2">No tienes permisos para acceder a Pedidos</p>
          <p className="text-xs text-slate-400 mt-4">Rol: {user?.role_label}</p>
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
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Gestión Comercial, Pedidos & Clientes B2B
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
              COMERCIAL REAL
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Pedidos con detalle por SKU, validación transaccional de stock apto, asignación de zona y directorio de clientes B2B.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <TechBadge label="CONSOLIDACIÓN & RUTEO" color="lime" />
          {canCreate && activeTab === 'orders' && (
            <button
              type="button"
              onClick={openNewOrderModal}
              className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-lime-400 border border-slate-800 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nuevo Pedido</span>
            </button>
          )}
          {canCreate && activeTab === 'clients' && (
            <button
              type="button"
              onClick={() => openClientModal(null)}
              className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-lime-400 border border-slate-800 shadow-sm transition-all flex items-center gap-1.5 cursor-pointer btn-press"
            >
              <AppIcon name="plus-lg" size={14} />
              <span>Nuevo Cliente B2B</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'orders' ? 'bg-slate-900 text-lime-400' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          <AppIcon name="list-task" size={14} />
          <span>Pedidos B2B ({summary?.total || orderList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'clients' ? 'bg-slate-900 text-lime-400' : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          <AppIcon name="people" size={14} />
          <span>Clientes B2B ({clientList.length})</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-sm border flex items-center justify-between gap-2 ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-lime-50 border-lime-300 text-lime-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <AppIcon name={feedback.type === 'error' ? 'exclamation-octagon' : 'check2-circle'} size={16} />
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-xs font-bold opacity-70 hover:opacity-100">
            Cerrar
          </button>
        </div>
      )}

      {activeTab === 'orders' ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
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
              color="lime"
            />
            <FreshCard
              title="Monto Consolidado"
              value={formatCOP(summary?.total_amount || 0, true)}
              subtitle="Pedidos activos y entregados"
              icon="cash-coin"
              color="lime"
            />
          </div>

          {selectedOrderIds.size > 0 && canUpdate && (
            <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-xl border border-white/10 flex flex-wrap items-center justify-between gap-4 animate-slide-up">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-lime-400 text-slate-900 flex items-center justify-center font-bold text-lg shrink-0">
                  <AppIcon name="boxes" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">
                      {selectedOrderIds.size} {selectedOrderIds.size === 1 ? 'pedido seleccionado' : 'pedidos seleccionados'}
                    </span>
                    <span className="text-[11px] font-mono bg-lime-400 text-slate-900 font-bold px-2 py-0.5 rounded-full">
                      Total: {formatCOP(selectedTotalAmount, true)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Consolidar en una ruta activa y liberar únicamente pedidos pendientes para picking en bodega.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={targetRouteId}
                  onChange={(e) => setTargetRouteId(e.target.value)}
                  className="bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-lime-400 cursor-pointer"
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
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg btn-press ${
                    targetRouteId && !bulkProcessing
                      ? 'bg-lime-400 hover:bg-lime-500 text-slate-900 cursor-pointer active:scale-95'
                      : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <AppIcon name="box-seam" size={14} className={bulkProcessing ? 'animate-spin' : ''} />
                  <span>{bulkProcessing ? 'Liberando...' : 'Liberar para Picking'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedOrderIds(new Set())}
                  className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Deseleccionar
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center">
              {filters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilterStatus(f.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    filterStatus === f.value
                      ? 'bg-lime-400 text-slate-900 shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <AppIcon name="search" className="absolute left-3 top-2.5 text-xs text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por cliente, zona o destino..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs w-64 focus:ring-2 focus:ring-lime-400 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50/80">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={allPendingSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded text-slate-900 accent-slate-900 cursor-pointer"
                      title="Seleccionar todos los pedidos pendientes visibles"
                    />
                  </th>
                  <th className="py-3 px-3 font-mono">Orden #</th>
                  <th className="py-3 px-3">Cliente B2B</th>
                  <th className="py-3 px-3">Zona & Destino</th>
                  <th className="py-3 px-3">Monto (COP)</th>
                  <th className="py-3 px-3">Estado Operativo</th>
                  <th className="py-3 px-3">Método de Pago</th>
                  <th className="py-3 px-3">Ruta Asignada</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                      Cargando demanda de pedidos...
                    </td>
                  </tr>
                )}

                {!loading && orderList.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 text-xs">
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
                          isSelected ? 'bg-lime-50/70' : 'hover:bg-slate-50/70 bg-white'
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
                            className="w-4 h-4 rounded text-slate-900 accent-slate-900 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          />
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-xs text-slate-900">
                          PED-{order.id}
                          {order.items?.length > 0 && (
                            <span className="block text-[10px] font-normal text-slate-400">
                              {order.items.length} ítem(s)
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 font-semibold text-slate-900">
                          <div className="flex flex-col">
                            <span>{order.client?.business_name || order.client_name || 'Cliente B2B'}</span>
                            <span className="text-[10px] text-slate-400 font-normal">
                              Canal: {order.source_channel || 'web_admin'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-slate-700 text-xs max-w-[220px]" title={order.destination}>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-700 mr-1">
                            {order.delivery_zone || 'Centro'}
                          </span>
                          <span className="truncate block">{order.destination}</span>
                        </td>

                        <td className="py-3 px-3 font-mono font-bold text-slate-900 text-xs">
                          {formatCOP(order.amount)}
                        </td>

                        <td className="py-3 px-3">
                          <StatusBadge status={order.status} />
                        </td>

                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <StatusBadge status={order.payment_status} />
                            <span className="text-[10px] font-mono uppercase text-slate-400">
                              ({PAYMENT_LABELS[order.payment_method] || order.payment_method})
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-xs">
                          {order.route ? (
                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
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
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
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
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-slate-500">
              Maestro comercial de clientes B2B con zona fija, WhatsApp de notificación y condiciones de crédito.
            </p>
            <div className="relative">
              <AppIcon name="search" className="absolute left-3 top-2.5 text-xs text-slate-400" />
              <input
                type="text"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                placeholder="Buscar cliente, NIT o WhatsApp..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs w-64 outline-none focus:ring-2 focus:ring-lime-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 uppercase text-[10px] font-bold text-slate-500">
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
              <tbody className="divide-y divide-slate-100">
                {clientList.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {c.business_name}
                      <span className="block text-[10px] font-normal text-slate-400 uppercase">{c.client_type}</span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">{c.tax_id || '—'}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold text-slate-800 border border-slate-200">
                        {c.delivery_zone}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{c.address}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">{c.phone_whatsapp || '—'}</td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">
                      {formatCOP(c.credit_limit || 0, true)}
                      <span className="block text-[10px] text-slate-400">{c.credit_days || 0} días</span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.is_active ? 'bg-lime-100 text-lime-900' : 'bg-slate-200 text-slate-600'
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
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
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
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="new-order-form"
              disabled={creatingOrder || !orderForm.client_id}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-lime-400 hover:bg-slate-800 disabled:opacity-50"
            >
              {creatingOrder ? 'Validando Stock y Guardando...' : 'Crear Pedido'}
            </button>
          </>
        }
      >
        <form id="new-order-form" onSubmit={handleCreateOrder} className="space-y-4">
          {orderFormError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
              <p className="font-bold">{orderFormError.message}</p>
              {orderFormError.shortages?.map((s) => (
                <p key={s.ingredient_id} className="font-mono">
                  • {s.name}: req. {s.required} {s.unit}, apto disponible {s.available} {s.unit} (falta {s.shortage})
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Cliente B2B *</label>
              <select
                required
                value={orderForm.client_id}
                onChange={(e) => handleClientSelectChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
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
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Método de Pago</label>
              <select
                value={orderForm.payment_method}
                onChange={(e) => setOrderForm((p) => ({ ...p, payment_method: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="cash">Efectivo contra entrega</option>
                <option value="qr">Pago QR</option>
                <option value="transfer">Transferencia Bancaria</option>
                <option value="credit">Crédito Comercial B2B</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Zona Automática</label>
              <select
                value={orderForm.delivery_zone}
                onChange={(e) => setOrderForm((p) => ({ ...p, delivery_zone: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Canal de Origen</label>
              <select
                value={orderForm.source_channel}
                onChange={(e) => setOrderForm((p) => ({ ...p, source_channel: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="web_admin">Panel Web Interno</option>
                <option value="b2b_portal">Portal B2B</option>
                <option value="whatsapp">WhatsApp Comercial</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Dirección de Entrega</label>
              <input
                type="text"
                required
                value={orderForm.destination}
                onChange={(e) => setOrderForm((p) => ({ ...p, destination: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-slate-600">Líneas de Producto Terminado / SKU</label>
              <button
                type="button"
                onClick={() =>
                  setOrderForm((p) => ({
                    ...p,
                    items: [...p.items, { ingredient_id: '', quantity: '1', unit_price: '' }],
                  }))
                }
                className="text-xs font-bold text-[#3E5500] hover:underline"
              >
                + Agregar Línea
              </button>
            </div>

            {orderForm.items.map((item, idx) => {
              const selectedProd = products.find((p) => String(p.id) === String(item.ingredient_id));
              const qtyNum = Number(item.quantity || 0);
              const stockExceeded = selectedProd && qtyNum > selectedProd.available_apt;

              return (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-xl border border-slate-200/80">
                  <div className="col-span-5">
                    <select
                      required
                      value={item.ingredient_id}
                      onChange={(e) => handleOrderItemChange(idx, 'ingredient_id', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      <option value="">Producto / SKU...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          [{p.sku || `ID-${p.id}`}] {p.name} (Apto: {p.available_apt} {p.unit})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={item.quantity}
                      onChange={(e) => handleOrderItemChange(idx, 'quantity', e.target.value)}
                      placeholder="Cantidad"
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                        stockExceeded ? 'border-red-400 bg-red-50 text-red-700' : 'border-slate-200 bg-white'
                      }`}
                    />
                    {selectedProd && (
                      <span className={`text-[10px] font-mono ${stockExceeded ? 'text-red-600 font-bold' : 'text-slate-400'}`}>
                        Disp: {selectedProd.available_apt} {selectedProd.unit}
                      </span>
                    )}
                  </div>

                  <div className="col-span-3">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={item.unit_price}
                      onChange={(e) => handleOrderItemChange(idx, 'unit_price', e.target.value)}
                      placeholder="Precio COP"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white"
                    />
                  </div>

                  <div className="col-span-1 text-right">
                    {orderForm.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setOrderForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))
                        }
                        className="text-red-500 hover:text-red-700 text-xs font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end items-center gap-2 pt-2 text-sm font-extrabold text-slate-900">
              <span>Total Calculado:</span>
              <span className="font-mono text-base bg-lime-100 px-3 py-1 rounded-xl border border-lime-300">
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
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="client-form"
              disabled={savingClient}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-lime-400 hover:bg-slate-800 disabled:opacity-50"
            >
              {savingClient ? 'Guardando...' : 'Guardar Cliente'}
            </button>
          </>
        }
      >
        <form id="client-form" onSubmit={handleSaveClient} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Razón Social *</label>
            <input
              type="text"
              required
              value={clientForm.business_name}
              onChange={(e) => setClientForm((p) => ({ ...p, business_name: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">NIT / Tax ID</label>
            <input
              type="text"
              value={clientForm.tax_id}
              onChange={(e) => setClientForm((p) => ({ ...p, tax_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Tipo de Cliente</label>
            <select
              value={clientForm.client_type}
              onChange={(e) => setClientForm((p) => ({ ...p, client_type: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {CLIENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Zona Fija *</label>
            <select
              value={clientForm.delivery_zone}
              onChange={(e) => setClientForm((p) => ({ ...p, delivery_zone: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Teléfono WhatsApp</label>
            <input
              type="text"
              value={clientForm.phone_whatsapp}
              onChange={(e) => setClientForm((p) => ({ ...p, phone_whatsapp: e.target.value }))}
              placeholder="+57 300 000 0000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Dirección de Entrega *</label>
            <input
              type="text"
              required
              value={clientForm.address}
              onChange={(e) => setClientForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Correo Electrónico</label>
            <input
              type="email"
              value={clientForm.email}
              onChange={(e) => setClientForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Cupo Crédito COP</label>
              <input
                type="number"
                min="0"
                value={clientForm.credit_limit}
                onChange={(e) => setClientForm((p) => ({ ...p, credit_limit: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Días Plazo</label>
              <input
                type="number"
                min="0"
                value={clientForm.credit_days}
                onChange={(e) => setClientForm((p) => ({ ...p, credit_days: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1">
            <input
              type="checkbox"
              checked={clientForm.is_active}
              onChange={(e) => setClientForm((p) => ({ ...p, is_active: e.target.checked }))}
              className="accent-slate-900"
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
            className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
          >
            Cerrar
          </button>
        }
      >
        {showDetail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-cream rounded-2xl p-3.5 border border-slate-200/80">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Cliente B2B</p>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{showDetail.client?.business_name || showDetail.client_name || '—'}</p>
              </div>
              <div className="bg-cream rounded-2xl p-3.5 border border-slate-200/80">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Monto Liquidado</p>
                <p className="font-bold text-slate-900 font-mono text-sm mt-0.5">
                  {formatCOP(showDetail.amount, true)}
                </p>
              </div>
              <div className="bg-cream rounded-2xl p-3.5 border border-slate-200/80 col-span-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Zona y Dirección</p>
                <p className="font-semibold text-slate-900 text-xs mt-0.5">
                  Zona {showDetail.delivery_zone || 'Centro'} · {showDetail.destination}
                </p>
              </div>
              <div className="bg-cream rounded-2xl p-3.5 border border-slate-200/80">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Estado de Entrega</p>
                <StatusBadge status={showDetail.status} />
              </div>
              <div className="bg-cream rounded-2xl p-3.5 border border-slate-200/80">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Pago ({PAYMENT_LABELS[showDetail.payment_method] || showDetail.payment_method})</p>
                <StatusBadge status={showDetail.payment_status} />
              </div>

              {(showDetail.items || []).length > 0 && (
                <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-3 space-y-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Detalle de Ítems & Lotes Despachados</p>
                  {showDetail.items.map((it) => (
                    <div key={it.id} className="text-xs border-b last:border-b-0 border-slate-100 pb-1.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-800">{it.ingredient?.name || `SKU #${it.ingredient_id}`}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          Ord: {it.quantity_ordered} · Desp: {it.quantity_dispatched} · Ent: {it.quantity_delivered} {it.ingredient?.unit}
                        </p>
                        {it.lots?.length > 0 && (
                          <p className="text-[10px] text-[#3E5500] font-mono">
                            Lotes: {it.lots.map((l) => `${l.batch?.batch_code || l.batch_id} (${l.quantity_dispatched})`).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="font-mono font-bold text-slate-900">{formatCOP(it.subtotal, true)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-slate-900 text-white rounded-2xl p-3.5 col-span-2 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-mono">Canal de Origen & Recaudo</p>
                  <p className="font-mono text-sm font-bold text-lime-400 mt-0.5">
                    {PAYMENT_STATUS_LABELS[showDetail.payment_status] || showDetail.payment_status || 'Pendiente'} · {PAYMENT_LABELS[showDetail.payment_method] || showDetail.payment_method || 'Por liquidar'}
                  </p>
                </div>
                <span className="text-[10px] text-slate-300 bg-white/10 px-2.5 py-1 rounded-lg font-mono">
                  {SOURCE_CHANNEL_LABELS[showDetail.source_channel] || showDetail.source_channel || 'Panel Web'}
                </span>
              </div>
            </div>

            {canUpdate && showDetail.status !== 'delivered' && showDetail.status !== 'cancelled' && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="text-xs uppercase tracking-wider text-slate-600 font-bold block">
                  Reasignar Ruta de Reparto
                </label>
                <select
                  value={showDetail.route_id || ''}
                  onChange={(e) => handleAssignSingleRoute(showDetail, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-lime-400 outline-none"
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
```

### frontend/src/pages/PendingApproval.jsx

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import AppIcon, { MicroMasterLogo } from '../components/AppIcon';

export default function PendingApproval() {
  return (
    <div className="min-h-dvh bg-cream technical-grid flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-lg text-center animate-fade-in">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xl">
          <div className="inline-flex justify-center mb-3">
            <MicroMasterLogo size={52} />
          </div>

          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
            <AppIcon name="hourglass-split" size={18} className="text-amber-500" />
            <span>Solicitud de Alta Operativa Registrada</span>
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Tus datos fueron recibidos en la <strong className="text-slate-900">Torre de Control de MicroMaster</strong>. Por seguridad de planta y cadena de frío, el Administrador debe validar y activar tu rol antes del primer ingreso.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-900">
              ESTADO: PENDIENTE DE AUTORIZACIÓN RBAC
            </span>
          </div>

          <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-left text-xs text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">¿Qué sucede ahora?</p>
            <p>1. El Administrador verá una alerta inmediata en su panel de Usuarios & Permisos.</p>
            <p>2. Al aprobar tu perfil, podrás iniciar sesión con tu correo y contraseña en Web y App Móvil.</p>
          </div>

          <Link
            to="/login"
            className="mt-5 inline-flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-slate-800 text-lime-400 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider btn-press transition-colors"
          >
            <AppIcon name="arrow-left" size={15} />
            <span>Volver al Inicio de Sesión</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
```

### frontend/src/pages/Reports.jsx

```jsx
import React, { useState, useEffect } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation, Link } from 'react-router-dom';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import DynamicTable from '../components/DynamicTable';
import ErrorBoundary from '../components/ErrorBoundary';
import { hasModuleAccess, can } from '../constants/roles';
import { reports } from '../services/api';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

const VIEW_META = {
  resumen: {
    title: 'Inicio · Resumen Financiero Real',
    desc: 'Panel de control contable: cartera, inventario, COGS y mermas valorizadas',
    badge: 'BALANCE FINANCIERO',
    color: 'lime',
  },
  inventario: {
    title: 'Valoración de Inventario (Cierre Contable)',
    desc: 'Costeo general de insumos en bodega y congelación de saldos fiscales',
    badge: 'CIERRE FISCAL',
    color: 'lime',
  },
  pedidos: {
    title: 'Conciliación Bancaria y de Caja',
    desc: 'Cruce con extractos bancarios (Bancolombia, Davivienda) y comisiones de pasarela',
    badge: 'EXTRACTOS BANCARIOS',
    color: 'lime',
  },
  exportar: {
    title: 'Descarga de Informes (Excel Contable)',
    desc: 'Libro Mayor de Inventarios (Kardex), Ventas/Recaudos y Mermas DIAN filtrados',
    badge: 'REPORTES AUDITADOS',
    color: 'terracotta',
  },
  ventas: {
    title: 'Reportes de Ventas y Recaudos B2B',
    desc: 'Facturación bruta, cobranza efectiva y cartera comercial',
    badge: 'VENTAS B2B',
    color: 'lime',
  },
};

export default function Reports({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const rawView = location.pathname === '/reports' ? 'resumen' : location.pathname.split('/')[2] || 'resumen';
  const view = VIEW_META[rawView] ? rawView : 'resumen';

  const canAccess = hasModuleAccess(role, 'reports_simulations');
  const canDownload = can(role, 'download');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [financialKpis, setFinancialKpis] = useState(null);

  const [valuationData, setValuationData] = useState({ summary: {}, items: [], snapshots: [] });
  const [freezeModalOpen, setFreezeModalOpen] = useState(false);
  const [freezePeriod, setFreezePeriod] = useState(new Date().toISOString().slice(0, 7));
  const [freezeNotes, setFreezeNotes] = useState('Cierre contable mensual y congelación de saldos para balance.');
  const [freezing, setFreezing] = useState(false);

  const [bankData, setBankData] = useState({ summary: {}, orders: [] });
  const [reconcilingId, setReconcilingId] = useState(null);
  const [reconcileEdits, setReconcileEdits] = useState({});

  const [exportFilterMode, setExportFilterMode] = useState('month');
  const [exportPeriod, setExportPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [exportFrom, setExportFrom] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [exportTo, setExportTo] = useState(new Date().toISOString().slice(0, 10));
  const [downloadingType, setDownloadingType] = useState('');

  // Comunicacion de peticiones y Llenado de CRUDs: segun la pestana activa, pide al backend el JSON de indicadores financieros, valoracion de inventario o conciliacion bancaria
  const loadData = async () => {
    if (!canAccess) return;
    setLoading(true);
    setError('');

    try {
      if (view === 'resumen') {
        const res = await reports.getFinancialKpis();
        setFinancialKpis(res.data.kpis);
      } else if (view === 'inventario') {
        const res = await reports.getInventoryValuation();
        setValuationData(res.data);
      } else if (view === 'pedidos') {
        const res = await reports.getBankReconciliation();
        setBankData(res.data);
        const initialEdits = {};
        (res.data.orders || []).forEach((o) => {
          initialEdits[o.id] = {
            bank_name: o.bank_name || 'Bancolombia',
            bank_reference: o.bank_reference || '',
            bank_fee: o.bank_fee || 0,
            is_bank_reconciled: Boolean(o.is_bank_reconciled),
          };
        });
        setReconcileEdits(initialEdits);
      } else if (view === 'ventas') {
        const res = await reports.orders();
        setBankData((prev) => ({ ...prev, legacyOrders: res.data.orders }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al conectar con el servidor contable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [view, canAccess]);

  const handleFreezeInventory = async (e) => {
    e.preventDefault();
    setFreezing(true);
    setError('');
    setSuccessMessage('');

    try {
      const res = await reports.closeInventorySnapshot({
        period: freezePeriod,
        notes: freezeNotes,
      });
      setSuccessMessage(res.data.message || 'Inventario cerrado y congelado.');
      setFreezeModalOpen(false);
      const refreshed = await reports.getInventoryValuation();
      setValuationData(refreshed.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al congelar el inventario contable.');
    } finally {
      setFreezing(false);
    }
  };

  const handleSaveReconciliation = async (orderId, newCheckedState = null) => {
    setError('');
    setSuccessMessage('');

    const currentEdit = reconcileEdits[orderId] || {};
    const targetReconciled = newCheckedState !== null ? Boolean(newCheckedState) : !currentEdit.is_bank_reconciled;

    if (targetReconciled && !String(currentEdit.bank_reference || '').trim()) {
      setError(`Ingresa el número de referencia o comprobante bancario del pedido #PED-${orderId} antes de asentar la conciliación.`);
      return;
    }

    setReconcilingId(orderId);
    const payload = {
      ...currentEdit,
      is_bank_reconciled: targetReconciled,
    };

    try {
      const res = await reports.reconcileOrder(orderId, payload);
      setSuccessMessage(res.data.message || 'Conciliación registrada.');
      setBankData((prev) => {
        const updatedOrders = prev.orders.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              is_bank_reconciled: payload.is_bank_reconciled,
              bank_name: payload.bank_name,
              bank_reference: payload.bank_reference,
              bank_fee: Number(payload.bank_fee),
              net_amount: Math.max(0, o.amount - Number(payload.bank_fee)),
              reconciled_at: payload.is_bank_reconciled ? new Date().toISOString() : null,
              reconciled_by_name: payload.is_bank_reconciled ? (user?.name || 'Contador') : null,
            };
          }
          return o;
        });

        const reconciled = updatedOrders.filter((o) => o.is_bank_reconciled);
        const pending = updatedOrders.filter((o) => !o.is_bank_reconciled);

        return {
          ...prev,
          orders: updatedOrders,
          summary: {
            ...prev.summary,
            reconciled_count: reconciled.length,
            pending_count: pending.length,
            reconciled_amount: reconciled.reduce((acc, o) => acc + o.amount, 0),
            pending_amount: pending.reduce((acc, o) => acc + o.amount, 0),
            total_bank_fees: updatedOrders.reduce((acc, o) => acc + (o.bank_fee || 0), 0),
            total_net_received: reconciled.reduce((acc, o) => acc + o.net_amount, 0),
          },
        };
      });

      setReconcileEdits((prev) => ({
        ...prev,
        [orderId]: {
          ...prev[orderId],
          is_bank_reconciled: payload.is_bank_reconciled,
        },
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar la conciliación bancaria.');
    } finally {
      setReconcilingId(null);
    }
  };

  const handleFilteredDownload = async (reportType, customFilename) => {
    if (!canDownload) return;
    setDownloadingType(reportType);
    setError('');

    try {
      const params = { report_type: reportType };
      if (exportFilterMode === 'month') {
        params.period = exportPeriod;
      } else {
        params.from = exportFrom;
        params.to = exportTo;
      }

      const res = await reports.exportFiltered(params);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = customFilename || `micromaster_${reportType}_${exportFilterMode === 'month' ? exportPeriod : exportFrom + '_' + exportTo}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('No fue posible generar el informe en Excel/CSV. Verifica las fechas.');
    } finally {
      setDownloadingType('');
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center p-8 bg-white rounded-3xl border border-slate-200">
          <div className="text-5xl text-red-500 mb-4"><AppIcon name="shield-lock"  aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-slate-900">Acceso Exclusivo para Contabilidad</h2>
          <p className="text-sm text-slate-500 mt-2">Este módulo requiere credenciales del departamento contable o administración.</p>
        </div>
      </div>
    );
  }

  const meta = VIEW_META[view];

  return (
    <ErrorBoundary onReload={loadData}>
      <div className="space-y-4 md:space-y-6 animate-fade-in pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400">
                Departamento Contable · {user?.name || 'Contabilidad'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">{meta.title}</h1>
            <p className="text-xs sm:text-sm text-slate-500">{meta.desc}</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm"
              title="Refrescar datos contables"
            >
              <AppIcon name="arrow-clockwise" size={15} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refrescar</span>
            </button>
            <TechBadge label={meta.badge} color={meta.color} />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AppIcon name="exclamation-triangle-fill" className="text-red-500 text-base"  aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 text-xs font-bold">Cerrar</button>
          </div>
        )}

        {successMessage && (
          <div className="p-4 bg-lime-50 border border-lime-300 rounded-2xl text-sm text-emerald-800 flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-3">
              <AppIcon name="check-circle-fill" className="text-lime-600 text-base"  aria-hidden="true" />
              <span className="font-medium">{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold">Cerrar</button>
          </div>
        )}

        {view === 'resumen' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              <div className="bg-white/90 rounded-2xl sm:rounded-3xl border border-slate-200 p-3.5 sm:p-4 md:p-5 shadow-sm hover:border-lime-400 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">Cartera Comercial</span>
                    <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm sm:text-lg">
                      <AppIcon name="wallet2"  aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl md:text-2xl font-extrabold text-slate-900 font-mono tracking-tight truncate">
                    {formatCOP(financialKpis?.receivables?.total_amount || 0)}
                  </h3>
                  <p className="text-[10px] sm:text-xs font-semibold text-blue-700 mt-1 truncate">
                    {financialKpis?.receivables?.invoices_count || 0} facturas (30 días)
                  </p>
                </div>
                <p className="text-[9px] sm:text-[11px] text-slate-400 mt-3 sm:mt-4 border-t border-slate-100 pt-1.5 sm:pt-2 truncate">
                  Pendiente de cobro B2B
                </p>
              </div>

              <div className="bg-white/90 rounded-2xl sm:rounded-3xl border border-slate-200 p-3.5 sm:p-4 md:p-5 shadow-sm hover:border-lime-400 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">Inventario</span>
                    <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-lime-50 text-[#3F5600] flex items-center justify-center text-sm sm:text-lg">
                      <AppIcon name="boxes"  aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl md:text-2xl font-extrabold text-slate-900 font-mono tracking-tight truncate">
                    {formatCOP(financialKpis?.inventory_valuation?.total_amount || 0)}
                  </h3>
                  <p className="text-[10px] sm:text-xs font-semibold text-[#3F5600] mt-1 truncate">
                    Materias Primas + PT
                  </p>
                </div>
                <p className="text-[9px] sm:text-[11px] text-slate-400 mt-3 sm:mt-4 border-t border-slate-100 pt-1.5 sm:pt-2 truncate">
                  Activo congelado en bodega
                </p>
              </div>

              <div className="bg-white/90 rounded-2xl sm:rounded-3xl border border-slate-200 p-3.5 sm:p-4 md:p-5 shadow-sm hover:border-lime-400 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">Rentabilidad</span>
                    <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm sm:text-lg">
                      <AppIcon name="graph-up-arrow"  aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 sm:gap-2">
                    <h3 className="text-base sm:text-xl md:text-2xl font-extrabold text-emerald-700 font-mono tracking-tight">
                      {financialKpis?.profitability?.margin_percentage || 0}%
                    </h3>
                    <span className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">Margen</span>
                  </div>
                  <p className="text-[10px] sm:text-xs font-medium text-slate-600 mt-1 truncate">
                    Ventas: <span className="font-semibold text-slate-900">{formatCOP(financialKpis?.profitability?.gross_sales || 0)}</span>
                  </p>
                </div>
                <p className="text-[9px] sm:text-[11px] text-slate-400 mt-3 sm:mt-4 border-t border-slate-100 pt-1.5 sm:pt-2 truncate">
                  COGS: {formatCOP(financialKpis?.profitability?.cogs || 0)}
                </p>
              </div>

              <div className="bg-white/90 rounded-2xl sm:rounded-3xl border border-slate-200 p-3.5 sm:p-4 md:p-5 shadow-sm hover:border-red-400 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">Mermas Mes</span>
                    <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-sm sm:text-lg">
                      <AppIcon name="trash3"  aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl md:text-2xl font-extrabold text-red-600 font-mono tracking-tight truncate">
                    {formatCOP(financialKpis?.wastes_valuation?.total_amount || 0)}
                  </h3>
                  <p className="text-[10px] sm:text-xs font-semibold text-red-700 mt-1 truncate">
                    {financialKpis?.wastes_valuation?.total_quantity || 0} kg/unid baja
                  </p>
                </div>
                <p className="text-[9px] sm:text-[11px] text-slate-400 mt-3 sm:mt-4 border-t border-slate-100 pt-1.5 sm:pt-2 truncate">
                  Deducible de renta (DIAN)
                </p>
              </div>
            </div>

            <div className="bg-white/80 rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">
                Operaciones Contables & Auditoría del Mes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                  to="/reports/inventario"
                  className="group p-5 rounded-2xl bg-slate-50 hover:bg-lime-50/50 border border-slate-200 hover:border-lime-400 transition-all block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-lime-400 text-slate-900 flex items-center justify-center font-bold text-sm">
                      <AppIcon name="snow"  aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-slate-900 group-hover:text-[#3F5600]">Cierre y Congelación</h3>
                  </div>
                  <p className="text-xs text-slate-500">
                    Calcula el Costo Promedio Unitario (CPU) y congela la foto del inventario a fin de mes.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3F5600] mt-3">
                    Ir a Valoración <AppIcon name="arrow-right"  aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to="/reports/pedidos"
                  className="group p-5 rounded-2xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-400 transition-all block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold text-sm">
                      <AppIcon name="bank"  aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-slate-900 group-hover:text-blue-700">Conciliación Bancaria</h3>
                  </div>
                  <p className="text-xs text-slate-500">
                    Cruza transferencias de Bancolombia/Davivienda con pedidos completados y registra comisiones.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 mt-3">
                    Ir a Conciliación <AppIcon name="arrow-right"  aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to="/reports/exportar"
                  className="group p-5 rounded-2xl bg-slate-50 hover:bg-orange-50/50 border border-slate-200 hover:border-orange-400 transition-all block"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold text-sm">
                      <AppIcon name="file-earmark-excel"  aria-hidden="true" />
                    </span>
                    <h3 className="font-bold text-slate-900 group-hover:text-orange-700">Descarga Filtrada (Excel)</h3>
                  </div>
                  <p className="text-xs text-slate-500">
                    Descarga Libro Mayor (Kardex), Ventas y Mermas por mes contable con formato UTF-8 para Excel.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 mt-3">
                    Ir a Informes <AppIcon name="arrow-right"  aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {view === 'inventario' && (
          <div className="space-y-6">
            <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Activo Bodega</span>
                <div className="flex items-baseline gap-3 mt-1">
                  <h2 className="text-3xl font-extrabold text-slate-900 font-mono">
                    {formatCOP(valuationData.summary?.total_valuation || 0)}
                  </h2>
                  <span className="text-xs text-slate-500 font-medium">
                    ({valuationData.items?.length || 0} insumos costeados)
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Valuación basada en Costo Promedio Unitario (CPU) según últimas recepciones de compras.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFreezeModalOpen(true)}
                className="w-full md:w-auto px-6 py-3.5 bg-lime-400 hover:bg-lime-500 text-slate-900 rounded-2xl font-extrabold text-sm shadow-lg shadow-lime-400/25 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <AppIcon name="snow" className="text-lg"  aria-hidden="true" />
                <span>Cerrar Mes y Congelar Inventario</span>
              </button>
            </div>

            <div className="bg-white/90 rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Cuadrícula Financiera de Costeo de Insumos
                </h3>
                <span className="text-xs text-slate-400">Valores expresados en COP</span>
              </div>

              <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="w-full text-left border-collapse min-w-[560px] sm:min-w-full">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3.5">Insumo</th>
                      <th className="px-6 py-3.5 text-right">Stock Físico Actual</th>
                      <th className="px-6 py-3.5 text-right">Costo Promedio Unitario (CPU)</th>
                      <th className="px-6 py-3.5 text-right">Costo Total (Valorización)</th>
                      <th className="px-6 py-3.5 text-right">% Participación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {(valuationData.items || []).map((item) => (
                      <tr key={item.id} className="hover:bg-lime-50/30 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="block text-[11px] text-slate-400">Unidad: {item.unit}</span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-medium text-slate-800">
                          {Number(item.stock).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {item.unit}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-slate-700">
                          {formatCOP(item.unit_cost)}
                        </td>
                        <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                          {formatCOP(item.total_cost)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs font-mono font-semibold text-slate-700">{item.share_percentage}%</span>
                            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-lime-500 rounded-full"
                                style={{ width: `${Math.min(100, item.share_percentage * 2)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {(!valuationData.items || valuationData.items.length === 0) && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-slate-400 text-sm">
                          No hay insumos registrados en inventario.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-200">
                      <td className="px-6 py-4 uppercase text-xs tracking-wider">Total General de Bodega:</td>
                      <td className="px-6 py-4 text-right font-mono">
                        {Number(valuationData.summary?.total_stock || 0).toLocaleString('es-CO', { minimumFractionDigits: 2 })} unid/kg
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-slate-400">—</td>
                      <td className="px-6 py-4 text-right font-mono text-base text-emerald-800">
                        {formatCOP(valuationData.summary?.total_valuation || 0)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs">100.0%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="bg-white/80 rounded-3xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <AppIcon name="lock-fill" className="text-slate-500"  aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  Historial de Cierres Contables Congelados (Inmutables)
                </h3>
              </div>

              {(valuationData.snapshots || []).length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Aún no se han ejecutado cierres contables mensuales congelados. Pulsa [ Cerrar Mes y Congelar Inventario ] para asentar el primer cierre.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {valuationData.snapshots.map((snap) => (
                    <div key={snap.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono font-bold text-slate-900 text-sm">Periodo {snap.period}</span>
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                            Congelado
                          </span>
                        </div>
                        <p className="text-lg font-extrabold text-slate-900 font-mono">{formatCOP(snap.total_valuation)}</p>
                        <p className="text-xs text-slate-500 mt-1">Stock total: {Number(snap.total_stock).toLocaleString()} unidades</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-400">
                        <span>Cerrado por: <strong className="text-slate-600">{snap.closed_by}</strong></span>
                        <span className="block mt-0.5">{snap.created_at}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {freezeModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-10 h-10 rounded-2xl bg-lime-400 text-slate-900 flex items-center justify-center text-xl font-bold">
                      <AppIcon name="snow"  aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900">Cierre Contable Mensual</h3>
                      <p className="text-xs text-slate-500">Congelación inmutable para balance fiscal</p>
                    </div>
                  </div>

                  <form onSubmit={handleFreezeInventory} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Periodo Contable (Mes / Año)</label>
                      <input
                        type="month"
                        value={freezePeriod}
                        onChange={(e) => setFreezePeriod(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lime-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Notas Contables / Dictamen</label>
                      <textarea
                        value={freezeNotes}
                        onChange={(e) => setFreezeNotes(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-lime-400"
                        placeholder="Ej: Cierre de mes verificado contra conteo físico y compras de proveedores."
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      <AppIcon name="info-circle-fill" className="mr-1"  aria-hidden="true" />
                      Esta acción tomará una fotografía inamovible de los saldos valorizados de bodega ({formatCOP(valuationData.summary?.total_valuation || 0)}) para la DIAN y auditorías.
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setFreezeModalOpen(false)}
                        className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={freezing}
                        className="px-5 py-2.5 bg-lime-400 hover:bg-lime-500 text-slate-900 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center gap-2"
                      >
                        {freezing ? <><AppIcon name="arrow-clockwise" className="animate-spin"  /> Congelando...</> : 'Confirmar Cierre y Congelar'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'pedidos' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              <div className="bg-white/90 rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase text-slate-400 tracking-wider">A Conciliar</span>
                <p className="text-base sm:text-xl font-extrabold text-slate-900 font-mono mt-0.5 sm:mt-1 truncate">
                  {formatCOP(bankData.summary?.total_amount || 0)}
                </p>
                <span className="text-[10px] sm:text-[11px] text-slate-500 truncate block">{bankData.summary?.total_orders || 0} pedidos</span>
              </div>

              <div className="bg-emerald-50/80 rounded-2xl border border-emerald-200 p-3 sm:p-4 shadow-sm">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase text-emerald-700 tracking-wider">Confirmado</span>
                <p className="text-base sm:text-xl font-extrabold text-emerald-800 font-mono mt-0.5 sm:mt-1 truncate">
                  {formatCOP(bankData.summary?.reconciled_amount || 0)}
                </p>
                <span className="text-[10px] sm:text-[11px] text-emerald-700 font-medium truncate block">{bankData.summary?.reconciled_count || 0} cruzados</span>
              </div>

              <div className="bg-amber-50/80 rounded-2xl border border-amber-200 p-3 sm:p-4 shadow-sm">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase text-amber-700 tracking-wider">Pendiente</span>
                <p className="text-base sm:text-xl font-extrabold text-amber-800 font-mono mt-0.5 sm:mt-1 truncate">
                  {formatCOP(bankData.summary?.pending_amount || 0)}
                </p>
                <span className="text-[10px] sm:text-[11px] text-amber-700 font-medium truncate block">{bankData.summary?.pending_count || 0} por verificar</span>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-sm">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase text-slate-500 tracking-wider">Comisiones</span>
                <p className="text-base sm:text-xl font-extrabold text-slate-700 font-mono mt-0.5 sm:mt-1 truncate">
                  {formatCOP(bankData.summary?.total_bank_fees || 0)}
                </p>
                <span className="text-[10px] sm:text-[11px] text-slate-500 truncate block">Deducidos</span>
              </div>
            </div>

            <div className="bg-white/90 rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                    Cruce de Transferencias vs Extractos Bancarios
                  </h3>
                  <p className="text-xs text-slate-400">
                    Marca [ Confirmado en Banco ] al cotejar con Bancolombia o Davivienda. El dinero conciliado queda inmovilizado.
                  </p>
                </div>
                <span className="text-xs font-mono bg-blue-50 text-blue-700 px-3 py-1 rounded-xl border border-blue-200">
                  {bankData.summary?.reconciled_count || 0} / {bankData.orders?.length || 0} Conciliados
                </span>
              </div>

              <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="w-full text-left border-collapse sm:min-w-full">
                  <thead>
                    <tr className="bg-slate-50/90 border-b border-slate-200 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-2.5 sm:px-3 py-2.5">Pedido / Cliente</th>
                      <th className="px-2.5 sm:px-3 py-2.5 text-right">Monto Bruto</th>
                      <th className="px-2.5 sm:px-3 py-2.5">Entidad Bancaria</th>
                      <th className="px-2.5 sm:px-3 py-2.5">Ref. Transferencia</th>
                      <th className="px-2.5 sm:px-3 py-2.5 text-right">Descuento</th>
                      <th className="px-2.5 sm:px-3 py-2.5 text-right">Neto</th>
                      <th className="px-2.5 sm:px-3 py-2.5 text-center">Confirmado</th>
                      <th className="px-2.5 sm:px-3 py-2.5 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {(bankData.orders || []).map((o) => {
                      const edit = reconcileEdits[o.id] || {
                        bank_name: o.bank_name || 'Bancolombia',
                        bank_reference: o.bank_reference || '',
                        bank_fee: o.bank_fee || 0,
                        is_bank_reconciled: Boolean(o.is_bank_reconciled),
                      };

                      const isReconciled = edit.is_bank_reconciled;
                      const calculatedNet = Math.max(0, o.amount - Number(edit.bank_fee || 0));

                      return (
                        <tr
                          key={o.id}
                          className={`transition-colors ${
                            isReconciled ? 'bg-emerald-50/30' : 'hover:bg-slate-50/50'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-500">#{o.id}</span>
                              <span className="font-semibold text-slate-900">{o.client_name}</span>
                            </div>
                            <span className="block text-[11px] text-slate-400 mt-0.5">
                              {o.created_at} · <span className="uppercase">{o.payment_method}</span>
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900">
                            {formatCOP(o.amount)}
                          </td>

                          <td className="px-4 py-3.5">
                            <select
                              value={edit.bank_name}
                              disabled={isReconciled && !user?.is_admin}
                              onChange={(e) =>
                                setReconcileEdits((prev) => ({
                                  ...prev,
                                  [o.id]: { ...prev[o.id], bank_name: e.target.value },
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-lime-400 disabled:bg-slate-100 disabled:text-slate-600"
                            >
                              <option value="Bancolombia">Bancolombia</option>
                              <option value="Davivienda">Davivienda</option>
                              <option value="Nequi">Nequi</option>
                              <option value="Daviplata">Daviplata</option>
                              <option value="BBVA">BBVA</option>
                              <option value="Caja Efectivo">Caja Efectivo</option>
                            </select>
                          </td>

                          <td className="px-4 py-3.5">
                            <input
                              type="text"
                              placeholder="Ej: TR-89234"
                              value={edit.bank_reference}
                              disabled={isReconciled && !user?.is_admin}
                              onChange={(e) =>
                                setReconcileEdits((prev) => ({
                                  ...prev,
                                  [o.id]: { ...prev[o.id], bank_reference: e.target.value },
                                }))
                              }
                              className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-lime-400 disabled:bg-slate-100 disabled:text-slate-600"
                            />
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <span className="text-xs text-slate-400">$</span>
                              <input
                                type="number"
                                min="0"
                                step="100"
                                value={edit.bank_fee}
                                disabled={isReconciled && !user?.is_admin}
                                onChange={(e) =>
                                  setReconcileEdits((prev) => ({
                                    ...prev,
                                    [o.id]: { ...prev[o.id], bank_fee: e.target.value },
                                  }))
                                }
                                className="w-24 px-2 py-1.5 text-right rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-lime-400 disabled:bg-slate-100 disabled:text-slate-600"
                              />
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-800">
                            {formatCOP(calculatedNet)}
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={isReconciled}
                                onChange={(e) => handleSaveReconciliation(o.id, e.target.checked)}
                                disabled={reconcilingId === o.id}
                                className="w-5 h-5 rounded-md border-slate-300 text-emerald-600 focus:ring-lime-400 accent-emerald-600 transition-all cursor-pointer"
                              />
                              <span className={`text-xs font-bold ${isReconciled ? 'text-emerald-700' : 'text-slate-500'}`}>
                                {isReconciled ? 'Confirmado' : 'Pendiente'}
                              </span>
                            </label>
                            {isReconciled && o.reconciled_by_name && (
                              <span className="block text-[10px] text-slate-400">
                                Por {o.reconciled_by_name}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleSaveReconciliation(o.id, !isReconciled)}
                              disabled={reconcilingId === o.id}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                isReconciled
                                  ? 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700 border border-slate-200'
                                  : 'bg-lime-400 hover:bg-lime-500 text-slate-900 shadow-sm'
                              }`}
                              title={isReconciled ? 'Revertir conciliación bancaria' : 'Confirmar y asentar conciliación'}
                            >
                              {reconcilingId === o.id ? (
                                <AppIcon name="arrow-clockwise" className="animate-spin" />
                              ) : isReconciled ? (
                                'Revertir'
                              ) : (
                                'Asentar'
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {(!bankData.orders || bankData.orders.length === 0) && (
                      <tr>
                        <td colSpan={8} className="px-6 py-10 text-center text-slate-400 text-sm">
                          No hay pedidos para conciliar en este momento.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === 'exportar' && (
          <div className="max-w-4xl space-y-6">
            <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <AppIcon name="funnel-fill" className="text-slate-500"  aria-hidden="true" />
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  Filtro Contable Obligatorio (Auditoría & Balances)
                </h2>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                Para no saturar la base de datos ni generar inconsistencias contables, selecciona el mes o rango específico antes de exportar.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="radio"
                    name="filterMode"
                    value="month"
                    checked={exportFilterMode === 'month'}
                    onChange={() => setExportFilterMode('month')}
                    className="accent-lime-500"
                  />
                  Por Mes Contable
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="radio"
                    name="filterMode"
                    value="range"
                    checked={exportFilterMode === 'range'}
                    onChange={() => setExportFilterMode('range')}
                    className="accent-lime-500"
                  />
                  Por Rango de Fechas (Desde - Hasta)
                </label>
              </div>

              {exportFilterMode === 'month' ? (
                <div className="max-w-xs">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Mes Contable:
                  </label>
                  <input
                    type="month"
                    value={exportPeriod}
                    onChange={(e) => setExportPeriod(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lime-400"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Desde:
                    </label>
                    <input
                      type="date"
                      value={exportFrom}
                      onChange={(e) => setExportFrom(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lime-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Hasta:
                    </label>
                    <input
                      type="date"
                      value={exportTo}
                      onChange={(e) => setExportTo(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lime-400"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
              <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-lime-400 transition-all">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-lime-100 text-[#3F5600] flex items-center justify-center text-2xl mb-4 font-bold">
                    <AppIcon name="journal-bookmark"  aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">Libro Mayor de Inventarios (Kardex)</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Entradas, salidas, mermas y saldos costeados en COP para control de existencias y balances.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('kardex', `micromaster_kardex_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'kardex' || !canDownload}
                    className="w-full py-3 px-4 bg-lime-400 hover:bg-lime-500 disabled:opacity-50 text-slate-900 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    {downloadingType === 'kardex' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin"  /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" className="text-sm"  /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-blue-400 transition-all">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-2xl mb-4 font-bold">
                    <AppIcon name="receipt"  aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">Ventas y Recaudos Bancarios</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Qué se facturó, qué se cobró en efectivo, transferencias y comisiones de pasarela bancaria.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('sales_collections', `micromaster_ventas_recaudos_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'sales_collections' || !canDownload}
                    className="w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    {downloadingType === 'sales_collections' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin"  /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" className="text-sm"  /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-red-400 transition-all">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center text-2xl mb-4 font-bold">
                    <AppIcon name="cash-stack"  aria-hidden="true" />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">Mermas y Gastos (DIAN)</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Lista de desperdicios y bajas en planta valorizadas en COP para deducción fiscal de impuestos.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleFilteredDownload('wastes', `micromaster_mermas_fiscal_${exportPeriod}.csv`)}
                    disabled={downloadingType === 'wastes' || !canDownload}
                    className="w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    {downloadingType === 'wastes' ? (
                      <><AppIcon name="arrow-clockwise" className="animate-spin"  /> Descargando...</>
                    ) : (
                      <><AppIcon name="file-earmark-spreadsheet-fill" className="text-sm"  /> Descargar Excel / CSV</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'ventas' && (
          <div className="bg-white/90 rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
              Historial de Facturación y Pedidos
            </h3>
            <DynamicTable
              columns={[
                { key: 'id', label: 'ID' },
                { key: 'client_name', label: 'Cliente' },
                { key: 'amount', label: 'Monto' },
                { key: 'payment_status', label: 'Pago' },
                { key: 'status', label: 'Estado' },
                { key: 'created_at', label: 'Fecha' },
              ]}
              data={bankData.legacyOrders || []}
              renderRow={(row) => (
                <>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{row.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.client_name}</td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">{formatCOP(row.amount)}</td>
                  <td className="px-4 py-3 text-xs"><StatusBadge status={row.payment_status} /></td>
                  <td className="px-4 py-3 text-xs"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{String(row.created_at).slice(0, 10)}</td>
                </>
              )}
            />
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
```

### frontend/src/pages/Settings.jsx

```jsx
import React from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { hasModuleAccess } from '../constants/roles';
import UsersManager from '../components/UsersManager';
import CompanyProfile from '../components/CompanyProfile';

export default function Settings({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canAccess = hasModuleAccess(role, 'administration');
  const location = useLocation();

  // Control de registro y roles + Control de vistas: verifica que sea Administrador y muestra el gestor de usuarios o los datos de la empresa
  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-cream">
        <div className="text-center">
          <div className="text-6xl mb-4"><AppIcon name="lock-fill"  aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-2">No tienes permisos para acceder a Configuración</p>
          <p className="text-xs text-slate-400 mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  const isConfig = location.pathname === '/settings/config';
  return isConfig ? <CompanyProfile /> : <UsersManager currentUser={user} />;
}
```

### frontend/src/pages/Traceability.jsx

```jsx
import React, { useState, useEffect, useCallback } from 'react';
import AppIcon from '../components/AppIcon';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { traceability, stock } from '../services/api';
import { formatHumanDate } from '../utils/dateFormatter';
import { hasAbility } from '../constants/roles';

const ALLOWED_RECALL_ROLES = ['ADMINISTRADOR'];
const ALLOWED_VIEW_ROLES = ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO', 'SUPERVISOR_PRODUCCION', 'CONTADOR'];

export default function Traceability({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canView = ALLOWED_VIEW_ROLES.includes(role);
  const canRecall = ALLOWED_RECALL_ROLES.includes(role) && hasAbility(user, 'quality.recall');

  const [queryCode, setQueryCode] = useState('');
  const [recentBatches, setRecentBatches] = useState([]);
  const [traceData, setTraceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showRecallModal, setShowRecallModal] = useState(false);
  const [recallReason, setRecallReason] = useState('');
  const [recalling, setRecalling] = useState(false);
  const [recallResult, setRecallResult] = useState(null);

  useEffect(() => {
    if (!canView) return;
    stock
      .getBatches()
      .then((res) => setRecentBatches((res.data.batches || []).slice(0, 12)))
      .catch(() => {});
  }, [canView]);

  const performTrace = useCallback(async (codeToSearch) => {
    const clean = String(codeToSearch || '').trim();
    if (!clean) return;
    setQueryCode(clean);
    setLoading(true);
    setError('');
    setRecallResult(null);
    try {
      const res = await traceability.getByBatch(clean);
      setTraceData(res.data);
    } catch (e) {
      setTraceData(null);
      setError(e.response?.data?.message || `No se encontró trazabilidad para «${clean}».`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    performTrace(queryCode);
  };

  const handleExecuteRecall = async () => {
    if (!traceData?.batch?.id) return;
    setRecalling(true);
    setError('');
    try {
      const res = await traceability.recall(traceData.batch.id, { reason: recallReason.trim() });
      setRecallResult(res.data);
      setShowRecallModal(false);
      setRecallReason('');
      // Refrescar el árbol manteniendo el resultado de recall visible
      const refreshed = await traceability.getByBatch(traceData.batch.batch_code);
      setTraceData(refreshed.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Error al ejecutar el retiro sanitario.');
    } finally {
      setRecalling(false);
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AppIcon name="lock-fill" size={40} className="text-slate-400 mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Acceso Denegado</h2>
          <p className="text-sm text-slate-500 mt-1">Tu rol no tiene acceso al módulo de Trazabilidad & Recall.</p>
        </div>
      </div>
    );
  }

  const batch = traceData?.batch;
  const backward = traceData?.backward;
  const internal = traceData?.internal;
  const forward = traceData?.forward;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trazabilidad INVIMA & Retiro Sanitario (Recall)</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Genealogía completa bidireccional: Origen MP/Proveedor → Transformación OP/PT → Clientes B2B despachados.
          </p>
        </div>
        <TechBadge label="TRAZABILIDAD 360° & RECALL" color="lime" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <form onSubmit={handleSubmitSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <AppIcon name="qr-code-scan" size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={queryCode}
              onChange={(e) => setQueryCode(e.target.value)}
              placeholder="Escanea código QR (QR-...) o digita código de lote (BCH-..., PT-...)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-lime-400 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryCode.trim()}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Rastreando...' : 'Rastrear Lote'}
          </button>
        </form>

        {recentBatches.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Lotes recientes:
            </span>
            {recentBatches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => performTrace(b.batch_code)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-lime-50 border border-slate-200 text-[11px] font-mono font-semibold text-slate-700 transition-colors"
              >
                {b.batch_code}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AppIcon name="exclamation-octagon-fill" size={16} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {recallResult && (
        <div className="rounded-2xl bg-red-600 text-white p-5 shadow-lg space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <AppIcon name="shield-exclamation" size={20} />
                <span>Retiro Sanitario (Recall) Ejecutado</span>
              </h2>
              <p className="text-xs text-red-100 mt-1">{recallResult.message}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-white/10 rounded-xl p-3 space-y-1">
              <p className="font-bold uppercase text-[10px] text-red-100">
                Lotes Bloqueados en Cuarentena ({recallResult.quarantined_batches?.length || 0})
              </p>
              {(recallResult.quarantined_batches || []).map((qb) => (
                <p key={qb.id} className="font-mono">
                  • {qb.batch_code} — {qb.ingredient_name} ({qb.quantity_blocked} {qb.unit})
                </p>
              ))}
            </div>

            <div className="bg-white/10 rounded-xl p-3 space-y-1">
              <p className="font-bold uppercase text-[10px] text-red-100">
                Clientes B2B a Contactar ({recallResult.affected_clients?.length || 0})
              </p>
              {(recallResult.affected_clients || []).length === 0 ? (
                <p className="text-red-100 italic">No hay despachos externos registrados para estos lotes.</p>
              ) : (
                recallResult.affected_clients.map((cl, i) => (
                  <p key={i}>
                    • <strong>{cl.business_name}</strong> ({cl.phone_whatsapp || cl.email || 'Sin contacto'}) —{' '}
                    {cl.total_quantity_received} despachado
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {batch && (
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-black text-lg text-lime-400">{batch.batch_code}</span>
                {batch.qr_code_hash && (
                  <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[11px] text-slate-300">
                    {batch.qr_code_hash}
                  </span>
                )}
                {batch.is_quarantined ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-extrabold">
                    EN CUARENTENA
                  </span>
                ) : (
                  <StatusBadge status={batch.status} />
                )}
              </div>
              <p className="text-sm font-bold text-white">
                {batch.ingredient_name} ({batch.sku || 'Sin SKU'}) — Stock actual:{' '}
                <span className="font-mono text-lime-400">
                  {batch.quantity} {batch.unit}
                </span>{' '}
                · Zona {batch.storage_zone || 'N/A'} · Vence {formatHumanDate(batch.expiration_date)}
              </p>
              {batch.quarantine_reason && (
                <p className="text-xs text-red-300 font-semibold">Motivo bloqueo: {batch.quarantine_reason}</p>
              )}
            </div>

            {canRecall && (
              <button
                type="button"
                onClick={() => setShowRecallModal(true)}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer btn-press"
              >
                <AppIcon name="shield-exclamation" size={16} />
                <span>Ejecutar Retiro Sanitario (Recall)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Origen */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 font-mono font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">Origen (Hacia Atrás)</h2>
                  <p className="text-[11px] text-slate-500">Proveedor, OC, factura y lotes MP</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Proveedor / Procedencia</p>
                  <p className="font-bold text-slate-900">{backward?.supplier_name || '—'}</p>
                  {backward?.supplier?.tax_id && (
                    <p className="font-mono text-[11px] text-slate-600">NIT: {backward.supplier.tax_id}</p>
                  )}
                  {backward?.supplier?.sanitary_registry && (
                    <p className="text-[11px] text-slate-600">Reg. Sanitario: {backward.supplier.sanitary_registry}</p>
                  )}
                  {backward?.supplier_batch_code && (
                    <p className="font-mono text-[11px] text-slate-700">Lote Proveedor: {backward.supplier_batch_code}</p>
                  )}
                </div>

                {(backward?.purchase_order_code || backward?.purchase_order) && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Orden de Compra & Factura</p>
                    <p className="font-mono font-bold text-slate-900">
                      OC: {backward.purchase_order?.code || backward.purchase_order_code}
                    </p>
                    {backward.purchase_order?.invoice_number && (
                      <p className="font-mono text-[11px] text-slate-700">
                        Factura: {backward.purchase_order.invoice_number}
                      </p>
                    )}
                  </div>
                )}

                {backward?.origin_production_order && (
                  <div className="p-3 rounded-xl bg-lime-50/70 border border-lime-200 space-y-2">
                    <p className="text-[10px] font-bold uppercase text-[#3E5500]">
                      Lote Producido en OP {backward.origin_production_order.order_code}
                    </p>
                    <p className="font-bold text-slate-900">{backward.origin_production_order.recipe_name}</p>
                    <p className="text-[11px] text-slate-600">
                      Supervisor: {backward.origin_production_order.supervisor_name || 'Planta'}
                    </p>
                    <div className="space-y-1 pt-1">
                      <p className="text-[10px] font-bold uppercase text-slate-500">
                        Lotes MP Consumidos ({backward.raw_materials_consumed?.length || 0})
                      </p>
                      {(backward.raw_materials_consumed || []).map((rm) => (
                        <button
                          key={`${rm.raw_batch_id}-${rm.ingredient_id}`}
                          type="button"
                          onClick={() => rm.batch_code && performTrace(rm.batch_code)}
                          className="w-full text-left p-2 rounded-lg bg-white border border-slate-200 hover:border-lime-400 transition-colors"
                        >
                          <div className="flex justify-between font-mono font-bold text-slate-900">
                            <span>{rm.batch_code}</span>
                            <span>{rm.quantity_used} {rm.unit}</span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            {rm.ingredient_name} · {rm.supplier_name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Transformación */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 font-mono font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">Transformación (Interna)</h2>
                  <p className="text-[11px] text-slate-500">OPs asociadas, lotes PT y stock en bodega</p>
                </div>
              </div>

              {(internal?.production_orders || []).length === 0 && (internal?.derived_batches || []).length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                  Este lote no ha generado órdenes de producción ni sub-lotes PT derivados.
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {internal.production_orders.map((po) => (
                    <div key={po.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900">{po.order_code}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-[10px] font-bold text-slate-700 uppercase">
                          {po.status}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-800">{po.recipe_name}</p>
                      <p className="text-[11px] text-slate-600 font-mono">
                        Consumo de MP: {po.quantity_used} {batch.unit} · Obtenido PT: {po.actual_quantity} {po.target_unit}
                      </p>
                      {po.output_batch && (
                        <button
                          type="button"
                          onClick={() => performTrace(po.output_batch.batch_code)}
                          className="w-full text-left p-2 rounded-lg bg-white border border-slate-200 hover:border-lime-400 mt-1"
                        >
                          <div className="flex items-center justify-between font-mono font-bold">
                            <span className="text-slate-900">PT: {po.output_batch.batch_code}</span>
                            <span className={po.output_batch.is_quarantined ? 'text-red-600' : 'text-[#3E5500]'}>
                              Stock: {po.output_batch.quantity} {po.output_batch.unit}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500">
                            Zona: {po.output_batch.storage_zone}{' '}
                            {po.output_batch.is_quarantined ? '· BLOQUEADO CUARENTENA' : ''}
                          </p>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Destino */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-lime-400 font-mono font-bold text-xs flex items-center justify-center">
                  3
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">Destino (Hacia Adelante)</h2>
                  <p className="text-[11px] text-slate-500">Pedidos y Clientes B2B afectados</p>
                </div>
              </div>

              {(forward?.affected_clients || []).length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                  Aún no existen despachos comerciales hacia clientes desde este lote ni sus derivados PT.
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {forward.affected_clients.map((cl, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{cl.business_name}</p>
                          <p className="text-[11px] text-slate-600">
                            Zona {cl.delivery_zone || 'Centro'} · NIT: {cl.tax_id || 'N/A'}
                          </p>
                        </div>
                        <span className="font-mono font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded border border-amber-200">
                          {cl.total_quantity_received} desp.
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-700">
                        WhatsApp: {cl.phone_whatsapp || '—'} · {cl.email || '—'}
                      </p>
                      <div className="space-y-1 pt-1">
                        {cl.orders.map((ord) => (
                          <div key={ord.order_id} className="bg-white rounded-lg p-1.5 border border-slate-200 text-[11px]">
                            <span className="font-mono font-bold">{ord.order_code}</span> ({ord.status}) —{' '}
                            {ord.quantity_dispatched} despachado
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={showRecallModal}
        onClose={() => setShowRecallModal(false)}
        title={`Ejecutar Retiro Sanitario (Recall): ${batch?.batch_code || ''}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowRecallModal(false)}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={recalling || recallReason.trim().length < 5}
              onClick={handleExecuteRecall}
              className="px-4 py-2 rounded-xl text-sm font-extrabold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
            >
              {recalling ? 'Bloqueando Cadena...' : 'Confirmar Recall Sanitario'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            Esta acción bloqueará inmediatamente en <strong>cuarentena</strong> el lote{' '}
            <strong className="font-mono">{batch?.batch_code}</strong> y en cascada todos los lotes de Producto
            Terminado derivados con stock en bodega, emitirá una alerta de emergencia en Centro de Mando y listará
            todos los clientes B2B a notificar.
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-600 block mb-1">
              Motivo Técnico / Sanitario (mínimo 5 caracteres) *
            </label>
            <textarea
              rows={3}
              value={recallReason}
              onChange={(e) => setRecallReason(e.target.value)}
              placeholder="Ej: Desviación microbiológica detectada en análisis de laboratorio / ruptura de cadena de frío..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-red-400 outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
```

### frontend/src/components/AppIcon.jsx

```jsx
import React from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpCircle,
  Banknote,
  BarChart3,
  Bell,
  BookMarked,
  Boxes,
  Building2,
  Calculator,
  Calendar,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  CheckSquare,
  ChefHat,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CloudDownload,
  Coins,
  Cpu,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Filter,
  Flame,
  FolderKanban,
  Gauge,
  History,
  Hourglass,
  Inbox,
  Info,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  List,
  ListChecks,
  Landmark,
  Lock,
  LogIn,
  MapPin,
  Maximize2,
  Moon,
  Navigation,
  Package,
  PackageCheck,
  PackageOpen,
  Phone,
  Pin,
  Plus,
  PlusCircle,
  Power,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  RotateCcw,
  Save,
  ScanBarcode,
  ScanLine,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShieldLock,
  ShieldOff,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Sun,
  Table2,
  ThermometerSnowflake,
  Trash2,
  TrendingUp,
  Truck,
  User,
  UserCheck,
  UserPlus,
  Users,
  Utensils,
  Volume2,
  Wallet,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  IconCubeSend,
  IconPackages,
  IconSnowflake,
  IconTemperatureMinus,
  IconTruckDelivery,
  IconBuildingFactory2,
  IconScaleOutline,
  IconReceiptTax,
  IconQrcode,
  IconCertificate,
} from '@tabler/icons-react';

const ICON_MAP = {
  speedometer2: Gauge,
  'grid-1x2-fill': LayoutDashboard,
  activity: Activity,
  list: List,
  'list-task': ListChecks,
  table: Table2,
  inbox: Inbox,

  'box-seam': IconPackages,
  'box-seam-fill': Package,
  boxes: Boxes,
  'box-arrow-in-down': ArrowDownToLine,
  'box-arrow-in-right': LogIn,
  snow: IconSnowflake,
  snow2: Snowflake,
  'thermometer-half': ThermometerSnowflake,
  'qr-code': IconQrcode,
  'qr-code-scan': ScanLine,
  'upc-scan': ScanBarcode,
  'layers-half': Layers,
  scale: IconScaleOutline,

  'egg-fried': ChefHat,
  fire: Flame,
  gear: Settings,
  printer: Printer,
  'printer-fill': Printer,
  'check2-square': CheckSquare,
  'check2-circle': CheckCircle2,
  'check-circle-fill': CheckCircle2,
  'check2-all': CheckCheck,
  check2: Check,
  'check-lg': Check,
  calculator: Calculator,
  'calculator-fill': Calculator,
  trash3: Trash2,
  'clipboard-data': ClipboardList,
  'clipboard2-check': ClipboardCheck,

  truck: IconTruckDelivery,
  'truck-flatbed': Truck,
  'geo-alt': MapPin,
  'geo-alt-fill': MapPin,
  'signpost-2': Navigation,
  'pin-angle': Pin,

  'cash-coin': Coins,
  'cash-stack': Banknote,
  wallet2: Wallet,
  bank: Landmark,
  bank2: Landmark,
  'graph-up-arrow': TrendingUp,
  'bar-chart-line': BarChart3,
  'file-earmark-excel': FileSpreadsheet,
  'file-earmark-spreadsheet-fill': FileSpreadsheet,
  'file-earmark-text': FileText,
  'journal-text': FileText,
  'journal-bookmark': BookMarked,
  receipt: IconReceiptTax,
  download: Download,
  'cloud-arrow-down': CloudDownload,

  people: Users,
  person: User,
  'person-plus': UserPlus,
  'person-exclamation': ShieldAlert,
  'person-fill-exclamation': ShieldAlert,
  'shield-check': ShieldCheck,
  'shield-exclamation': ShieldAlert,
  'shield-lock': ShieldLock,
  'shield-lock-fill': ShieldLock,
  'shield-slash-fill': ShieldOff,
  'lock-fill': Lock,
  key: KeyRound,
  sliders: SlidersHorizontal,
  building: IconBuildingFactory2,
  buildings: Building2,
  'hdd-network': Cpu,

  'exclamation-octagon': AlertOctagon,
  'exclamation-octagon-fill': AlertOctagon,
  'exclamation-triangle': AlertTriangle,
  'exclamation-triangle-fill': AlertTriangle,
  'info-circle-fill': Info,
  'hourglass-split': Hourglass,
  'slash-circle': XCircle,
  'x-circle-fill': XCircle,
  'x-lg': X,
  'lightning-charge-fill': Zap,

  search: Search,
  'funnel-fill': Filter,
  'plus-lg': Plus,
  'plus-circle': PlusCircle,
  pencil: Edit3,
  'pencil-square': Edit3,
  floppy: Save,
  'floppy-fill': Save,
  save2: Save,
  'arrow-clockwise': RefreshCw,
  'arrow-repeat': RefreshCw,
  'arrow-counterclockwise': RotateCcw,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-left-right': ArrowLeftRight,
  'arrow-up-circle-fill': ArrowUpCircle,
  'arrows-fullscreen': Maximize2,
  'caret-right-fill': ChevronRight,
  'chevron-right': ChevronRight,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  clock: Clock,
  'clock-history': History,
  calendar3: Calendar,
  camera: Camera,
  phone: Phone,
  envelope: FileText,
  bell: Bell,
  'volume-up': Volume2,
  sun: Sun,
  'moon-stars': Moon,
  power: Power,
};

export default function AppIcon({
  name,
  size = 16,
  strokeWidth = 1.85,
  className = '',
  ...rest
}) {
  const cleanName = String(name || '')
    .replace(/^bi\s+bi-/, '')
    .replace(/^bi-/, '')
    .trim();

  const IconComponent = ICON_MAP[cleanName] || Package;

  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
      {...rest}
    />
  );
}

export function MicroMasterLogo({ size = 40, className = '' }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-xl bg-slate-950 border border-lime-400/40 flex items-center justify-center shrink-0 shadow-xs relative overflow-hidden ${className}`}
    >
      <svg
        width={Math.round(size * 0.64)}
        height={Math.round(size * 0.64)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 2.25L20.25 7V17L12 21.75L3.75 17V7L12 2.25Z"
          stroke="#CCFF00"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 21.75V12M12 12L20.25 7M12 12L3.75 7"
          stroke="#CCFF00"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.85"
        />
        <path
          d="M7.8 4.65L16.1 9.4"
          stroke="#38BDF8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.1" fill="#CCFF00" />
      </svg>
    </div>
  );
}
```

### frontend/src/components/CompanyProfile.jsx

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import AppIcon from './AppIcon';
import { admin } from '../services/api';
import TechBadge from './TechBadge';

const EMPTY = {
  company_name: '',
  tax_id: '',
  warehouse_address: '',
  phone: '',
  email: '',
};

const FIELDS = [
  {
    key: 'company_name',
    label: 'Nombre Comercial',
    type: 'text',
    placeholder: 'MICROMASTER B2B',
    required: true,
    hint: 'Razón social con la que opera la plataforma',
  },
  {
    key: 'tax_id',
    label: 'NIT / ID Tributario',
    type: 'text',
    placeholder: '901.456.789-1',
    hint: 'Identificación tributaria de la empresa',
  },
  {
    key: 'phone',
    label: 'Teléfono',
    type: 'text',
    placeholder: '+57 604 123 4567',
  },
  {
    key: 'email',
    label: 'Correo de Contacto',
    type: 'email',
    placeholder: 'contacto@micromaster.com',
  },
];

export default function CompanyProfile() {
  const [form, setForm] = useState(EMPTY);
  const [system, setSystem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await admin.getCompany();
      const c = res.data.company || {};
      setForm({
        company_name: c.company_name || '',
        tax_id: c.tax_id || '',
        warehouse_address: c.warehouse_address || '',
        phone: c.phone || '',
        email: c.email || '',
      });
      setSystem(res.data.system || null);
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo cargar el perfil de la empresa');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await admin.updateCompany(form);
      setToast(res.data.message);
      setTimeout(() => setToast(null), 3200);
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors ? Object.values(data.errors).flat().join(' ') : data?.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Configuración del Sistema</h1>
          <p className="text-sm text-slate-500">Perfil B2B de la empresa y parámetros de operación</p>
        </div>
        <TechBadge label="MICROMASTER B2B" color="lime" />
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-slate-900 text-lime-400 text-xs font-bold shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 bg-white/80 rounded-3xl border border-slate-200 p-5 md:p-6">
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500 mb-5">
            <AppIcon name="building"  aria-hidden="true" /> Perfil B2B de la Empresa
          </h2>

          {loading ? (
            <p className="text-xs text-slate-400 py-8 text-center">Cargando perfil…</p>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELDS.map((f) => (
                  <div key={f.key}>
                    <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">
                      {f.label} {f.required && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type={f.type}
                      value={form[f.key]}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    />
                    {f.hint && <p className="text-[10px] text-slate-400 mt-1">{f.hint}</p>}
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">
                  Dirección de Bodega Central <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.warehouse_address}
                  onChange={(e) => setForm({ ...form, warehouse_address: e.target.value })}
                  placeholder="Cra. 45 # 12-40, Bodega Central, Medellín"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Dirección física de la planta procesadora y bodega central (despacho por zonas).
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 rounded-xl bg-slate-900 text-lime-400 text-sm font-bold hover:bg-slate-800 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {saving ? 'Guardando…' : <><AppIcon name="floppy-fill"  aria-hidden="true" /> Guardar Cambios</>}
                </button>
                <button
                  type="button"
                  onClick={load}
                  className="px-5 py-3 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
                >
                  Descartar Cambios
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-3xl p-5">
            <h3 className="text-xs uppercase tracking-[0.2em] text-lime-400 mb-4">Ficha de la Empresa</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/50">Nombre</span>
                <span className="text-sm font-bold text-right truncate">{form.company_name || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/50">NIT</span>
                <span className="text-sm font-mono text-right truncate">{form.tax_id || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/50">Teléfono</span>
                <span className="text-sm text-right truncate">{form.phone || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/50">Correo</span>
                <span className="text-sm text-right truncate">{form.email || '—'}</span>
              </div>
              <div>
                <span className="text-[11px] text-white/50">Bodega Central</span>
                <p className="text-sm mt-1 leading-snug">{form.warehouse_address || '—'}</p>
              </div>
            </div>
          </div>

          {system && (
            <div className="bg-white/80 rounded-3xl border border-slate-200 p-5">
              <h3 className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-3">Parámetros del Sistema</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-cream">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">Versión Plataforma</span>
                  <span className="text-xs font-bold font-mono text-slate-900">{system.version || '2.5.0'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-cream">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">Entorno</span>
                  <span className="text-xs font-bold text-slate-900 uppercase">{system.environment || 'production'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-cream">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">Zona Horaria</span>
                  <span className="text-xs font-bold text-slate-900">{system.timezone || 'America/Bogota'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-cream">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">Moneda</span>
                  <span className="text-xs font-bold font-mono text-slate-900">{system.currency || 'COP'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
```

### frontend/src/components/DriverAvatar.jsx

```jsx
import React, { useState } from 'react';

const SIZES = {
  sm: 'w-8 h-8 text-[11px]',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
};

const SIGNAL = {
  live: { dot: 'bg-[#CCFF00]', ring: 'ring-lime-400', label: 'En vivo' },
  weak: { dot: 'bg-terracotta-400', ring: 'ring-terracotta-400', label: 'Señal débil' },
  stale: { dot: 'bg-slate-400', ring: 'ring-slate-300', label: 'Sin señal' },
};

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
}

function signalFromAge(age) {
  if (age == null) return 'stale';
  if (age <= 30) return 'live';
  return age <= 120 ? 'weak' : 'stale';
}

export default function DriverAvatar({ driver, size = 'md', signal, showSignal = true }) {
  const [broken, setBroken] = useState(false);

  if (!driver) return null;

  const sig = signal || driver.tracking?.signal || signalFromAge(driver.last_location?.age_seconds);
  const s = SIGNAL[sig] || SIGNAL.stale;
  const photo = driver.photo_url;
  const age = driver.tracking?.source === 'simulated'
    ? 0
    : (driver.tracking?.age_seconds ?? driver.last_location?.age_seconds);
  const trackLabel = driver.tracking?.source === 'simulated' ? ' · GPS simulado' : '';

  return (
    <div className="relative inline-flex shrink-0">
      <div className={`${SIZES[size]} rounded-full overflow-hidden bg-slate-900 text-lime-400 flex items-center justify-center font-extrabold ring-1 ring-slate-900/20`}>
        {photo && !broken ? (
          <img
            src={photo}
            alt={driver.name}
            onError={() => setBroken(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initials(driver.name)}</span>
        )}
      </div>
      {showSignal && (
        <span
          title={`${s.label}${age != null ? ` · hace ${Math.round(age)}s` : ''}${trackLabel}`}
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ${s.dot} ring-2 ring-white`}
        />
      )}
    </div>
  );
}
```

### frontend/src/components/DynamicTable.jsx

```jsx
import React from 'react';
import AppIcon from './AppIcon';

export default function DynamicTable({
  columns = [],
  data = [],
  renderRow,
  rowClassName,
  className = '',
  emptyMessage = 'No se encontraron registros para mostrar.',
  emptyIcon = 'inbox',
  loading = false,
}) {
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className={`bg-white rounded-2xl md:rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs ${className}`}>
      <div className="overflow-x-auto overscroll-x-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
        <table className="w-full text-left border-collapse sm:min-w-full">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500">
              {columns.map((col) => (
                <th
                  key={col.key || col.label}
                  className={`px-3 md:px-4 py-2.5 md:py-3 text-[10px] md:text-[11px] uppercase tracking-[0.14em] font-bold whitespace-nowrap ${col.className || ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs md:text-sm">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-lime-400 border-t-slate-900 rounded-full animate-spin" />
                    <span className="text-xs font-medium">Cargando registros...</span>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <AppIcon name={emptyIcon} className={`-${emptyIcon} text-3xl text-slate-300`}  aria-hidden="true" />
                    <p className="text-xs font-semibold text-slate-600">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className={`hover:bg-slate-50/70 transition-colors ${rowClassName ? rowClassName(row, idx) : ''}`}
                >
                  {renderRow(row, idx)}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### frontend/src/components/ErrorBoundary.jsx

```jsx
import React from 'react';
import AppIcon from './AppIcon';

export function ModuleError({
  onReload,
  title = 'Error de conexión con el servidor',
  detail = 'No fue posible cargar este módulo. El muelle no puede quedar bloqueado: recarga e inténtalo de nuevo.',
}) {
  return (
    <div className="flex items-center justify-center min-h-[52vh] px-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-8 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl">
          <AppIcon name="hdd-network"  aria-hidden="true" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 mt-2">{detail}</p>
        <button
          type="button"
          onClick={onReload}
          className="mt-6 inline-flex items-center gap-2 bg-lime-400 hover:bg-lime-500 text-slate-900 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
        >
          <AppIcon name="arrow-clockwise"  aria-hidden="true" />
          Recargar Módulo
        </button>
      </div>
    </div>
  );
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
  }

  handleReload = () => {
    this.setState({ hasError: false });
    if (typeof this.props.onReload === 'function') {
      this.props.onReload();
    }
  };

  render() {
    if (this.state.hasError) {
      return <ModuleError onReload={this.handleReload} />;
    }

    return this.props.children;
  }
}
```

### frontend/src/components/FreshCard.jsx

```jsx
import React from 'react';
import AppIcon from './AppIcon';

export default function FreshCard({ title, value, subtitle, actionLabel, icon, color = 'lime', className = '', onClick }) {
  const colorMap = {
    lime: {
      surface: 'bg-white border-slate-200/90 hover:border-slate-300',
      accentBar: 'bg-[#4D6A00]',
      valueText: 'text-slate-900',
      iconColor: 'text-[#4D6A00]',
      badgeBg: 'bg-lime-400/20 border-lime-500/30 text-[#3E5500]',
    },
    terracotta: {
      surface: 'bg-white border-rose-200/90 hover:border-rose-300',
      accentBar: 'bg-rose-600',
      valueText: 'text-rose-700',
      iconColor: 'text-rose-600',
      badgeBg: 'bg-rose-50 border-rose-200 text-rose-700',
    },
    slate: {
      surface: 'bg-slate-900 border-slate-800 hover:border-slate-700',
      accentBar: 'bg-lime-400',
      valueText: 'text-white',
      iconColor: 'text-lime-400',
      badgeBg: 'bg-white/10 border-white/15 text-lime-400',
    },
    cream: {
      surface: 'bg-white border-slate-200/90 hover:border-slate-300',
      accentBar: 'bg-slate-400',
      valueText: 'text-slate-900',
      iconColor: 'text-slate-600',
      badgeBg: 'bg-slate-100 border-slate-200 text-slate-700',
    },
  };

  const c = colorMap[color] || colorMap.lime;
  const isClickable = Boolean(onClick);
  const isSlate = color === 'slate';

  return (
    <div
      onClick={onClick}
      onKeyDown={isClickable ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick(e) : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={`${c.surface} border rounded-2xl p-3.5 md:p-4 card-hover flex flex-col justify-between shadow-2xs select-none relative overflow-hidden transition-all ${
        isClickable ? 'cursor-pointer hover:shadow-md active:scale-[0.99] ring-offset-1 focus:outline-none focus:ring-2 focus:ring-rose-500/40' : ''
      } ${className}`}
    >
      <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${c.accentBar}`} />

      <div className="pl-2">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <p
            className={`text-[10px] md:text-[11px] uppercase tracking-[0.12em] font-bold truncate ${
              isSlate ? 'text-white/60' : 'text-slate-500'
            }`}
            title={title}
          >
            {title}
          </p>
          {icon && (
            <span className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${c.badgeBg}`}>
              <AppIcon name={icon} size={13} strokeWidth={2} />
            </span>
          )}
        </div>

        <p
          className={`text-lg sm:text-xl font-extrabold break-words leading-tight tracking-tight font-mono tabular-data ${c.valueText}`}
          title={String(value)}
        >
          {value}
        </p>

        <div className="flex items-center justify-between gap-2 mt-1">
          {subtitle && (
            <p
              className={`text-[11px] font-medium truncate ${
                isSlate ? 'text-white/50' : 'text-slate-500'
              }`}
              title={subtitle}
            >
              {subtitle}
            </p>
          )}
          {actionLabel && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white shadow-xs shrink-0">
              {actionLabel}
              <AppIcon name="arrow-right" size={10} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
```

### frontend/src/components/IncidentsPanel.jsx

```jsx
import React, { useState } from 'react';
import AppIcon from './AppIcon';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import DriverAvatar from './DriverAvatar';

const SEVERITY = {
  critical: { stripe: 'bg-red-500', chip: 'bg-red-500/15 text-red-600', icon: 'exclamation-octagon-fill' },
  warning: { stripe: 'bg-terracotta-500', chip: 'bg-terracotta-400/20 text-[#A44B1F]', icon: 'exclamation-triangle-fill' },
  attention: { stripe: 'bg-amber-400', chip: 'bg-amber-400/20 text-amber-700', icon: 'geo-alt-fill' },
  info: { stripe: 'bg-sky-500', chip: 'bg-sky-500/15 text-sky-700', icon: 'info-circle-fill' },
};

const TYPES = [
  { value: 'CLIENT_NOT_FOUND', label: 'Cliente ausente' },
  { value: 'VEHICLE_BREAKDOWN', label: 'Vehículo varado' },
  { value: 'WRONG_ADDRESS', label: 'Dirección incorrecta' },
  { value: 'SOS_ALERT', label: 'Alerta S.O.S. Emergencia' },
  { value: 'DAMAGED_GOODS', label: 'Mercancía averiada' },
  { value: 'CLIENT_REJECTED', label: 'Rechazo del cliente' },
  { value: 'OTHER', label: 'Otra novedad' },
];

function ago(iso) {
  if (!iso) return '';
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `hace ${s}s`;
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return `hace ${Math.round(s / 86400)} d`;
}

export default function IncidentsPanel({
  incidents = [],
  summary,
  canManage = false,
  drivers = [],
  routes = [],
  reportableOrders = [],
  onReport,
  onUpdate,
  reporting,
}) {
  const [showReport, setShowReport] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [type, setType] = useState('CLIENT_NOT_FOUND');
  const [description, setDescription] = useState('');
  const [open, setOpen] = useState({});
  const [error, setError] = useState('');

  const [reassignIncident, setReassignIncident] = useState(null);
  const [targetRouteId, setTargetRouteId] = useState('');
  const [reassigning, setReassigning] = useState(false);

  const handleConfirmReassign = async () => {
    if (!reassignIncident || !targetRouteId) return;
    setReassigning(true);
    try {
      const targetRoute = routes.find((r) => String(r.id) === String(targetRouteId));
      await onUpdate(reassignIncident.id, {
        status: 'RESOLVED',
        route_id: Number(targetRouteId),
        driver_id: targetRoute?.driver?.id || undefined,
        resolution: `Pedidos reasignados a ${targetRoute?.route_code || `Ruta #${targetRouteId}`} por avería física (inventario en tránsito ajustado automáticamente).`,
      });
      setReassignIncident(null);
      setTargetRouteId('');
    } catch (err) {
      console.error(err);
    } finally {
      setReassigning(false);
    }
  };

  const submitReport = async () => {
    setError('');
    try {
      await onReport({ order_id: Number(orderId), type, description: description || undefined });
      setShowReport(false);
      setOrderId('');
      setDescription('');
    } catch (e) {
      const data = e?.response?.data;
      setError(data?.message || Object.values(data?.errors || {}).flat().join(' · ') || 'No se pudo reportar');
    }
  };

  return (
    <div className="bg-white/80 rounded-3xl border border-slate-200 p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Novedades de campo</h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {summary ? `${summary.open} abiertas · ${summary.resolved} resueltas` : `${incidents.length} registros`}
          </p>
        </div>
        <button
          onClick={() => setShowReport(true)}
          className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-terracotta-400 hover:bg-terracotta-500 text-white transition-all"
        >
          + Reportar
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-1 -mr-1" style={{ maxHeight: 560 }}>
        {incidents.length === 0 && (
          <div className="p-6 text-center rounded-2xl border border-dashed border-slate-200">
            <div className="text-3xl mb-2"><AppIcon name="check-circle-fill"  aria-hidden="true" /></div>
            <p className="text-xs font-bold text-slate-600">Sin novedades</p>
            <p className="text-[11px] text-slate-400 mt-1">Ruta despejada en todo el día de operación.</p>
          </div>
        )}

        {incidents.map((inc) => {
          const sev = SEVERITY[inc.severity] || SEVERITY.info;
          const isOpen = inc.status === 'OPEN';
          const expanded = open[inc.id];

          return (
            <div
              key={inc.id}
              className={`rounded-2xl border overflow-hidden transition-all ${
                isOpen ? 'border-red-500/30 bg-white' : 'border-slate-200 bg-white/60 opacity-80'
              }`}
            >
              <div className="flex">
                <span className={`w-1.5 shrink-0 ${sev.stripe}`} />
                <div className="p-3 flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${sev.chip}`}>
                        <AppIcon name={sev.icon} size={12} /> {inc.type_label}
                      </span>
                      <p className="text-xs font-semibold text-slate-800 mt-1.5 truncate">
                        {inc.route?.route_code} · Pedido #{inc.order_id}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{inc.order?.client_name}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge status={inc.status === 'OPEN' ? 'Open' : 'Resolved'} />
                      <span className="text-[10px] text-slate-400">{ago(inc.reported_at)}</span>
                    </div>
                  </div>

                  {inc.description && (
                    <p className="text-[11px] text-slate-500 mt-2 line-clamp-2">{inc.description}</p>
                  )}

                  {inc.driver && (
                    <div className="flex items-center gap-2 mt-2">
                      <DriverAvatar driver={inc.driver} size="sm" showSignal={false} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-700 truncate">{inc.driver.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{inc.driver.vehicle}</p>
                      </div>
                    </div>
                  )}

                  {inc.status === 'RESOLVED' && inc.resolution && (
                    <p className="text-[10px] text-green-700 bg-green-500/10 rounded-lg px-2 py-1 mt-2">
                      <AppIcon name="check-lg"  aria-hidden="true" /> {inc.resolution}
                    </p>
                  )}

                  {inc.type === 'VEHICLE_BREAKDOWN' && isOpen && canManage && (
                    <button
                      onClick={() => { setReassignIncident(inc); setTargetRouteId(''); }}
                      className="mt-2.5 w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                      <AppIcon name="truck-flatbed" className="text-sm"  aria-hidden="true" />
                      Reasignar Pedidos de Ruta
                    </button>
                  )}

                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      onClick={() => setOpen((p) => ({ ...p, [inc.id]: !p[inc.id] }))}
                      className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-700"
                    >
                      {expanded ? '− Menos' : '+ Acciones'}
                    </button>
                  </div>

                  {expanded && canManage && (
                    <div className="mt-2 p-2 rounded-xl bg-cream border border-slate-200 space-y-2">
                      {isOpen ? (
                        <button
                          onClick={() => onUpdate(inc.id, { status: 'RESOLVED', resolution: 'Resuelta desde el panel de Logística' })}
                          className="w-full py-2 rounded-lg bg-[#0F2133] text-lime-400 text-[11px] font-bold hover:bg-slate-800"
                        >
                          <AppIcon name="check-lg"  aria-hidden="true" /> Marcar como resuelta
                        </button>
                      ) : (
                        <button
                          onClick={() => onUpdate(inc.id, { status: 'OPEN' })}
                          className="w-full py-2 rounded-lg border border-slate-300 text-slate-600 text-[11px] font-bold hover:bg-white"
                        >
                          <AppIcon name="arrow-counterclockwise"  aria-hidden="true" /> Reabrir novedad
                        </button>
                      )}

                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-400">Reasignar conductor</label>
                        <select
                          value=""
                          onChange={(e) => e.target.value && onUpdate(inc.id, { driver_id: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-white"
                        >
                          <option value="">Seleccionar…</option>
                          {drivers.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-400">Cambiar de ruta</label>
                        <select
                          value=""
                          onChange={(e) => e.target.value && onUpdate(inc.id, { route_id: Number(e.target.value) })}
                          className="w-full mt-1 px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-white"
                        >
                          <option value="">Seleccionar…</option>
                          {routes.map((r) => (
                            <option key={r.id} value={r.id}>{r.route_code} — {r.destination}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={showReport}
        onClose={() => { setShowReport(false); setError(''); }}
        title="Reportar novedad de campo"
        footer={
          <>
            <button onClick={() => setShowReport(false)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50">
              Cancelar
            </button>
            <button
              onClick={submitReport}
              disabled={!orderId || reporting}
              className="px-4 py-2 rounded-xl text-sm bg-terracotta-400 text-white font-bold hover:bg-terracotta-500 disabled:opacity-40"
            >
              {reporting ? 'Enviando…' : 'Reportar'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Pedido afectado</label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            >
              <option value="">Seleccione un pedido con ruta…</option>
              {reportableOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id} — {o.client_name} ({o.destination})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Tipo de novedad</label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setType(t.value)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    type === t.value
                      ? 'bg-slate-900 text-lime-400 border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Detalle lo ocurrido en el punto de entrega…"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none resize-none"
            />
          </div>

          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600">{error}</div>}
        </div>
      </Modal>

      <Modal
        isOpen={!!reassignIncident}
        onClose={() => { setReassignIncident(null); setTargetRouteId(''); }}
        title="Reasignar Pedidos de Ruta (Vehículo Varado)"
        footer={
          <>
            <button
              onClick={() => { setReassignIncident(null); setTargetRouteId(''); }}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50 transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirmReassign}
              disabled={!targetRouteId || reassigning}
              className="px-4 py-2 rounded-xl text-sm bg-lime-400 hover:bg-lime-500 text-slate-900 font-bold disabled:opacity-40 transition-all flex items-center gap-2 shadow-sm"
            >
              <AppIcon name="arrow-left-right"  aria-hidden="true" />
              {reassigning ? 'Reasignando...' : 'Trasladar Pedidos y Ajustar Tránsito'}
            </button>
          </>
        }
      >
        {reassignIncident && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
              <p className="font-bold text-amber-900 flex items-center gap-1.5">
                <AppIcon name="exclamation-triangle-fill" className="text-amber-600"  aria-hidden="true" />
                Vehículo varado en ruta de distribución
              </p>
              <p className="text-amber-800">
                Selecciona un camión activo disponible para trasladar los pedidos pendientes. Esto ajustará la ruta y el inventario en tránsito automáticamente.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Ruta afectada:</span>
                <span className="font-mono font-bold text-slate-800">
                  {reassignIncident.route?.route_code || `Ruta #${reassignIncident.route_id || '-'}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Conductor / Camión:</span>
                <span className="text-slate-800 font-medium">
                  {reassignIncident.driver?.name || 'Conductor asignado'}
                </span>
              </div>
              {reassignIncident.order && (
                <div className="flex justify-between border-t border-slate-200 pt-1 mt-1">
                  <span className="text-slate-500">Factura / Pedido:</span>
                  <span className="font-bold text-slate-900">
                    Pedido #{reassignIncident.order.id} (${reassignIncident.order.amount})
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-slate-600 font-bold mb-1.5 block">
                Seleccionar Camión / Ruta de Destino Activa
              </label>
              <select
                value={targetRouteId}
                onChange={(e) => setTargetRouteId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-lime-400 outline-none"
              >
                <option value="">Seleccione camión de apoyo...</option>
                {routes
                  .filter((r) => r.id !== reassignIncident.route_id)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.route_code} — {r.destination} ({r.driver?.name || 'Sin conductor'})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
```

### frontend/src/components/InventoryMasterDetailGrid.jsx

```jsx
import React, { useState, useMemo } from 'react';
import AppIcon from './AppIcon';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

export default function InventoryMasterDetailGrid({
  items = [],
  loading = false,
  onPrintLabel,
  onQuarantineToggle,
  canWrite = false,
  defaultExpandAll = false,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedIds, setExpandedIds] = useState(() => {
    if (defaultExpandAll && items.length > 0) {
      return new Set(items.map((i) => i.id));
    }
    return new Set();
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (expandedIds.size === filteredItems.length && filteredItems.length > 0) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = item.name?.toLowerCase().includes(q);
        const matchUnit = item.unit?.toLowerCase().includes(q);
        const matchStatus = item.global_status_label?.toLowerCase().includes(q);
        const matchBatch = item.batches?.some(
          (b) =>
            b.batch_code?.toLowerCase().includes(q) ||
            b.storage_zone?.toLowerCase().includes(q) ||
            b.alert_label?.toLowerCase().includes(q)
        );
        if (!matchName && !matchUnit && !matchStatus && !matchBatch) {
          return false;
        }
      }

      if (statusFilter === 'alerts') {
        const hasAlert = item.global_status === 'critical' || item.global_status === 'warning' || item.global_status === 'rupture' || item.global_status === 'low';
        if (!hasAlert) return false;
      } else if (statusFilter === 'optimal') {
        if (item.global_status !== 'ok') return false;
      }

      return true;
    });
  }, [items, search, statusFilter]);

  const totalAvailableValue = useMemo(() => {
    return filteredItems.reduce((acc, it) => acc + (Number(it.value_available ?? it.total_value) || 0), 0);
  }, [filteredItems]);

  const totalQuarantinedValue = useMemo(() => {
    return filteredItems.reduce((acc, it) => acc + (Number(it.value_quarantined) || 0), 0);
  }, [filteredItems]);

  const allExpanded = filteredItems.length > 0 && expandedIds.size === filteredItems.length;

  return (
    <div className="bg-white/90 rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <AppIcon name="table" className="text-slate-700"  aria-hidden="true" />
              Inventario Físico & Lotes FEFO (Maestro-Detalle)
            </h2>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              Acordeón FEFO
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Información macro por insumo con desglose expansible de lotes físicos ordenados por vencimiento
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('alerts')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                statusFilter === 'alerts'
                  ? 'bg-amber-100 text-amber-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Con Alertas
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('optimal')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                statusFilter === 'optimal'
                  ? 'bg-emerald-100 text-emerald-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Óptimos
            </button>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5"
            title={allExpanded ? 'Colapsar todos los insumos' : 'Expandir todos los insumos'}
          >
            <AppIcon name={allExpanded ? 'arrows-collapse' : 'arrows-expand'} className={`-${allExpanded ? 'arrows-collapse' : 'arrows-expand'} text-slate-500`}  aria-hidden="true" />
            <span>{allExpanded ? 'Colapsar Todo' : 'Expandir Todo'}</span>
          </button>

          <div className="relative">
            <AppIcon name="search" className="absolute left-3 top-2.5 text-xs text-slate-400"  aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar insumo, lote o zona..."
              className="pl-8 pr-3 py-1.5 rounded-xl text-xs border border-slate-200 bg-white w-48 sm:w-60 focus:ring-2 focus:ring-slate-900 outline-none transition-all placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50/80">
              <th className="py-3 px-4">Insumo</th>
              <th className="py-3 px-3">Unidad</th>
              <th className="py-3 px-3">Costo Unitario</th>
              <th className="py-3 px-3">Stock Total</th>
              <th className="py-3 px-3">Valor Total</th>
              <th className="py-3 px-3">Estado Global</th>
              <th className="py-3 px-4 text-right">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="inline-flex items-center gap-2 text-xs font-medium">
                    <span className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                    Cargando inventario maestro y lotes FEFO...
                  </div>
                </td>
              </tr>
            )}

            {!loading && filteredItems.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400 text-xs">
                  <AppIcon name="inbox" className="text-2xl block mb-2 text-slate-300"  aria-hidden="true" />
                  No se encontraron insumos que coincidan con los filtros aplicados.
                </td>
              </tr>
            )}

            {!loading &&
              filteredItems.map((item) => {
                const isExpanded = expandedIds.has(item.id);
                const batchesCount = item.batches ? item.batches.length : 0;

                return (
                  <React.Fragment key={item.id}>
                    <tr
                      onClick={() => toggleExpand(item.id)}
                      className={`cursor-pointer transition-colors select-none ${
                        isExpanded
                          ? 'bg-slate-100/90 font-medium'
                          : 'hover:bg-slate-50/80 bg-white'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{item.name}</span>
                          <span className="text-[10px] font-mono font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                            {batchesCount} {batchesCount === 1 ? 'lote' : 'lotes'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs uppercase font-semibold text-slate-500 font-mono">
                        {item.unit}
                      </td>

                      <td className="py-3.5 px-3 font-mono text-sm text-slate-700">
                        {formatUnitCOP(item.cost_per_unit, item.unit)}
                      </td>

                      <td className="py-3.5 px-3 font-mono font-bold text-sm text-slate-900">
                        {Number(item.stock_total).toLocaleString('es-CO')}{' '}
                        <span className="text-xs font-normal text-slate-500">{item.unit}</span>
                      </td>

                      <td className="py-3.5 px-3 font-mono font-bold text-sm text-slate-900">
                        <span className="bg-lime-400/20 text-[#2D3F00] px-2.5 py-1 rounded-lg border border-lime-300/80 inline-block shadow-xs">
                          {formatCOP(item.total_value)}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        {item.global_status_badge === 'red' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                            {item.global_status_label}
                          </span>
                        ) : item.global_status_badge === 'amber' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            {item.global_status_label}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100/80 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {item.global_status_label}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(item.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            isExpanded
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                          }`}
                          title={isExpanded ? 'Ocultar desglose de lotes' : 'Ver desglose de lotes físicos FEFO'}
                        >
                          <AppIcon name="info-circle-fill" size={12} />
                          <span>Más Info</span>
                          <AppIcon
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={12}
                            className="transition-transform"
                          />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-200/50 border-y border-slate-300">
                        <td colSpan={7} className="p-3 sm:p-5">
                          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-inner">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-100">
                              <div className="flex items-center gap-2">
                                <AppIcon name="layers-half" className="text-slate-700 text-sm"  aria-hidden="true" />
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                  Lotes Físicos de {item.name}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  ({batchesCount} {batchesCount === 1 ? 'lote registrado' : 'lotes registrados'})
                                </span>
                              </div>
                              <span className="text-[11px] font-mono text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-md border border-slate-200">
                                Orden FEFO estricto: Primero en vencer arriba
                              </span>
                            </div>

                            {batchesCount > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      <th className="py-2 px-3">ID Lote</th>
                                      <th className="py-2 px-3">Zona de Bodega</th>
                                      <th className="py-2 px-3">Stock del Lote</th>
                                      <th className="py-2 px-3">Valor</th>
                                      <th className="py-2 px-3">Fecha de Vencimiento</th>
                                      <th className="py-2 px-3">Estado del Lote</th>
                                      <th className="py-2 px-3 text-right">Acción</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {item.batches.map((batch) => (
                                      <tr key={batch.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                                          {batch.batch_code}
                                        </td>

                                        <td className="py-2.5 px-3">
                                          <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                            {batch.storage_zone}
                                          </span>
                                        </td>

                                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                                          {Number(batch.quantity).toLocaleString('es-CO')}{' '}
                                          <span className="font-normal text-slate-500">{batch.unit}</span>
                                        </td>

                                        <td className="py-2.5 px-3 font-mono text-slate-800 font-semibold">
                                          {formatCOP(batch.value)}
                                        </td>

                                        <td className="py-2.5 px-3 font-mono text-slate-700">
                                          {batch.expiration_date_human}
                                        </td>

                                        <td className="py-2.5 px-3">
                                          {batch.has_alert ? (
                                            batch.alert_color === 'red' ? (
                                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200 shadow-xs whitespace-nowrap">
                                                <AppIcon name="shield-slash-fill" className="text-[9px]"  aria-hidden="true" />
                                                {batch.alert_label}
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shadow-xs whitespace-nowrap">
                                                <AppIcon name="hourglass-split" className="text-[9px]"  aria-hidden="true" />
                                                {batch.alert_label}
                                              </span>
                                            )
                                          ) : (
                                            <span className="text-[11px] text-slate-400 font-medium">
                                              Óptimo
                                            </span>
                                          )}
                                        </td>

                                        <td className="py-2.5 px-3 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            {onPrintLabel && (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  onPrintLabel(batch);
                                                }}
                                                className="p-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                                                title="Imprimir etiqueta QR"
                                              >
                                                <AppIcon name="qr-code" className="text-xs"  aria-hidden="true" />
                                              </button>
                                            )}
                                            {canWrite && onQuarantineToggle && (
                                              batch.days_to_expire < 0 ? (
                                                <span
                                                  title="Lote vencido bloqueado por sistema sanitario"
                                                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200 flex items-center gap-0.5"
                                                >
                                                  <AppIcon name="lock-fill" className="text-[9px]"  />
                                                  Bloqueado
                                                </span>
                                              ) : (
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    onQuarantineToggle(batch);
                                                  }}
                                                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                                                    batch.is_quarantined
                                                      ? 'bg-lime-400 text-slate-900 hover:bg-lime-500'
                                                      : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                                  }`}
                                                  title={batch.is_quarantined ? 'Liberar lote de cuarentena' : 'Poner lote en cuarentena por merma'}
                                                >
                                                  {batch.is_quarantined ? 'Liberar' : 'Aislar'}
                                                </button>
                                              )
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                <AppIcon name="inbox" className="text-slate-300 text-lg block mb-1"  aria-hidden="true" />
                                Sin lotes físicos activos registrados para este insumo.
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 pt-2 border-t border-slate-100">
        <div>
          Mostrando <strong>{filteredItems.length}</strong> de <strong>{items.length}</strong> insumos en inventario
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-slate-700">
            Capital Activo Apto:{' '}
            <strong className="font-mono text-slate-900">{formatCOP(totalAvailableValue, true)}</strong>
          </span>
          {totalQuarantinedValue > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
              Capital Bloqueado / Cuarentena:{' '}
              <span className="font-mono">{formatCOP(totalQuarantinedValue, true)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
```

### frontend/src/components/LoadingSpinner.jsx

```jsx
import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-8 h-8 border-3 border-lime-400/30 border-t-lime-400 rounded-full animate-spin"></div>
    </div>
  );
}
```

### frontend/src/components/Modal.jsx

```jsx
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import AppIcon from './AppIcon';

export default function Modal({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/65 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-white rounded-2xl md:rounded-3xl shadow-2xl ${maxWidth} w-full my-6 max-h-[85vh] flex flex-col overflow-hidden border border-slate-200/80 animate-slide-up`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 shrink-0 bg-white">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate pr-3">{title}</h3>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-90 flex items-center justify-center text-slate-500 hover:text-slate-800 btn-press transition-colors"
            title="Cerrar modal (Esc)"
            aria-label="Cerrar modal"
          >
            <AppIcon name="x-lg" size={15} strokeWidth={2} />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 overscroll-contain">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-100 flex items-center justify-end gap-2.5 sm:gap-3 shrink-0 bg-slate-50/70">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
```

### frontend/src/components/PendingUsersPanel.jsx

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import AppIcon from './AppIcon';
import { admin } from '../services/api';
import Modal from './Modal';
import { REGISTRABLE_ROLES } from '../constants/roles';

const ROLE_BADGE = {
  ADMINISTRADOR: 'bg-slate-900 text-lime-400 border-slate-900',
  SUPERVISOR_LOGISTICO: 'bg-lime-400/20 text-[#4F6B00] border-lime-400/40',
  SUPERVISOR_PRODUCCION: 'bg-terracotta-400/15 text-[#C4622F] border-terracotta-400/40',
  CONTADOR: 'bg-blue-500/10 text-blue-700 border-blue-500/30',
  OPERARIO_BODEGA: 'bg-amber-400/15 text-amber-800 border-amber-400/30',
  TRANSPORTISTA: 'bg-slate-100 text-slate-700 border-slate-300',
};

const FIELD =
  'w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-lime-400 outline-none';
const LABEL = 'text-xs uppercase tracking-wider text-slate-500 mb-1 block';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PendingUsersPanel({ onChanged }) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [target, setTarget] = useState(null);
  const [role, setRole] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await admin.getPendingUsers();
      setRows(res.data.users || []);
      setTotal(res.data.pending ?? (res.data.users || []).length);
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudieron cargar las solicitudes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  const openApprove = (u) => {
    setTarget({ user: u, mode: 'approve' });
    setRole(u.requested_role || u.role);
    setReason('');
    setError('');
  };

  const openReject = (u) => {
    setTarget({ user: u, mode: 'reject' });
    setRole('');
    setReason('');
    setError('');
  };

  const confirm = async () => {
    if (!target) return;
    setSaving(true);
    setError('');
    try {
      const res =
        target.mode === 'approve'
          ? await admin.approveUser(target.user.id, { role })
          : await admin.rejectUser(target.user.id, { reason: reason.trim() });

      flash(res.data.message);
      setTarget(null);
      await load();
      onChanged?.();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors ? Object.values(data.errors).flat().join(' ') : data?.message || 'No se pudo completar la solicitud');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Solicitudes Pendientes
            {total > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-xs font-bold align-middle">
                {total}
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500">
            Cuentas pendientes de validación y habilitación operativa por el Administrador
          </p>
        </div>
        <button
          onClick={load}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-sm font-bold hover:bg-slate-800 transition-all"
        >
          <><AppIcon name="arrow-clockwise"  aria-hidden="true" /> Actualizar</>
        </button>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-slate-900 text-lime-400 text-xs font-bold shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      {error && !target && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 bg-white/80 rounded-3xl border border-slate-200">
          Cargando solicitudes…
        </div>
      ) : rows.length === 0 ? (
        <div className="p-10 text-center bg-white/80 rounded-3xl border border-slate-200">
          <AppIcon name="check-circle-fill" className="text-3xl mb-2"  aria-hidden="true" />
          <p className="text-sm font-bold text-slate-900">No hay solicitudes pendientes</p>
          <p className="text-xs text-slate-500 mt-1">
            No existen cuentas pendientes de aprobación administrativa.
          </p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {rows.map((u) => (
              <div key={u.id} className="p-4 bg-white/85 rounded-2xl border border-slate-200">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-400/30 text-slate-900 flex items-center justify-center text-xs font-bold shrink-0">
                    {u.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider text-[9px]">Documento</dt>
                    <dd className="text-slate-700 font-semibold">{u.identity_document || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider text-[9px]">Teléfono</dt>
                    <dd className="text-slate-700 font-semibold">{u.phone || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider text-[9px]">Rol solicitado</dt>
                    <dd>{u.requested_role_label || u.role_label}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider text-[9px]">Solicitado</dt>
                    <dd className="text-slate-700 font-semibold">{formatDate(u.created_at)}</dd>
                  </div>
                </dl>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => openApprove(u)}
                    className="flex-1 px-3 py-2.5 rounded-xl text-[11px] font-bold bg-lime-400 text-slate-900 hover:bg-lime-500"
                  >
                    <><AppIcon name="check-lg"  aria-hidden="true" /> Aprobar</>
                  </button>
                  <button
                    onClick={() => openReject(u)}
                    className="flex-1 px-3 py-2.5 rounded-xl text-[11px] font-bold bg-red-50 text-red-600 border border-red-200"
                  >
                    <><AppIcon name="x-lg"  aria-hidden="true" /> Rechazar</>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-white/80 rounded-3xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-cream">
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Nombre</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Correo</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Documento</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Rol Solicitado</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Fecha Solicitud</th>
                    <th className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.15em] text-slate-500">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((u) => (
                    <tr key={u.id} className="border-t border-slate-100 hover:bg-cream/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-400/30 text-slate-900 flex items-center justify-center text-xs font-bold shrink-0">
                            {u.name?.charAt(0)}
                          </div>
                          <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 truncate">{u.email}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{u.identity_document || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-1 rounded-lg text-[10px] font-bold border ${ROLE_BADGE[u.requested_role || u.role] || 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                          {u.requested_role_label || u.role_label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500">{formatDate(u.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openApprove(u)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-lime-400 text-slate-900 hover:bg-lime-500 transition-all btn-press active:scale-95 shadow-xs flex items-center gap-1"
                          >
                            <AppIcon name="check-lg"  aria-hidden="true" /> Aprobar
                          </button>
                          <button
                            onClick={() => openReject(u)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all btn-press active:scale-95 flex items-center gap-1"
                          >
                            <AppIcon name="x-lg"  aria-hidden="true" /> Rechazar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={!!target}
        onClose={() => setTarget(null)}
        title={
          target?.mode === 'approve'
            ? `Aprobar a ${target?.user?.name || ''}`
            : `Rechazar a ${target?.user?.name || ''}`
        }
        footer={
          <>
            <button
              onClick={() => setTarget(null)}
              className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              onClick={confirm}
              disabled={saving}
              className={`px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed ${
                target?.mode === 'approve'
                  ? 'bg-lime-400 text-slate-900 hover:bg-lime-500'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              {saving
                ? 'Procesando…'
                : target?.mode === 'approve'
                  ? 'Confirmar Aprobación'
                  : 'Confirmar Rechazo'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          {target && (
            <div className="p-3 rounded-xl bg-cream text-xs text-slate-600 space-y-1">
              <p><span className="text-slate-400">Correo:</span> {target.user.email}</p>
              <p><span className="text-slate-400">Documento:</span> {target.user.identity_document || '—'}</p>
              <p><span className="text-slate-400">Teléfono:</span> {target.user.phone || '—'}</p>
              <p><span className="text-slate-400">Rol solicitado:</span> {target.user.requested_role_label || target.user.role_label}</p>
            </div>
          )}

          {target?.mode === 'approve' && (
            <>
              <div>
                <label className={LABEL}>Rol Oficial Asignado</label>
                <select className={FIELD} value={role} onChange={(e) => setRole(e.target.value)}>
                  {REGISTRABLE_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Puedes asignar un rol distinto al solicitado; queda registrado como rol oficial.
                </p>
              </div>
              <p className="text-[11px] text-slate-500">
                Al aprobar, la cuenta queda <strong>ACTIVA</strong> y el usuario podrá iniciar sesión de inmediato.
              </p>
            </>
          )}

          {target?.mode === 'reject' && (
            <>
              <div>
                <label className={LABEL}>Motivo del Rechazo (opcional)</label>
                <textarea
                  rows={3}
                  className={FIELD}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej: Los documentos no coinciden con los datos de la empresa"
                  maxLength={255}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                La solicitud queda como <strong>RECHAZADA</strong> y el usuario no podrá iniciar sesión.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
```

### frontend/src/components/RouteFormModal.jsx

```jsx
import React, { useEffect, useMemo, useState } from 'react';
import Modal from './Modal';
import DriverAvatar from './DriverAvatar';
import { formatCOP } from '../utils/currencyFormatter';

const DEFAULT_ORIGIN = { label: 'Planta Principal - Medellín', lat: '6.24420000', lng: '-75.58120000' };
const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];

export default function RouteFormModal({ isOpen, onClose, orders = [], drivers = [], onSubmit, creating }) {
  const [driverId, setDriverId] = useState('');
  const [deliveryZone, setDeliveryZone] = useState('Centro');
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [selected, setSelected] = useState([]);
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
  const [showOrigin, setShowOrigin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDriverId('');
      setDeliveryZone('Centro');
      setSelected([]);
      setOrigin(DEFAULT_ORIGIN);
      setShowOrigin(false);
      setError('');
      setDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    }
  }, [isOpen]);

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const chosen = useMemo(() => orders.filter((o) => selected.includes(o.id)), [orders, selected]);
  const chosenDrivers = drivers.find((d) => String(d.id) === String(driverId));

  const destination = useMemo(() => {
    const uniq = [...new Set(chosen.map((o) => o.destination))];
    if (!uniq.length) return '—';
    if (uniq.length <= 2) return uniq.join(' · ');
    return `${uniq[0]} · +${uniq.length - 1} paradas`;
  }, [chosen]);

  const canSubmit = driverId && date && selected.length > 0 && !creating;

  const submit = async () => {
    setError('');
    try {
      await onSubmit({
        driver_id: Number(driverId),
        delivery_zone: deliveryZone,
        scheduled_date: date,
        order_ids: selected,
        origin_label: origin.label || undefined,
        origin_lat: origin.lat ? Number(origin.lat) : undefined,
        origin_lng: origin.lng ? Number(origin.lng) : undefined,
      });
      onClose();
    } catch (e) {
      const data = e?.response?.data;
      if (data?.message) {
        setError(data.message);
      } else if (data?.errors) {
        setError(Object.values(data.errors).flat().join(' · '));
      } else {
        setError('No fue posible crear la ruta');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nueva ruta de entrega"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={submit}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-xl text-sm bg-slate-900 text-lime-400 font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {creating ? 'Creando…' : 'Crear y asignar ruta'}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">
              Conductor (rol Transportista)
            </label>
            <select
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            >
              <option value="">Seleccione un conductor…</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.vehicle || 'sin vehículo'}
                </option>
              ))}
            </select>
            {chosenDrivers && (
              <div className="flex items-center gap-3 mt-2 p-2 rounded-xl bg-cream border border-slate-200">
                <DriverAvatar driver={chosenDrivers} size="sm" showSignal={false} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{chosenDrivers.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{chosenDrivers.phone}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Fecha programada</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            />
            <label className="text-xs uppercase tracking-wider text-slate-500 mt-3 mb-1 block">Zona de Entrega</label>
            <select
              value={deliveryZone}
              onChange={(e) => setDeliveryZone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-2">
              Código autogenerado: <span className="font-mono text-slate-600">RTE-00N</span>
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs uppercase tracking-wider text-slate-500">
              Pedidos sin ruta ({selected.length} seleccionados)
            </label>
            <button
              onClick={() => setSelected(selected.length === orders.length ? [] : orders.map((o) => o.id))}
              className="text-[11px] font-bold text-[#4F6B00] hover:underline"
            >
              {selected.length === orders.length ? 'Limpiar' : 'Seleccionar todos'}
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
            {orders.length === 0 && (
              <p className="p-4 text-xs text-slate-400">No hay pedidos pendientes disponibles.</p>
            )}
            {orders.map((o) => {
              const on = selected.includes(o.id);
              return (
                <label
                  key={o.id}
                  className={`flex items-start gap-3 p-3 cursor-pointer transition-colors ${
                    on ? 'bg-lime-400/15' : 'hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(o.id)}
                    className="mt-1 accent-[#0F2133]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 truncate">{o.client_name}</span>
                      <span className="text-[11px] font-mono text-slate-400">#{o.id}</span>
                    </span>
                    <span className="block text-[11px] text-slate-500 truncate">{o.destination}</span>
                    <span className="block text-[11px] font-mono text-slate-600">{formatCOP(o.amount, true)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-cream border border-slate-200 p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500 mb-1">Vista previa</p>
          <p className="text-sm font-bold text-slate-900">{destination}</p>
          <p className="text-[11px] text-slate-500">
            {selected.length} parada{selected.length === 1 ? '' : 's'} · {chosenDrivers ? chosenDrivers.name : 'sin conductor'} · {date}
          </p>
        </div>

        <div>
          <button
            onClick={() => setShowOrigin((v) => !v)}
            className="text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800"
          >
            {showOrigin ? '− Ocultar origen' : '+ Cambiar origen (depósito)'}
          </button>
          {showOrigin && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              <input
                value={origin.label}
                onChange={(e) => setOrigin({ ...origin, label: e.target.value })}
                placeholder="Etiqueta"
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-lime-400 outline-none"
              />
              <input
                value={origin.lat}
                onChange={(e) => setOrigin({ ...origin, lat: e.target.value })}
                placeholder="Latitud"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-lime-400 outline-none"
              />
              <input
                value={origin.lng}
                onChange={(e) => setOrigin({ ...origin, lng: e.target.value })}
                placeholder="Longitud"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-lime-400 outline-none"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600">
            {error}
          </div>
        )}
      </div>
    </Modal>
  );
}
```

### frontend/src/components/Sidebar.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SIDEBAR_MENU } from '../constants/sidebarMenu';
import { admin } from '../services/api';
import AppIcon, { MicroMasterLogo } from './AppIcon';

export default function Sidebar({ user, sidebarOpen, onToggle, onLogout }) {
  const role = user?.role || 'ADMINISTRADOR';
  const menu = SIDEBAR_MENU[role] || [];
  const location = useLocation();

  const sectionFor = (pathname) =>
    menu.find((s) => s.items.some((it) => it.to === pathname));

  const activeSection = sectionFor(location.pathname);
  const [openId, setOpenId] = useState(activeSection?.id || (menu.length > 0 ? menu[0].id : null));
  const [pendingUsersCount, setPendingUsersCount] = useState(0);

  useEffect(() => {
    if (activeSection) setOpenId(activeSection.id);
  }, [location.pathname]);

  useEffect(() => {
    if (role === 'ADMINISTRADOR') {
      admin.getPendingUsers()
        .then((res) => {
          setPendingUsersCount(res.data?.pending ?? (res.data?.users || []).length);
        })
        .catch(() => {});
    }
  }, [role, location.pathname]);

  if (menu.length === 0) return null;

  const toggle = (id) => setOpenId((cur) => (cur === id ? null : id));

  const isActive = (item) => item.to === location.pathname;

  return (
    <aside
      className={`fixed left-0 top-0 h-dvh w-[268px] max-w-[85vw] md:w-64 md:max-w-none bg-slate-900 text-white z-50 flex flex-col border-r border-white/10 transition-transform duration-200 will-change-transform pt-safe pb-safe ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0 lg:shadow-none'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <MicroMasterLogo size={38} />
          <div className="min-w-0">
            <span className="text-sm font-black tracking-tight block leading-none">
              MICRO<span className="text-lime-400">MASTER</span>
            </span>
            <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-white/45 block mt-0.5">
              Planta & Frío B2B
            </span>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="lg:hidden shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-white/60 active:bg-white/15 btn-press transition-colors"
          title="Cerrar menú"
          aria-label="Cerrar menú"
        >
          <AppIcon name="x-lg" size={15} />
        </button>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2.5 py-3 space-y-1.5">
        {menu.map((section) => {
          const open = openId === section.id;
          const sectionHasPending = section.id === 'administracion' && pendingUsersCount > 0;

          return (
            <div key={section.id} className="rounded-xl bg-white/[0.03] border border-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => toggle(section.id)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
              >
                <span className="font-mono text-[10px] text-lime-400/80 shrink-0">{section.num}</span>
                <span className="flex-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-white/65 flex items-center gap-1.5">
                  {section.label}
                  {sectionHasPending && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-black bg-amber-400 text-slate-900">
                      {pendingUsersCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-lime-400/80 transition-transform duration-150 ${
                    open ? 'rotate-90' : ''
                  }`}
                >
                  <AppIcon name="chevron-right" size={13} strokeWidth={2.2} />
                </span>
              </button>

              {open && (
                <div className="px-1.5 pb-2 space-y-0.5 animate-fade-in">
                  {section.items.map((item) => {
                    const active = isActive(item);
                    const itemIsPendingTarget = item.to === '/settings' && pendingUsersCount > 0;

                    return (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => {
                          if (window.innerWidth < 1024) onToggle();
                        }}
                        className={`group flex items-start gap-2.5 px-2.5 py-2 rounded-xl btn-press transition-colors ${
                          active
                            ? 'bg-lime-400 text-slate-900 shadow-sm'
                            : 'text-white/75 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className={`mt-0.5 shrink-0 ${active ? 'text-slate-900' : 'text-lime-400'}`}>
                          <AppIcon name={item.icon} size={15} strokeWidth={active ? 2.1 : 1.75} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-1.5">
                            <span className="block text-[11px] font-bold uppercase tracking-[0.08em] leading-tight truncate">
                              {item.label}
                            </span>
                            {itemIsPendingTarget && (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-extrabold bg-amber-400 text-slate-900 shrink-0 shadow-xs">
                                {pendingUsersCount}
                              </span>
                            )}
                          </span>
                          <span
                            className={`block text-[10px] leading-tight mt-0.5 truncate ${
                              active ? 'text-slate-900/75 font-medium' : 'text-white/40 group-hover:text-white/60'
                            }`}
                          >
                            {item.desc}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-white/10 bg-slate-900 shrink-0">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/5">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-lime-400/40 flex items-center justify-center text-xs font-mono font-black text-lime-400 shrink-0">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate leading-tight">
              {user?.name || 'Usuario'}
            </p>
            <p className="text-[9px] font-mono text-lime-400 uppercase tracking-wider truncate leading-tight mt-0.5">
              {user?.role_label}
            </p>
          </div>
          <button
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/20 hover:text-red-400 text-white/50 btn-press transition-colors"
          >
            <AppIcon name="power" size={14} />
          </button>
        </div>
        <div className="flex items-center justify-between px-1 mt-1.5 text-[9px] font-mono text-white/30 uppercase tracking-widest">
          <span>INVIMA BPM · FEFO</span>
          <span>v2.5.0</span>
        </div>
      </div>
    </aside>
  );
}
```

### frontend/src/components/StatusBadge.jsx

```jsx
import React from 'react';

export default function StatusBadge({ status, className = '' }) {
  const config = {
    optimal: { label: 'Óptimo', bg: 'bg-lime-400/20', border: 'border-lime-400/40', text: 'text-[#364900]', dot: 'bg-lime-500' },
    warning: { label: 'Próximo a vencer', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    critical: { label: 'Crítico / Vencido', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    quarantined: { label: 'En Cuarentena', bg: 'bg-slate-200/80', border: 'border-slate-300', text: 'text-slate-700', dot: 'bg-slate-500' },
    rejected: { label: 'Rechazado', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    approved: { label: 'Aprobado', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-800', dot: 'bg-emerald-600' },
    rupture: { label: 'Quiebre de Stock', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    low: { label: 'Bajo mínimo', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    ok: { label: 'Disponible', bg: 'bg-lime-400/20', border: 'border-lime-400/40', text: 'text-[#364900]', dot: 'bg-lime-500' },
    pending: { label: 'Pendiente', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-slate-700', dot: 'bg-slate-500' },
    paid: { label: 'Pagado', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-800', dot: 'bg-emerald-600' },
    credit: { label: 'A Crédito', bg: 'bg-sky-500/15', border: 'border-sky-500/30', text: 'text-sky-800', dot: 'bg-sky-500' },
    partially_paid: { label: 'Pago Parcial', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    dispatched: { label: 'Despachado', bg: 'bg-sky-500/15', border: 'border-sky-500/30', text: 'text-sky-800', dot: 'bg-sky-500' },
    returned_partial: { label: 'Devolución Parcial', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    returned_total: { label: 'Devolución Total', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    confirmed: { label: 'Confirmado', bg: 'bg-lime-400/20', border: 'border-lime-400/40', text: 'text-[#364900]', dot: 'bg-lime-500' },
    completed: { label: 'Completado', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-800', dot: 'bg-emerald-600' },
    in_progress: { label: 'En Proceso', bg: 'bg-sky-500/15', border: 'border-sky-500/30', text: 'text-sky-800', dot: 'bg-sky-500' },
    assigned: { label: 'Asignado', bg: 'bg-sky-500/15', border: 'border-sky-500/30', text: 'text-sky-800', dot: 'bg-sky-600' },
    in_transit: { label: 'En Tránsito', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    delivered: { label: 'Entregado', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-800', dot: 'bg-emerald-600' },
    cancelled: { label: 'Cancelado', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    refunded: { label: 'Reembolsado', bg: 'bg-slate-200/80', border: 'border-slate-300', text: 'text-slate-700', dot: 'bg-slate-500' },
    draft: { label: 'Borrador', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-slate-600', dot: 'bg-slate-400' },

    Open: { label: 'Abierta', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-700', dot: 'bg-rose-500' },
    Resolved: { label: 'Resuelta', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-800', dot: 'bg-emerald-600' },

    live: { label: 'En vivo', bg: 'bg-lime-400/25', border: 'border-lime-400/50', text: 'text-[#364900]', dot: 'bg-lime-500 animate-ping' },
    weak: { label: 'Señal débil', bg: 'bg-amber-400/15', border: 'border-amber-400/30', text: 'text-amber-800', dot: 'bg-amber-500' },
    stale: { label: 'Sin señal', bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-slate-600', dot: 'bg-slate-400' },
  };

  const c = config[status] || config.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${c.bg} ${c.border} ${c.text} border px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight select-none ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      <span>{c.label}</span>
    </span>
  );
}
```

### frontend/src/components/TechBadge.jsx

```jsx
import React from 'react';

export default function TechBadge({ label, color = 'lime', size = 'md' }) {
  const colorMap = {
    lime: 'bg-lime-400/30 text-[#3F5600] border-lime-400/30',
    terracotta: 'bg-terracotta-400/20 text-terracotta-400 border-terracotta-400/30',
    slate: 'bg-slate-900/10 text-slate-900 border-slate-900/20',
    red: 'bg-red-500/20 text-red-500 border-red-500/30',
    green: 'bg-green-500/20 text-green-600 border-green-500/30',
    cream: 'bg-cream text-slate-900 border-white/30',
  };

  const sizeMap = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-3 py-1',
    lg: 'text-sm px-4 py-1.5',
  };

  return (
    <span className={`inline-flex items-center rounded-full border font-semibold ${colorMap[color]} ${sizeMap[size]}`}>
      {label}
    </span>
  );
}
```

### frontend/src/components/Topbar.jsx

```jsx
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import UserProfileModal from './UserProfileModal';
import AppIcon from './AppIcon';

const ROUTE_TITLES = {
  '/': { section: 'Torre de Control', title: 'Estado Operativo de Planta & Cadena de Frío', badge: 'PLANTA ACTIVA' },
  '/stock': { section: 'Inventario & Stock', title: 'Control Maestro de Insumos & Lotes FEFO', badge: 'CADENA DE FRÍO' },
  '/stock/entradas': { section: 'Inventario & Stock', title: 'Recepción por Excepción (Cruce ASN / Factura)', badge: 'MUELLE BPM' },
  '/stock/qr': { section: 'Inventario & Stock', title: 'Etiquetado Térmico QR & Trazabilidad INVIMA', badge: 'TRAZABILIDAD' },
  '/stock/alertas': { section: 'Inventario & Stock', title: 'Matriz de Alertas FEFO & Punto de Reorden', badge: 'ALERTAS' },
  '/stock/trazabilidad': { section: 'Inventario & Stock', title: 'Trazabilidad 360° & Retiro Sanitario (Recall)', badge: 'RECALL INVIMA' },
  '/cost': { section: 'Recetas & Producción', title: 'Fórmulas Maestro BOM & Costeo Estándar', badge: 'INGENIERÍA BOM' },
  '/cost/recetas': { section: 'Recetas & Producción', title: 'Fórmulas Maestro BOM & Simulador de Escala', badge: 'INGENIERÍA BOM' },
  '/cost/tandas': { section: 'Recetas & Producción', title: 'Iniciar Tanda WIP & Hoja de Ruta FEFO', badge: 'TRÁNSITO WIP' },
  '/cost/cierre': { section: 'Recetas & Producción', title: 'Cierre de Producción & Balance de Masas', badge: 'BALANCE MASAS' },
  '/cost/insumos': { section: 'Recetas & Producción', title: 'Catálogo Maestro de Materias Primas', badge: 'CATÁLOGO' },
  '/orders': { section: 'Pedidos & Entregas', title: 'Bandeja Comercial B2B & Gestión de Clientes', badge: 'DESPACHO B2B' },
  '/delivery': { section: 'Pedidos & Entregas', title: 'Despachos & Rutas por Zona', badge: 'DESPACHO POR ZONA' },
  '/delivery/cobro': { section: 'Pedidos & Entregas', title: 'Liquidación de Caja & Arqueo por Conductor', badge: 'TESORERÍA RUTA' },
  '/delivery/incidencias': { section: 'Pedidos & Entregas', title: 'Novedades de Entrega & Devoluciones en Ruta', badge: 'POST-VENTA' },
  '/reports': { section: 'Reportes & Finanzas', title: 'Estado de Resultados, Costos & Conciliación Bancaria', badge: 'CONTABILIDAD' },
  '/reports/ventas': { section: 'Reportes & Finanzas', title: 'Auditoría de Ventas B2B & Margen Bruto', badge: 'VENTAS' },
  '/reports/pedidos': { section: 'Reportes & Finanzas', title: 'Conciliación Bancaria & Extractos', badge: 'CONCILIACIÓN' },
  '/reports/inventario': { section: 'Reportes & Finanzas', title: 'Valorización de Inventario & Rotación FEFO', badge: 'VALORIZACIÓN' },
  '/reports/exportar': { section: 'Reportes & Finanzas', title: 'Exportación Contable & Certificados de Lote', badge: 'ERP EXPORT' },
  '/settings': { section: 'Administración', title: 'Gobierno de Accesos RBAC & Aprobación de Operarios', badge: 'SEGURIDAD' },
  '/settings/config': { section: 'Administración', title: 'Parámetros de Planta, NIT & Cadena de Frío', badge: 'CONFIGURACIÓN' },
};

export default function Topbar({ user, onMenuToggle, onProfileUpdated }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const roleLabel = user?.role_label || 'Usuario';
  const currentMeta = ROUTE_TITLES[location.pathname] || ROUTE_TITLES['/'];

  useEffect(() => {
    if (!profileOpen) return;
    const onKey = (e) => e.key === 'Escape' && setProfileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [profileOpen]);

  return (
    <>
      <header className="bg-slate-900 text-white px-3 md:px-5 py-2 flex items-center justify-between gap-2 shrink-0 sticky top-0 z-40 border-b border-white/10 shadow-xs pt-safe">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onMenuToggle}
            className="lg:hidden shrink-0 w-9 h-9 -ml-0.5 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 btn-press text-white/80 hover:text-white transition-colors"
            title="Abrir Menú Lateral"
            aria-label="Abrir menú"
          >
            <AppIcon name="list" size={18} />
          </button>

          <div className="min-w-0 flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-lime-400/15 border border-lime-400/30 text-lime-400 text-[10px] font-mono font-bold tracking-wider shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
              {currentMeta.badge}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white/45 font-bold leading-none">
                <span className="truncate">{currentMeta.section}</span>
              </div>
              <p className="text-xs md:text-sm font-bold text-white truncate leading-tight mt-0.5">
                {currentMeta.title}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-[10px] font-mono text-white/70">
            <AppIcon name="shield-check" size={13} className="text-lime-400" />
            <span>FEFO Activo</span>
          </div>

          <span
            title="Rol oficial asignado en la matriz RBAC"
            className="hidden sm:inline-block text-[10px] bg-white/5 border border-white/10 text-lime-400 px-2.5 py-1 rounded-xl font-mono font-semibold truncate max-w-[9rem] md:max-w-none select-none"
          >
            {roleLabel}
          </span>

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Ver mi perfil"
            aria-label="Abrir mi perfil de usuario"
            className="group flex items-center gap-2 rounded-xl pl-1 pr-1 md:pr-2.5 py-1 bg-white/5 hover:bg-white/10 active:scale-95 btn-press border border-white/10 transition-colors"
          >
            <span className="w-7 h-7 shrink-0 bg-slate-800 border border-lime-400/40 text-lime-400 rounded-lg flex items-center justify-center text-xs font-mono font-black shadow-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <span className="hidden md:block text-left min-w-0 max-w-[9.5rem]">
              <span className="block text-[11px] font-bold text-white truncate leading-tight">
                {user?.name || 'Usuario'}
              </span>
              <span className="block text-[9px] text-lime-400/90 uppercase tracking-widest truncate leading-tight">
                Perfil · Turno Activo
              </span>
            </span>
          </button>
        </div>
      </header>

      <UserProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onProfileUpdated={(p) => onProfileUpdated && onProfileUpdated(p)}
      />
    </>
  );
}
```

### frontend/src/components/UserProfileModal.jsx

```jsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import AppIcon from './AppIcon';
import { profile as profileApi, auth } from '../services/api';

const TABS = [
  { id: 'personal', label: 'Personal y Contacto', icon: 'pin-angle' },
  { id: 'laboral', label: 'Laboral y Operación', icon: 'buildings' },
  { id: 'seguridad', label: 'Seguridad y Accesos', icon: 'shield-lock' },
  { id: 'preferencias', label: 'Preferencias', icon: 'gear' },
];

const ROLE_BADGE = {
  ADMINISTRADOR: 'bg-slate-900 text-lime-400',
  SUPERVISOR_LOGISTICO: 'bg-lime-400/25 text-[#3F5600]',
  SUPERVISOR_PRODUCCION: 'bg-terracotta-400/20 text-[#C4622F]',
  CONTADOR: 'bg-blue-500/10 text-blue-700',
  OPERARIO_BODEGA: 'bg-amber-400/15 text-amber-800',
  TRANSPORTISTA: 'bg-slate-200 text-slate-700',
};

function errText(err, fallback) {
  const d = err?.response?.data;
  if (d?.errors) return Object.values(d.errors).flat().join(' ');
  return d?.message || fallback;
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-CO', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function Switch({ checked, onChange, label, desc, icon }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-cream hover:bg-cream/70 transition-colors text-left"
    >
      <span className="min-w-0 flex items-start gap-3">
        <AppIcon name={icon} className={`-${icon} text-base leading-none mt-0.5`}  aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-xs font-bold text-slate-900">{label}</span>
          {desc && <span className="block text-[10px] text-slate-500 leading-tight mt-0.5">{desc}</span>}
        </span>
      </span>
      <span className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${checked ? 'bg-slate-900' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[1.375rem]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, hint, disabled }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1 block">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
            : 'bg-white border-slate-200 text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-lime-400/40'
        }`}
      />
      {hint && <p className="text-[10px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

export default function UserProfileModal({ isOpen, onClose, user, onProfileUpdated }) {
  const [tab, setTab] = useState('personal');
  const [data, setData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileRef = useRef(null);

  const [personal, setPersonal] = useState({ name: '', identity_document: '', employee_code: '', email: '', phone: '' });
  const [passwords, setPasswords] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [prefs, setPrefs] = useState({
    locale: 'es', theme: 'light',
    notify_email: true, notify_sound: true,
  });

  const flash = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await profileApi.get();
      const p = res.data.profile;
      setData(p);
      setSessions(res.data.sessions || []);
      const cleanDoc = p.identity_document && p.identity_document !== '||||||' ? p.identity_document : '';
      setPersonal({
        name: p.name || '', identity_document: cleanDoc,
        employee_code: p.employee_code || '', email: p.email || '', phone: p.phone || '',
      });
      setPrefs({
        locale: p.locale || 'es', theme: p.theme || 'light',
        notify_email: !!p.notify_email, notify_sound: !!p.notify_sound,
      });
      return p;
    } catch (e) {
      setError(errText(e, 'No se pudo cargar el perfil'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPhoto = useCallback(async (currentPhotoUrl = null) => {
    if (currentPhotoUrl && currentPhotoUrl.startsWith('http')) {
      setPhotoPreview(currentPhotoUrl);
      return;
    }
    try {
      const res = await profileApi.getPhoto();
      if (res.data instanceof Blob && res.data.size > 0) {
        setPhotoPreview(URL.createObjectURL(res.data));
      }
    } catch {
      setPhotoPreview(null);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setTab('personal');
    setPasswords({ current_password: '', password: '', password_confirmation: '' });

    load().then((p) => {
      if (p?.photo_url) loadPhoto(p.photo_url);
    });
  }, [isOpen, load, loadPhoto]);

  const applyTheme = useCallback((theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);

  useEffect(() => {
    if (prefs.theme) applyTheme(prefs.theme);
  }, [prefs.theme, applyTheme]);

  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview]);

  const savePersonal = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await profileApi.update(personal);
      setData(res.data.profile);
      flash(res.data.message);
      onProfileUpdated?.(res.data.profile);
    } catch (err) {
      setError(errText(err, 'No se pudo guardar'));
    } finally {
      setSaving(false);
    }
  };

  const onPickPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      setError('');
      const res = await profileApi.uploadPhoto(file);
      setData(res.data.profile);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(res.data.preview);
      flash(res.data.message);
      onProfileUpdated?.(res.data.profile);
    } catch (err) {
      setError(errText(err, 'No se pudo subir la fotografía'));
    } finally {
      setSaving(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removePhoto = async () => {
    try {
      setSaving(true);
      const res = await profileApi.deletePhoto();
      setData(res.data.profile);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
      flash(res.data.message);
      onProfileUpdated?.(res.data.profile);
    } catch (err) {
      setError(errText(err, 'No se pudo eliminar la fotografía'));
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwords.password !== passwords.password_confirmation) {
      setError('La nueva contraseña y su confirmación no coinciden');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await profileApi.changePassword(passwords);
      setSessions(res.data.sessions || []);
      setPasswords({ current_password: '', password: '', password_confirmation: '' });
      flash(res.data.message);
    } catch (err) {
      setError(errText(err, 'No se pudo cambiar la contraseña'));
    } finally {
      setSaving(false);
    }
  };

  const savePrefs = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await profileApi.updatePreferences(prefs);
      setData(res.data.profile);
      applyTheme(res.data.profile.theme);
      flash(res.data.message);
      onProfileUpdated?.(res.data.profile);
    } catch (err) {
      setError(errText(err, 'No se pudieron guardar las preferencias'));
    } finally {
      setSaving(false);
    }
  };

  const closeAllSessions = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await profileApi.revokeSessions();
      setSessions(res.data.sessions || []);
      flash(res.data.message);
    } catch (err) {
      setError(errText(err, 'No se pudieron cerrar las sesiones'));
    } finally {
      setSaving(false);
    }
  };

  const revokeSingleSession = async (tokenId) => {
    setSaving(true);
    setError('');
    try {
      const res = await profileApi.revokeSession(tokenId);
      setSessions((prev) => prev.filter((s) => s.id !== tokenId));
      flash(res.data?.message || 'Sesión revocada');
    } catch (err) {
      setError(errText(err, 'No se pudo cerrar esa sesión'));
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    setSaving(true);
    try {
      await auth.logout().catch(() => {});
    } finally {
      localStorage.removeItem('micromaster_token');
      localStorage.removeItem('micromaster_user');
      onClose?.();
      window.location.href = '/login';
    }
  };

  if (!isOpen) return null;

  const p = data || {};
  const externalSessions = sessions.filter((s) => !s.is_current);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-slide-up">
        <div className="flex items-start justify-between gap-4 p-4 md:p-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-lime-400/30 flex items-center justify-center overflow-hidden">
              {photoPreview ? (
                <img src={photoPreview} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-extrabold text-slate-900">
                  {p.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base md:text-lg font-bold text-slate-900 truncate">Mi Perfil</h2>
              <p className="text-[11px] text-slate-500 truncate">
                {p.name} {p.employee_code ? `· ${p.employee_code}` : ''}
              </p>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-lg text-[9px] font-bold ${ROLE_BADGE[p.role] || 'bg-slate-100 text-slate-700'}`}>
                {p.role_label}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
          >
            <AppIcon name="x-lg"  aria-hidden="true" />
          </button>
        </div>

        <div className="px-3 md:px-5 pt-3 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setError(''); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-all ${
                  tab === t.id ? 'bg-slate-900 text-lime-400 shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <AppIcon name={t.icon} className={`-${t.icon} text-xs leading-none`}  aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(toast || error) && (
          <div className="px-4 md:px-5 pt-3 shrink-0">
            {toast && <div className="px-3.5 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-[11px] font-bold animate-fade-in">{toast}</div>}
            {error && <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold">{error}</div>}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-10">Cargando perfil…</p>
          ) : tab === 'personal' ? (
            <div className="space-y-5">
              <section className="bg-cream rounded-2xl p-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Fotografía de Perfil</h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 shrink-0 rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Vista previa" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-extrabold text-lime-400">{p.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} />
                    <button
                      onClick={() => fileRef.current?.click()}
                      disabled={saving}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-lime-400 text-[11px] font-bold hover:bg-slate-800 disabled:opacity-40"
                    >
                      <AppIcon name="camera"  aria-hidden="true" /> {photoPreview ? 'Actualizar foto' : 'Cargar foto'}
                    </button>
                    {photoPreview && (
                      <button
                        onClick={removePhoto}
                        disabled={saving}
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-3">JPG, PNG o WEBP · máximo 2 MB.</p>
              </section>

              <form onSubmit={savePersonal} className="space-y-4">
                <div>
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Campos de Identificación</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Nombre Completo" value={personal.name} onChange={(v) => setPersonal({ ...personal, name: v })} />
                    <Field
                      label="Documento de Identidad (Cédula / DNI)"
                      value={personal.identity_document}
                      onChange={(v) => setPersonal({ ...personal, identity_document: v })}
                      placeholder="CC 10.000.000"
                    />
                    <Field
                      label="ID / Código Interno de Empleado"
                      value={personal.employee_code}
                      onChange={(v) => setPersonal({ ...personal, employee_code: v })}
                      placeholder="EMP-2026-042"
                      hint={personal.employee_code ? undefined : 'Se genera automáticamente si lo dejas vacío'}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Contacto Directo</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Correo Electrónico Corporativo" type="email" value={personal.email} onChange={(v) => setPersonal({ ...personal, email: v })} />
                    <Field
                      label="Teléfono Celular / WhatsApp"
                      value={personal.phone}
                      onChange={(v) => setPersonal({ ...personal, phone: v })}
                      placeholder="+57 300 000 0000"
                      hint="Se usa para alertas de ruta"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving || !personal.name || !personal.email}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-xs font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {saving ? 'Guardando…' : <><AppIcon name="floppy"  aria-hidden="true" /> Guardar Información</>}
                </button>
              </form>
            </div>
          ) : tab === 'laboral' ? (
            <div className="space-y-4">
              <div className="bg-slate-900 text-white rounded-2xl p-5">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-lime-400 mb-4">Rol Asignado</h3>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold truncate">{p.role_label}</p>
                    <p className="text-[10px] text-white/50 font-mono mt-0.5">{p.role}</p>
                  </div>
                  <span className="shrink-0 text-[9px] bg-lime-400 text-slate-900 px-2 py-1 rounded-lg font-bold uppercase">
                    Solo lectura
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {(p.role_permissions?.modules || []).map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-lg bg-white/10 text-white/70 text-[9px] font-mono">{m}</span>
                  ))}
                </div>
                <p className="text-[10px] text-white/40 mt-3 leading-snug">
                  <AppIcon name="lock-fill"  aria-hidden="true" /> El rol lo asigna el administrador en Gestión de Usuarios & Roles. No puede modificarse desde el perfil.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: 'buildings', label: 'Sede / Bodega', value: p.warehouse_site },
                  { icon: 'clock', label: 'Horario / Turno', value: p.shift_schedule },
                  { icon: 'person', label: 'Jefe Directo', value: p.supervisor_name },
                  { icon: 'upc-scan', label: 'Código de Empleado', value: p.employee_code },
                  { icon: 'envelope', label: 'Correo', value: p.email },
                  { icon: 'phone', label: 'Teléfono', value: p.phone },
                ].map((f) => (
                  <div key={f.label} className="bg-cream rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <AppIcon name={f.icon} className={`-${f.icon} text-sm leading-none`}  aria-hidden="true" />
                      <span className="text-[9px] uppercase tracking-[0.15em] text-slate-500 font-bold">{f.label}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 break-words">{f.value || '—'}</p>
                  </div>
                ))}
              </div>

              <div className="bg-cream rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-bold">Último acceso</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{formatDateTime(p.last_login_at)}</p>
                </div>
                <span className={`shrink-0 px-2 py-1 rounded-lg text-[9px] font-bold ${p.is_active ? 'bg-green-500/15 text-green-700' : 'bg-red-500/15 text-red-600'}`}>
                  <AppIcon name={p.is_active ? 'check-circle-fill' : 'slash-circle-fill'} className={`-${p.is_active ? 'check-circle-fill' : 'slash-circle-fill'}`}  aria-hidden="true" />{' '}
                  {p.is_active ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </div>
            </div>
          ) : tab === 'seguridad' ? (
            <div className="space-y-5">
              <form onSubmit={savePassword} className="bg-cream rounded-2xl p-4 space-y-3.5">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Cambio de Contraseña</h3>
                <Field label="Contraseña Actual" type="password" value={passwords.current_password} onChange={(v) => setPasswords({ ...passwords, current_password: v })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Nueva Contraseña" type="password" value={passwords.password} onChange={(v) => setPasswords({ ...passwords, password: v })} />
                  <Field label="Confirmar Contraseña" type="password" value={passwords.password_confirmation} onChange={(v) => setPasswords({ ...passwords, password_confirmation: v })} />
                </div>
                <p className="text-[10px] text-slate-500">Mínimo 10 caracteres (incluyendo mayúscula, minúscula y número). Al cambiarla se cerrarán las demás sesiones.</p>
                <button
                  type="submit"
                  disabled={saving || !passwords.current_password || passwords.password.length < 10 || !passwords.password_confirmation}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-[11px] font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <AppIcon name="key"  aria-hidden="true" /> Actualizar Contraseña
                </button>
              </form>

              <div className="bg-cream rounded-2xl p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Sesiones Activas</h3>
                  <span className="text-[10px] text-slate-500 font-bold">{sessions.length} abierta(s)</span>
                </div>

                <div className="space-y-2">
                  {sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 bg-white rounded-xl px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{s.device}</p>
                        <p className="text-[10px] text-slate-500">
                          {s.is_current ? (
                            <>
                              <AppIcon name="check-circle-fill" className="text-lime-600"  aria-hidden="true" /> Esta sesión
                            </>
                          ) : (
                            `Último uso: ${formatDateTime(s.last_used_at)}`
                          )}
                        </p>
                      </div>
                      {s.is_current ? (
                        <span className="shrink-0 px-2 py-0.5 rounded-lg bg-lime-400/30 text-[9px] font-bold text-[#3F5600] uppercase">Actual</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => revokeSingleSession(s.id)}
                          disabled={saving}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[10px] font-bold text-red-700 disabled:opacity-40 transition-colors"
                        >
                          Cerrar sesión
                        </button>
                      )}
                    </div>
                  ))}
                  {sessions.length === 0 && <p className="text-[11px] text-slate-400 text-center py-3">Sin sesiones registradas</p>}
                </div>

                <button
                  onClick={closeAllSessions}
                  disabled={saving || externalSessions.length === 0}
                  className="mt-3 w-full px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 text-[11px] font-bold hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {externalSessions.length === 0
                    ? 'No hay sesiones externas'
                    : `Cerrar todas las sesiones externas (${externalSessions.length})`}
                </button>

                <button
                  onClick={logout}
                  disabled={saving}
                  className="mt-2 w-full px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold transition-all flex items-center justify-center gap-2"
                >
                  <AppIcon name="power"  aria-hidden="true" />
                  Cerrar sesión en este equipo
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1.5 block">Idioma del Sistema</label>
                  <select
                    value={prefs.locale}
                    onChange={(e) => setPrefs({ ...prefs, locale: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-slate-900"
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.15em] text-slate-500 mb-1.5 block">Tema Visual</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { v: 'light', label: 'Modo Claro', icon: 'sun' },
                      { v: 'dark', label: 'Modo Oscuro', icon: 'moon-stars' },
                    ].map((t) => (
                      <button
                        key={t.v}
                        onClick={() => setPrefs({ ...prefs, theme: t.v })}
                        className={`px-3 py-2.5 rounded-xl border text-[11px] font-bold transition-all ${
                          prefs.theme === t.v
                            ? 'bg-slate-900 text-lime-400 border-slate-900'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <AppIcon name={t.icon} className={`-${t.icon} mr-1.5`}  aria-hidden="true" />{t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-3">Configuración de Notificaciones</h3>
                <div className="space-y-2">
                  <Switch icon="envelope" checked={prefs.notify_email} onChange={(v) => setPrefs({ ...prefs, notify_email: v })}
                    label="Alertas por Correo Electrónico" desc="Resumen diario de pedidos e incidencias." />
                  <Switch icon="volume-up" checked={prefs.notify_sound} onChange={(v) => setPrefs({ ...prefs, notify_sound: v })}
                    label="Alertas de Sonido" desc="Nuevo pedido o incidencia en ruta." />
                </div>
              </div>

              <button
                onClick={savePrefs}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-xs font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {saving ? 'Guardando…' : <><AppIcon name="floppy"  aria-hidden="true" /> Guardar Preferencias</>}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 p-4 md:p-5 border-t border-slate-100 shrink-0">
          <span className="text-[10px] text-slate-400 hidden sm:block">
            Sesión autenticada por Laravel Sanctum
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all"
            >
              Cerrar Ventana
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### frontend/src/components/UsersManager.jsx

```jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AppIcon from './AppIcon';
import { useLocation } from 'react-router-dom';
import { admin } from '../services/api';
import FreshCard from './FreshCard';
import Modal from './Modal';
import TechBadge from './TechBadge';
import PendingUsersPanel from './PendingUsersPanel';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'SUPERVISOR_LOGISTICO',
  phone: '',
  vehicle: '',
};

const ROLE_BADGE = {
  ADMINISTRADOR: 'bg-slate-900 text-lime-400 border-slate-900',
  SUPERVISOR_LOGISTICO: 'bg-lime-400/20 text-[#4F6B00] border-lime-400/40',
  SUPERVISOR_PRODUCCION: 'bg-terracotta-400/15 text-[#C4622F] border-terracotta-400/40',
  CONTADOR: 'bg-blue-500/10 text-blue-700 border-blue-500/30',
  OPERARIO_BODEGA: 'bg-amber-400/15 text-amber-800 border-amber-400/30',
  TRANSPORTISTA: 'bg-slate-100 text-slate-700 border-slate-300',
};

function formatDate(iso) {
  if (!iso) return 'Nunca';
  return new Date(iso).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function UsersManager({ currentUser }) {
  const location = useLocation();
  const [data, setData] = useState({ users: [], roles: [], total: 0, active: 0, inactive: 0, pending: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState('staff');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [rbacRoles, setRbacRoles] = useState([]);
  const [rbacLoading, setRbacLoading] = useState(false);

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditActions, setAuditActions] = useState([]);
  const [auditMeta, setAuditMeta] = useState({ total: 0, current_page: 1, pages: 1 });
  const [auditFilters, setAuditFilters] = useState({ action: '', search: '', page: 1 });
  const [auditLoading, setAuditLoading] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('tab');
    if (t === 'pending' || t === 'rbac' || t === 'audit') {
      setTab(t);
    }
  }, [location.search]);

  // Llenado de CRUDs (index - Listar): pide la lista de usuarios y solicitudes pendientes a la ruta /api/settings/users y guarda el JSON en el estado
  const load = useCallback(async () => {
    try {
      setError('');
      const res = await admin.getUsers();
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo cargar el personal');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRbac = useCallback(async () => {
    setRbacLoading(true);
    try {
      const res = await admin.getRbacMatrix();
      setRbacRoles(res.data.roles || []);
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo cargar la matriz RBAC');
    } finally {
      setRbacLoading(false);
    }
  }, []);

  const loadAudit = useCallback(async (filtersOverride) => {
    const f = filtersOverride || auditFilters;
    setAuditLoading(true);
    try {
      const res = await admin.getAuditLogs({
        action: f.action || undefined,
        search: f.search?.trim() || undefined,
        page: f.page || 1,
      });
      setAuditLogs(res.data.logs || []);
      setAuditActions(res.data.actions || []);
      setAuditMeta(res.data.meta || { total: 0, current_page: 1, pages: 1 });
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo cargar la bitácora de auditoría');
    } finally {
      setAuditLoading(false);
    }
  }, [auditFilters]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab === 'rbac' && rbacRoles.length === 0) {
      loadRbac();
    } else if (tab === 'audit') {
      loadAudit();
    }
  }, [tab, rbacRoles.length, loadRbac, loadAudit]);

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  const visible = useMemo(() => {
    if (filter === 'all') return data.users;
    if (filter === 'pending') return data.users.filter((u) => u.status === 'PENDING');
    if (filter === 'active') return data.users.filter((u) => u.status !== 'PENDING' && u.is_active);
    return data.users.filter((u) => u.status !== 'PENDING' && !u.is_active);
  }, [data.users, filter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      phone: u.phone || '',
      vehicle: u.vehicle || '',
    });
    setError('');
    setShowModal(true);
  };

  // Llenado de CRUDs (store y update - Crear y Actualizar): envia el formulario por POST o PATCH al backend y recarga la tabla con el JSON actualizado
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        const res = await admin.updateUser(editing.id, payload);
        flash(res.data.message);
      } else {
        const res = await admin.createUser(form);
        flash(res.data.message);
      }
      setShowModal(false);
      await load();
    } catch (err) {
      const dataErr = err.response?.data;
      setError(dataErr?.errors ? Object.values(dataErr.errors).flat().join(' ') : dataErr?.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (u) => {
    try {
      const res = await admin.toggleUserStatus(u.id);
      flash(res.data.message);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo cambiar el estado');
    }
  };

  const openEmergencyRevoke = (u) => {
    setRevokeTarget(u);
    setRevokeReason('');
    setError('');
  };

  const confirmEmergencyRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    setError('');
    try {
      const res = await admin.emergencyRevoke(revokeTarget.id, {
        reason: revokeReason.trim() || 'Suspensión inmediata desde Gobierno RBAC',
      });
      flash(res.data.message);
      setRevokeTarget(null);
      await load();
      if (tab === 'audit') loadAudit();
    } catch (e) {
      setError(e.response?.data?.message || 'No se pudo revocar el acceso');
    } finally {
      setRevoking(false);
    }
  };

  const selectedRole = data.roles.find((r) => r.value === form.role);

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestión de Usuarios & Roles</h1>
          <p className="text-sm text-slate-500">Personal registrado y matriz de permisos RBAC</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-lime-400 text-sm font-bold hover:bg-slate-800 transition-all flex items-center gap-1.5"
        >
          <AppIcon name="person-plus" className="text-base"  />
          Registrar Nuevo Usuario
        </button>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-2xl bg-slate-900 text-lime-400 text-xs font-bold shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {data.pending > 0 && tab !== 'pending' && (
        <div className="bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-amber-500/5 border-2 border-amber-400 rounded-3xl p-4 md:p-5 text-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center text-lg font-bold shrink-0 shadow-xs">
              <AppIcon name="person-fill-exclamation"  />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm md:text-base">
                  {data.pending === 1 ? '1 Solicitud de Registro Esperando Autorización' : `${data.pending} Solicitudes de Registro Esperando Autorización`}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-900">
                  ACCIÓN REQUERIDA
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Hay nuevo personal recién registrado (como supervisores, bodega o conductores) esperando tu aprobación para poder entrar al sistema.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTab('pending')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-lime-400 text-xs font-bold transition-all shrink-0 flex items-center gap-2 justify-center shadow-md active:scale-95"
          >
            <AppIcon name="check2-circle" className="text-sm"  />
            Ver y Autorizar Solicitudes ({data.pending}) →
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 p-1 bg-slate-900/5 rounded-2xl w-full md:w-auto md:self-start">
        <button
          onClick={() => setTab('staff')}
          className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            tab === 'staff'
              ? 'bg-slate-900 text-lime-400 shadow-sm'
              : 'text-slate-600 hover:bg-white/70'
          }`}
        >
          Personal Registrado
        </button>
        <button
          onClick={() => setTab('pending')}
          className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2 ${
            tab === 'pending'
              ? 'bg-slate-900 text-lime-400 shadow-sm'
              : 'text-slate-600 hover:bg-white/70'
          }`}
        >
          Solicitudes Pendientes
          {data.pending > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                tab === 'pending' ? 'bg-lime-400 text-slate-900' : 'bg-amber-400 text-slate-900 animate-pulse'
              }`}
            >
              {data.pending}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('rbac')}
          className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 ${
            tab === 'rbac'
              ? 'bg-slate-900 text-lime-400 shadow-sm'
              : 'text-slate-600 hover:bg-white/70'
          }`}
        >
          <AppIcon name="shield-lock" size={13} />
          Matriz RBAC
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 ${
            tab === 'audit'
              ? 'bg-slate-900 text-lime-400 shadow-sm'
              : 'text-slate-600 hover:bg-white/70'
          }`}
        >
          <AppIcon name="journal-check" size={13} />
          Auditoría del Sistema
        </button>
      </div>

      {tab === 'pending' ? (
        <PendingUsersPanel onChanged={load} />
      ) : tab === 'rbac' ? (
        <div className="bg-white/85 rounded-3xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Matriz de Roles, Canales & Capacidades Granulares</h2>
              <p className="text-xs text-slate-500">4 roles Web corporativos + 2 roles exclusivos de App Móvil (bloqueados en login Web).</p>
            </div>
            <TechBadge label="RBAC 2.5.0" color="slate" />
          </div>
          {rbacLoading ? (
            <p className="text-xs text-slate-400 py-8 text-center">Cargando matriz RBAC…</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {rbacRoles.map((r) => (
                <div key={r.value} className="rounded-2xl border border-slate-200 bg-cream/60 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${ROLE_BADGE[r.value] || 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                        {r.label}
                      </span>
                      <p className="text-[11px] font-mono text-slate-400 mt-1">{r.value}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      r.channel === 'mobile_only' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-slate-900 text-lime-400'
                    }`}>
                      {r.channel === 'mobile_only' ? 'Solo Móvil (Flutter)' : 'Consola Web'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{r.description}</p>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">Módulos Habilitados</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(r.modules || []).length > 0 ? r.modules.map((m) => (
                        <span key={m} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono text-slate-700">{m}</span>
                      )) : <span className="text-[10px] text-slate-400">Sin módulos web</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">Capacidades (Gates / WriteGuard)</p>
                    <div className="flex flex-wrap gap-1">
                      {(r.abilities || []).slice(0, 14).map((ab) => (
                        <span key={ab} className="px-1.5 py-0.5 rounded bg-lime-400/20 text-[#3F5600] text-[10px] font-mono font-semibold">{ab}</span>
                      ))}
                      {(r.abilities || []).length > 14 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-mono">+{r.abilities.length - 14} más</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : tab === 'audit' ? (
        <div className="bg-white/85 rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Auditoría Inmutable del Sistema</h2>
              <p className="text-xs text-slate-500">{auditMeta.total || 0} eventos críticos registrados en MySQL</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={auditFilters.search}
                onChange={(e) => setAuditFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
                placeholder="Buscar usuario, acción o modelo…"
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:ring-2 focus:ring-lime-400"
              />
              <select
                value={auditFilters.action}
                onChange={(e) => {
                  const next = { ...auditFilters, action: e.target.value, page: 1 };
                  setAuditFilters(next);
                  loadAudit(next);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:ring-2 focus:ring-lime-400"
              >
                <option value="">Todas las acciones</option>
                {auditActions.map((act) => (
                  <option key={act} value={act}>{act}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => loadAudit()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-lime-400 text-xs font-bold hover:bg-slate-800"
              >
                Filtrar
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-cream text-left text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Entidad</th>
                  <th className="px-4 py-3">Detalle / IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLoading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Cargando bitácora…</td></tr>
                ) : auditLogs.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Sin registros para este filtro.</td></tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-cream/50">
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{formatDate(log.created_at)}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{log.user?.name || 'Sistema'}</p>
                        <p className="text-[10px] text-slate-400">{log.user?.role || 'INTERNAL'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-lime-400 font-mono text-[10px] font-bold">{log.action}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                        {log.model_type}{log.model_id ? ` #${log.model_id}` : ''}
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        {log.new_values && (
                          <p className="text-[10px] font-mono text-slate-600 truncate" title={JSON.stringify(log.new_values)}>
                            {JSON.stringify(log.new_values)}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-400 font-mono">IP: {log.ip_address || '—'}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {auditMeta.pages > 1 && (
            <div className="p-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Página {auditMeta.current_page} de {auditMeta.pages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={auditMeta.current_page <= 1}
                  onClick={() => {
                    const next = { ...auditFilters, page: auditMeta.current_page - 1 };
                    setAuditFilters(next);
                    loadAudit(next);
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={auditMeta.current_page >= auditMeta.pages}
                  onClick={() => {
                    const next = { ...auditFilters, page: auditMeta.current_page + 1 };
                    setAuditFilters(next);
                    loadAudit(next);
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <FreshCard title="Total Personal" value={data.total} subtitle="Usuarios registrados" icon="people" color="slate" />
            <FreshCard title="Activos" value={data.active} subtitle="Con acceso vigente" icon="check-circle-fill" color="lime" />
            <FreshCard
              title="Por Aprobar"
              value={data.pending}
              subtitle={data.pending > 0 ? "¡Requieren autorización!" : "Sin solicitudes"}
              icon="person-exclamation"
              color={data.pending > 0 ? "terracotta" : "slate"}
            />
            <FreshCard title="Inactivos" value={data.inactive} subtitle="Acceso bloqueado" icon="slash-circle" color="slate" />
          </div>

          <div className="bg-white/80 rounded-3xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-3 p-5 border-b border-slate-100">
              <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Tabla de Personal</h2>
              <div className="flex gap-2">
                {[
                  { key: 'all', label: `Todos (${data.users.length})` },
                  { key: 'active', label: `Activos (${data.active})` },
                  ...(data.pending > 0 ? [{ key: 'pending', label: `Pendientes (${data.pending})` }] : []),
                  { key: 'inactive', label: `Inactivos (${data.inactive})` },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      filter === f.key
                        ? 'bg-slate-900 text-lime-400'
                        : 'bg-white/60 text-slate-600 border border-slate-200 hover:bg-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:hidden divide-y divide-slate-100">
              {loading && <p className="p-6 text-center text-xs text-slate-400">Cargando personal…</p>}
              {!loading && visible.length === 0 && (
                <p className="p-6 text-center text-xs text-slate-400">Sin usuarios para este filtro</p>
              )}
              {visible.map((u) => (
                <UserCard
                  key={u.id}
                  u={u}
                  isSelf={u.id === currentUser?.id}
                  onEdit={() => openEdit(u)}
                  onToggle={() => toggleStatus(u)}
                  onEmergencyRevoke={() => openEmergencyRevoke(u)}
                  onAuthorize={() => setTab('pending')}
                />
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-cream">
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Nombre</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Correo</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Rol Asignado</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] text-slate-500">Estado</th>
                    <th className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.15em] text-slate-500">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">Cargando personal…</td>
                    </tr>
                  )}
                  {!loading && visible.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">Sin usuarios para este filtro</td>
                    </tr>
                  )}
                  {visible.map((u) => {
                    const isPending = u.status === 'PENDING';

                    return (
                      <tr key={u.id} className={`border-t border-slate-100 transition-colors ${isPending ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-cream/60'}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isPending ? 'bg-amber-400 text-slate-900' : 'bg-lime-400/30 text-slate-900'
                            }`}>
                              {u.name?.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                              {u.id === currentUser?.id && (
                                <p className="text-[10px] text-lime-600 font-bold uppercase tracking-wider">Tú</p>
                              )}
                              {isPending && (
                                <p className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">Solicitud Pendiente</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 truncate">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-1 rounded-lg text-[10px] font-bold border ${ROLE_BADGE[u.role] || 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                            {u.role_label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              PENDIENTE
                            </span>
                          ) : (
                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold ${
                              u.status === 'REJECTED'
                                ? 'bg-red-50 text-red-700'
                                : u.is_active
                                  ? 'bg-green-500/10 text-green-700'
                                  : 'bg-slate-200 text-slate-500'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                u.status === 'REJECTED' ? 'bg-red-500' : u.is_active ? 'bg-green-500' : 'bg-slate-400'
                              }`} />
                              {u.status === 'REJECTED' ? 'RECHAZADO' : u.is_active ? 'ACTIVO' : 'INACTIVO'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            {isPending ? (
                              <button
                                onClick={() => setTab('pending')}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-lime-400 hover:bg-lime-500 text-slate-900 shadow-sm flex items-center gap-1.5 transition-all"
                              >
                                <AppIcon name="check2-circle" className="text-sm"  />
                                Autorizar
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => openEdit(u)}
                                  className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 text-slate-700 hover:bg-white hover:border-slate-900 transition-all"
                                >
                                  Editar
                                </button>
                                <button
                                  onClick={() => toggleStatus(u)}
                                  disabled={u.id === currentUser?.id}
                                  title={u.id === currentUser?.id ? 'No puedes desactivar tu propia cuenta' : ''}
                                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                                    u.is_active
                                      ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                                      : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                                  }`}
                                >
                                  {u.is_active ? 'Inactivar' : 'Reactivar'}
                                </button>
                                {u.id !== currentUser?.id && u.is_active && (
                                  <button
                                    onClick={() => openEmergencyRevoke(u)}
                                    title="Switch de Emergencia: desactiva usuario y revoca todos sus tokens al instante"
                                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-700 text-white hover:bg-rose-800 transition-all"
                                  >
                                    Revocar (Emergencia)
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title={editing ? `Editar Usuario #${editing.id}` : 'Registrar Nuevo Usuario'}
            footer={
              <>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={submit}
                  disabled={saving || !form.name || !form.email || (!editing && !form.password)}
                  className="px-4 py-2 rounded-xl text-sm bg-slate-900 text-lime-400 font-bold hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {saving ? 'Guardando…' : editing ? 'Guardar Cambios' : 'Registrar Usuario'}
                </button>
              </>
            }
          >
            <form onSubmit={submit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Nombre Completo</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    placeholder="Ej: Juan Perez"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Correo</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    placeholder="usuario@micromaster.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">
                  {editing ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                  placeholder={editing ? 'Dejar vacío para mantener' : 'Mínimo 10 caracteres (mayúscula, minúscula y número)'}
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Rol Asignado</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                >
                  {data.roles.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                {selectedRole && (
                  <div className="mt-2 flex items-start gap-2 text-[11px] text-slate-500">
                    <TechBadge label={`${selectedRole.modules.length} módulos`} color="slate" />
                    <span className="pt-0.5">
                      Acceso: {selectedRole.modules.length ? selectedRole.modules.join(', ') : 'sin módulos completos'}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Teléfono</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    placeholder="+57 300 000 0000"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Vehículo (conductores)</label>
                  <input
                    type="text"
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-lime-400 outline-none"
                    placeholder="ABC-123"
                  />
                </div>
              </div>
            </form>
          </Modal>

          <Modal
            isOpen={!!revokeTarget}
            onClose={() => !revoking && setRevokeTarget(null)}
            title={`Switch de Emergencia · ${revokeTarget?.name || ''}`}
            footer={
              <>
                <button
                  onClick={() => setRevokeTarget(null)}
                  disabled={revoking}
                  className="px-4 py-2 rounded-xl text-sm border border-slate-200 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmEmergencyRevoke}
                  disabled={revoking}
                  className="px-4 py-2 rounded-xl text-sm bg-rose-700 text-white font-bold hover:bg-rose-800 disabled:opacity-40"
                >
                  {revoking ? 'Revocando sesiones…' : 'Suspender y Revocar Tokens'}
                </button>
              </>
            }
          >
            <div className="space-y-3 text-sm text-slate-700">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                Esta acción desactiva inmediatamente la cuenta de <strong>{revokeTarget?.name}</strong> ({revokeTarget?.email}) y destruye el 100% de sus tokens activos (Web y App Móvil).
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-500 mb-1 block">Motivo para Auditoría (Opcional)</label>
                <input
                  type="text"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Ej: Robo de teléfono corporativo / desvinculación inmediata"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>
          </Modal>
        </>
      )}
    </div>
  );
}

function UserCard({ u, isSelf, onEdit, onToggle, onEmergencyRevoke, onAuthorize }) {
  const isPending = u.status === 'PENDING';

  return (
    <div className={`p-4 ${isPending ? 'bg-amber-50/50' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
          isPending ? 'bg-amber-400 text-slate-900' : 'bg-lime-400/30 text-slate-900'
        }`}>
          {u.name?.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 truncate">
            {u.name} {isSelf && <span className="text-[10px] text-lime-600 uppercase">· Tú</span>}
          </p>
          <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${ROLE_BADGE[u.role] || 'bg-slate-100 text-slate-700 border-slate-300'}`}>
              {u.role_label}
            </span>
            {isPending ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                PENDIENTE
              </span>
            ) : (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                u.status === 'REJECTED'
                  ? 'bg-red-50 text-red-700'
                  : u.is_active
                    ? 'bg-green-500/10 text-green-700'
                    : 'bg-slate-200 text-slate-500'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  u.status === 'REJECTED' ? 'bg-red-500' : u.is_active ? 'bg-green-500' : 'bg-slate-400'
                }`} />
                {u.status === 'REJECTED' ? 'RECHAZADO' : u.is_active ? 'ACTIVO' : 'INACTIVO'}
              </span>
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">Último acceso: {formatDate(u.last_login_at)}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {isPending ? (
              <button
                onClick={onAuthorize}
                className="flex-1 px-3 py-2 rounded-xl text-xs font-bold bg-lime-400 hover:bg-lime-500 text-slate-900 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <AppIcon name="check2-circle" className="text-sm"  />
                Autorizar Acceso
              </button>
            ) : (
              <>
                <button
                  onClick={onEdit}
                  className="flex-1 px-3 py-2 rounded-xl text-[11px] font-bold border border-slate-200 text-slate-700 hover:border-slate-900"
                >
                  Editar
                </button>
                <button
                  onClick={onToggle}
                  disabled={isSelf}
                  className={`flex-1 px-3 py-2 rounded-xl text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed ${
                    u.is_active
                      ? 'bg-red-50 text-red-600 border border-red-200'
                      : 'bg-green-50 text-green-700 border border-green-200'
                  }`}
                >
                  {u.is_active ? 'Inactivar' : 'Reactivar'}
                </button>
                {!isSelf && u.is_active && (
                  <button
                    onClick={onEmergencyRevoke}
                    className="w-full px-3 py-2 rounded-xl text-[11px] font-bold bg-rose-700 text-white"
                  >
                    Suspender / Revocar Acceso (Emergencia)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

## 5. Utilidades

### frontend/src/utils/currencyFormatter.js

```javascript
export function formatCOP(value, withCode = false) {
  if (value == null || isNaN(value)) return withCode ? '$ 0 COP' : '$ 0';
  const num = Math.round(Number(value));
  const formatted = num.toLocaleString('es-CO');
  return withCode ? `$ ${formatted} COP` : `$ ${formatted}`;
}

export function formatUnitCOP(value, unit = 'kg') {
  if (value == null || isNaN(value)) return `$ 0 / ${unit}`;
  const num = Math.round(Number(value));
  return `$ ${num.toLocaleString('es-CO')} / ${unit}`;
}
```

### frontend/src/utils/dateFormatter.js

```javascript
export function formatHumanDate(dateStr) {
  if (!dateStr) return '';
  try {
    const raw = String(dateStr).trim();
    const dateOnlyMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T00:00:00(?:\.\d+)?Z?$)/i);
    const d = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(raw);

    if (Number.isNaN(d.getTime())) {
      return raw.split('T')[0];
    }

    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch (e) {
    return String(dateStr).split('T')[0];
  }
}
```

