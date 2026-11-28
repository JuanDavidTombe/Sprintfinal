# MicroMaster — Auditoría 360° App Móvil (Expo / React Native)

Generado: 2026-11-23T13:21:50.147Z

## 1. Árbol de Directorios Completo (`MicromasterMovil/`)

```text
MicromasterMovil/
├── .claude/
│   └── settings.json
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
├── src/
│   ├── app/
│   │   ├── (tabs)/
│   │   │   ├── orders_delivery/
│   │   │   │   ├── _layout.tsx
│   │   │   │   ├── [id].tsx
│   │   │   │   └── index.tsx
│   │   │   ├── _layout.tsx
│   │   │   ├── approvals.tsx
│   │   │   ├── critical_alerts.tsx
│   │   │   ├── index.tsx
│   │   │   ├── profile.tsx
│   │   │   └── settings.tsx
│   │   ├── warehouse/
│   │   │   ├── audit-select.tsx
│   │   │   ├── audit.tsx
│   │   │   └── picking.tsx
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   └── login.tsx
│   ├── components/
│   │   ├── AppButton.tsx
│   │   ├── Card.tsx
│   │   ├── CustomNumpad.tsx
│   │   ├── EmptyState.tsx
│   │   ├── RoleGate.tsx
│   │   ├── Screen.tsx
│   │   ├── ScreenHeader.tsx
│   │   ├── SignaturePadModal.tsx
│   │   ├── SosModal.tsx
│   │   ├── SplashScreenController.tsx
│   │   ├── StatusPill.tsx
│   │   └── TextField.tsx
│   ├── constants/
│   │   ├── roles.ts
│   │   └── theme.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── services/
│   │   ├── admin.service.ts
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── dashboard.service.ts
│   │   ├── delivery.service.ts
│   │   ├── offline.service.ts
│   │   ├── stock.service.ts
│   │   ├── storage.ts
│   │   └── warehouse.service.ts
│   ├── types/
│   │   └── models.ts
│   └── utils/
│       ├── errors.ts
│       ├── format.ts
│       └── payload.ts
├── .env.example
├── .gitignore
├── .npmrc
├── AGENTS.md
├── app.json
├── eslint.config.js
├── expo-env.d.ts
├── LICENSE
├── package.json
└── tsconfig.json
```

## 2. Configuración Base (`package.json`, `app.json`, `tsconfig.json`, `eslint.config.js`, `.env.example`)

### MicromasterMovil/package.json

```json
{
  "name": "micromastermovil",
  "version": "1.0.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "start:tunnel": "expo start --tunnel ngrok",
    "start:lan": "expo start --host lan",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "lint": "expo lint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@expo/vector-icons": "^15.0.2",
    "@react-native-async-storage/async-storage": "2.2.0",
    "axios": "^1.20.0",
    "expo": "^58.0.0",
    "expo-camera": "~58.0.12",
    "expo-constants": "~58.0.13",
    "expo-font": "~58.0.10",
    "expo-haptics": "~58.0.7",
    "expo-image-picker": "~58.0.10",
    "expo-linking": "~58.0.14",
    "expo-location": "~58.0.19",
    "expo-router": "~58.0.26",
    "expo-splash-screen": "~58.0.11",
    "expo-status-bar": "~58.0.4",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-native": "0.88.0",
    "react-native-safe-area-context": "~5.10.1",
    "react-native-screens": "~4.30.0",
    "react-native-svg": "15.16.0"
  },
  "devDependencies": {
    "@expo/ngrok": "^4.1.3",
    "@types/react": "~19.3.0",
    "eslint": "^9.0.0",
    "eslint-config-expo": "~58.0.4",
    "typescript": "~6.0.3"
  },
  "private": true
}
```

### MicromasterMovil/app.json

```json
{
  "expo": {
    "name": "MicroMaster",
    "slug": "MicromasterMovil",
    "version": "1.0.0",
    "scheme": "micromaster",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "dark",
    "backgroundColor": "#0B1220",
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.micromaster.movil"
    },
    "android": {
      "package": "com.micromaster.movil",
      "adaptiveIcon": {
        "backgroundColor": "#0B1220",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "bundler": "metro",
      "favicon": "./assets/favicon.png"
    },
    "experiments": {
      "typedRoutes": true
    },
    "extra": {
      "apiBaseUrl": "http://10.0.2.2:8000/api"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/splash-icon.png",
          "resizeMode": "contain",
          "backgroundColor": "#0B1220"
        }
      ],
      "expo-font"
    ]
  }
}
```

### MicromasterMovil/tsconfig.json

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

### MicromasterMovil/eslint.config.js

```javascript
// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  }
]);
```

### MicromasterMovil/.env.example

```text
# Backend Laravel de MicroMaster Web (D:\Sprint\Micromaster\backend)
# Rutas reales: /api/auth/login, /api/dashboard, /api/delivery/orders...
# Copia este archivo a .env y ajusta la IP de tu PC.
#
# Equipo físico (Expo Go): http://TU_IP_LOCAL:8000/api
#   - Windows: ipconfig → IPv4 (ej. 192.168.1.10)
#   - macOS:   ipconfig getifaddr en0
# Emulador Android: http://10.0.2.2:8000/api
# Emulador iOS:     http://localhost:8000/api
EXPO_PUBLIC_API_URL=http://192.168.1.100:8000/api
```

## 3. Tipos, Constantes y Contexto

### MicromasterMovil/src/types/models.ts

```typescript
export interface RolePermissions {
  modules?: string[];
  read_modules?: string[];
  can?: string[];
}

export type UserRole =
  | 'ADMINISTRADOR'
  | 'SUPERVISOR_LOGISTICO'
  | 'SUPERVISOR_PRODUCCION'
  | 'CONTADOR'
  | 'OPERARIO_BODEGA'
  | 'TRANSPORTISTA';

export interface User {
  id: number | string;
  name: string;
  email: string;
  role?: UserRole | string;
  role_label?: string;
  role_permissions?: RolePermissions;
  identity_document?: string;
  employee_code?: string;
  phone?: string;
  vehicle?: string | null;
  photo_url?: string | null;
  status?: string;
  is_active?: boolean;
}

export interface LoginResponse {
  token?: string;
  user?: User;
}

export interface Kpis {
  pending_orders?: number;
  completed_orders?: number;
  critical_batches?: number;
  warning_batches?: number;
  optimal_batches?: number;
  total_batches?: number;
  total_ingredients?: number;
  total_recipes?: number;
  total_inventory_kg?: number;
  total_inventory_value?: number;
  total_waste_kg?: number;
  total_revenue?: number;
  total_collected?: number;
}

export interface Order {
  id: number | string;
  destination?: string;
  client_name?: string;
  status?: string;
  status_label?: string;
  payment_status?: string;
  payment_status_label?: string;
  amount?: number | string;
  created_at?: string;
}

export interface DashboardFefoEntry {
  type: string;
  count: number;
  color: string;
}

export interface DashboardPayload {
  user?: {
    role?: string;
    role_label?: string;
    modules?: string[];
  };
  kpis?: Kpis;
  alerts?: {
    expiring_this_week?: StockBatch[];
  };
  fefo_matrix?: DashboardFefoEntry[];
}

export interface RouteStop {
  order_id: number;
  client_name?: string | null;
  destination?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status?: string;
  payment_status?: string;
  amount: number | string;
}

export interface DeliveryRoute {
  id: number;
  route_code: string;
  delivery_zone?: string | null;
  destination?: string | null;
  origin_label?: string | null;
  origin_lat?: number | null;
  origin_lng?: number | null;
  status: 'pending' | 'in_progress' | 'completed' | string;
  status_label?: string;
  scheduled_date?: string | null;
  distance_km?: number | null;
  duration_min?: number | null;
  progress?: number;
  stops_count?: number;
  delivered_count?: number;
  stops?: RouteStop[];
  open_incidents?: number;
  driver?: {
    id: number;
    name?: string;
    phone?: string | null;
    vehicle?: string | null;
  } | null;
}

export interface RouteSummary {
  total?: number;
  active?: number;
  pending?: number;
  completed?: number;
  open_incidents?: number;
}

export interface OrderRouteRef {
  id: number;
  route_code?: string;
  delivery_zone?: string | null;
  destination?: string | null;
}

export interface OrderClientRef {
  id: number;
  business_name?: string | null;
  phone_whatsapp?: string | null;
  delivery_zone?: string | null;
  address?: string | null;
}

export interface DeliveryOrderItem {
  id: number | string;
  order_item_id?: number;
  ingredient_id?: number;
  name: string;
  quantity: number;
  quantity_ordered?: number;
  quantity_dispatched?: number;
  quantity_delivered?: number;
  unit: string;
  unit_price: number;
  total_price: number;
  subtotal?: number;
  ingredient?: {
    id: number;
    name: string;
    sku?: string | null;
    unit?: string | null;
  } | null;
  rejected_quantity?: number;
  rejection_reason?: string;
  confirmed?: boolean;
}

export interface DeliveryOrder {
  id: number;
  order_number?: string;
  route_id?: number | null;
  driver_id?: number | null;
  client_id?: number | null;
  client_name?: string | null;
  destination?: string | null;
  delivery_zone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status?: string;
  status_label?: string;
  payment_method?: PaymentMethod | null;
  payment_status?: string;
  payment_status_label?: string;
  amount?: number | string;
  original_amount?: number | string;
  adjusted_amount?: number | string;
  received_amount?: number | string | null;
  change_due?: number | string | null;
  bank_reference?: string | null;
  route?: OrderRouteRef | null;
  client?: OrderClientRef | null;
  items?: DeliveryOrderItem[];
  pod_photo_uri?: string | null;
  pod_photo_url?: string | null;
  transfer_receipt_uri?: string | null;
  transfer_proof_url?: string | null;
  signature_base64?: string | null;
  signature_url?: string | null;
  signature_captured?: boolean | null;
}

export type PaymentMethod = 'cash' | 'qr' | 'transfer' | 'credit';

export type IncidentType =
  | 'SOS_ALERT'
  | 'DAMAGED_GOODS'
  | 'CLIENT_REJECTED'
  | 'DELAY'
  | 'NO_SHOW'
  | 'WRONG_ADDRESS'
  | 'TRAFFIC'
  | 'CLIENT_NOT_FOUND'
  | 'VEHICLE_BREAKDOWN'
  | 'OTHER';

export interface DeliveryIncident {
  id: number;
  order_id?: number | null;
  route_id?: number | null;
  driver_id?: number | null;
  type?: IncidentType | string;
  type_label?: string;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status?: 'OPEN' | 'RESOLVED' | string;
  status_label?: string;
  severity?: string;
  reported_at?: string | null;
}

export interface IncidentSummary {
  total?: number;
  open?: number;
  resolved?: number;
}

export type BatchStatus = 'optimal' | 'warning' | 'critical';

export interface StockIngredient {
  id: number;
  name: string;
  unit?: string | null;
  cost_per_unit?: number | string;
}

export interface StockBatch {
  id: number;
  ingredient_id: number;
  batch_code: string;
  supplier_name?: string | null;
  qr_code_hash?: string | null;
  quantity: number | string;
  initial_quantity?: number | string;
  expiration_date: string;
  status?: BatchStatus | string;
  status_color?: string;
  days_to_expire?: number;
  remaining_percentage?: number;
  received_at?: string | null;
  ingredient?: StockIngredient | null;
}

export interface StockSummary {
  total?: number;
  optimal?: number;
  warning?: number;
  critical?: number;
  total_quantity?: number;
  suppliers?: number;
}

export interface StockPageMeta {
  total?: number;
  current_page?: number;
  pages?: number;
}

export interface StockAlerts {
  critical_count?: number;
  warning_count?: number;
  critical_batches?: StockBatch[];
  warning_batches?: StockBatch[];
}

export interface StockEntryPayload {
  ingredient_id: number;
  batch_code: string;
  supplier_name?: string;
  quantity: number;
  expiration_date: string;
}
```

### MicromasterMovil/src/constants/roles.ts

```typescript
import type { RolePermissions, User } from '@/types/models';

export const MODULE_IDS = {
  dashboard: 'dashboard',
  inventory: 'inventory_stock',
  orders: 'orders_delivery',
  recipes: 'recipes_production',
  reports: 'reports_simulations',
  administration: 'administration',
} as const;

export type ModuleId = (typeof MODULE_IDS)[keyof typeof MODULE_IDS];

export const MOBILE_ALLOWED_ROLES = [
  'ADMINISTRADOR',
  'OPERARIO_BODEGA',
  'TRANSPORTISTA',
] as const;

export type MobileAllowedRole = (typeof MOBILE_ALLOWED_ROLES)[number];

export function isMobileAllowedRole(role?: string | null): boolean {
  if (!role) return false;
  return (MOBILE_ALLOWED_ROLES as readonly string[]).includes(role);
}

const FALLBACK_PERMISSIONS: Record<string, RolePermissions> = {
  ADMINISTRADOR: {
    modules: [
      MODULE_IDS.dashboard,
      MODULE_IDS.inventory,
      MODULE_IDS.recipes,
      MODULE_IDS.orders,
      MODULE_IDS.reports,
      MODULE_IDS.administration,
    ],
    read_modules: [],
    can: ['create', 'read', 'update', 'delete', 'download'],
  },
  SUPERVISOR_LOGISTICO: {
    modules: [MODULE_IDS.inventory, MODULE_IDS.orders],
    read_modules: [MODULE_IDS.reports],
    can: ['create', 'read', 'update', 'delete'],
  },
  SUPERVISOR_PRODUCCION: {
    modules: [MODULE_IDS.recipes],
    read_modules: [MODULE_IDS.inventory],
    can: ['create', 'read', 'update', 'delete'],
  },
  CONTADOR: {
    modules: [MODULE_IDS.reports],
    read_modules: [MODULE_IDS.orders],
    can: ['read', 'download'],
  },
  OPERARIO_BODEGA: {
    modules: [MODULE_IDS.inventory],
    read_modules: [],
    can: ['create', 'read', 'update'],
  },
  TRANSPORTISTA: {
    modules: [MODULE_IDS.orders],
    read_modules: [],
    can: ['create', 'read', 'update'],
  },
};

export function getRolePermissions(user: User | null): RolePermissions {
  const remote = user?.role_permissions;
  if (remote && ((remote.modules?.length ?? 0) > 0 || (remote.read_modules?.length ?? 0) > 0)) {
    return remote;
  }
  return FALLBACK_PERMISSIONS[user?.role ?? ''] ?? { modules: [], read_modules: [], can: [] };
}

export function canReadModule(user: User | null, moduleId: string): boolean {
  const perms = getRolePermissions(user);
  return (
    (perms.modules?.includes(moduleId) ?? false) ||
    (perms.read_modules?.includes(moduleId) ?? false)
  );
}

export function canWriteModule(user: User | null, moduleId: string): boolean {
  const perms = getRolePermissions(user);
  return (perms.modules?.includes(moduleId) ?? false) && (perms.can?.includes('create') ?? false);
}

export function isDriver(user: User | null): boolean {
  return user?.role === 'TRANSPORTISTA';
}

export function isWarehouseOperator(user: User | null): boolean {
  return user?.role === 'OPERARIO_BODEGA';
}

export function isLogistics(user: User | null): boolean {
  return user?.role === 'OPERARIO_BODEGA';
}

export function isAdmin(user: User | null): boolean {
  return user?.role === 'ADMINISTRADOR';
}

const ROLE_LABELS: Record<string, string> = {
  ADMINISTRADOR: 'Administrador',
  SUPERVISOR_LOGISTICO: 'Supervisor Logístico',
  SUPERVISOR_PRODUCCION: 'Supervisor de Producción',
  CONTADOR: 'Contador',
  OPERARIO_BODEGA: 'Operario de Bodega',
  TRANSPORTISTA: 'Conductor',
};

export function roleLabel(role?: string): string {
  return (role && ROLE_LABELS[role]) ?? 'Operador';
}
```

### MicromasterMovil/src/constants/theme.ts

```typescript
import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  background: '#0B1220',
  surface: '#121C2E',
  surfaceAlt: '#182540',
  border: '#22314C',
  primary: '#10B981',
  primaryPressed: '#059669',
  primarySoft: 'rgba(16, 185, 129, 0.16)',
  text: '#E8EEF9',
  textMuted: '#8FA1BC',
  onPrimary: '#04150F',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.14)',
  warning: '#FBBF24',
  info: '#60A5FA',
  success: '#34D399',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const softShadow: ViewStyle = {
  shadowColor: '#000000',
  shadowOpacity: 0.35,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: Platform.OS === 'android' ? 6 : 0,
};

export const typography = {
  title: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '500' as const, color: colors.textMuted },
  label: { fontSize: 13, fontWeight: '600' as const, color: colors.textMuted },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.text },
} as const;
```

### MicromasterMovil/src/context/AuthContext.tsx

```tsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { isMobileAllowedRole } from '@/constants/roles';
import { initApiBaseUrl, isApiFailure, setUnauthorizedHandler } from '@/services/api';
import { authService } from '@/services/auth.service';
import { clearSessionStorage, tokenStorage, userStorage } from '@/services/storage';
import type { User } from '@/types/models';
import { pickToken, pickUser } from '@/utils/payload';

interface AuthContextValue {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useSession(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useSession debe usarse dentro de <SessionProvider />');
  }
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.me();
      const fresh = pickUser(data);
      if (fresh) {
        if (!isMobileAllowedRole(fresh.role)) {
          await clearSessionStorage();
          setUser(null);
          return;
        }
        setUser(fresh);
        await userStorage.set(fresh);
      }
    } catch (err) {
      if (isApiFailure(err) && (err.status === 401 || err.status === 403)) {
        await clearSessionStorage();
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    setUnauthorizedHandler(() => {
      if (!cancelled) setUser(null);
    });

    (async () => {
      try {
        await initApiBaseUrl();
        const [token, cachedUser] = await Promise.all([tokenStorage.get(), userStorage.get()]);
        if (cancelled) return;
        if (!token) {
          setUser(null);
          return;
        }
        if (cachedUser && !isMobileAllowedRole(cachedUser.role)) {
          await clearSessionStorage();
          setUser(null);
          return;
        }
        setUser(cachedUser);
        await refreshUser();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, [refreshUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await authService.login(email, password);
    const token = pickToken(data);
    if (!token) {
      throw new Error('La respuesta del servidor no incluye un token de acceso.');
    }

    await tokenStorage.set(token);

    let nextUser = pickUser(data);
    if (!nextUser) {
      const meResponse = await authService.me();
      nextUser = pickUser(meResponse.data);
    }

    if (!nextUser) {
      await clearSessionStorage();
      setUser(null);
      throw new Error('No se pudo obtener el perfil del usuario autenticado.');
    }

    if (!isMobileAllowedRole(nextUser.role)) {
      await authService.logout().catch(() => undefined);
      await clearSessionStorage();
      setUser(null);
      throw new Error('Tu rol opera exclusivamente en la plataforma Web de MicroMaster.');
    }

    await userStorage.set(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
    }
    await clearSessionStorage();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      isAuthenticated: !!user,
      user,
      signIn,
      signOut,
      refreshUser,
    }),
    [isLoading, user, signIn, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```

## 4. Servicios (API, Auth, Admin, Bodega, Entregas y Offline)

### MicromasterMovil/src/services/admin.service.ts

```typescript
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
```

### MicromasterMovil/src/services/api.ts

```typescript
import {
  AxiosError,
  create,
  isAxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import Constants from 'expo-constants';

import { clearSessionStorage, serverUrlStorage, tokenStorage } from '@/services/storage';

const FALLBACK_BASE_URL = 'http://10.0.2.2:8000/api';

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/$/, '');
}

function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv && fromEnv.length > 0) {
    return normalizeUrl(fromEnv);
  }

  const fromConfig = Constants.expoConfig?.extra?.apiBaseUrl;
  if (typeof fromConfig === 'string' && fromConfig.trim().length > 0) {
    return normalizeUrl(fromConfig);
  }

  return FALLBACK_BASE_URL;
}

export const API_BASE_URL = resolveBaseUrl();

export function getDefaultApiBaseUrl(): string {
  return API_BASE_URL;
}

export interface ApiFailure {
  status: number;
  message: string;
  errors: Record<string, string[]>;
  raw: unknown;
}

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function extractLaravelMessage(data: unknown): string {
  if (!data || typeof data !== 'object') return '';
  const record = data as Record<string, unknown>;
  if (typeof record.message === 'string') return record.message;
  if (typeof record.error === 'string') return record.error;
  const firstError = Object.values(record.errors ?? {})[0];
  if (Array.isArray(firstError) && typeof firstError[0] === 'string') return firstError[0];
  return '';
}

function buildFailure(error: AxiosError<unknown>): ApiFailure {
  const status = error.response?.status ?? 0;
  const data = error.response?.data;
  const targetBase = error.config?.baseURL ?? API_BASE_URL;
  const message =
    extractLaravelMessage(data) ||
    (status === 0
      ? `No hay conexión con el servidor (${targetBase}). Verifica que el dispositivo esté en la misma red o ajusta la URL.`
      : error.message);

  const errors =
    data && typeof data === 'object' && (data as Record<string, unknown>).errors
      ? ((data as Record<string, Record<string, string[]>>).errors ?? {})
      : {};

  return { status, message, errors, raw: data };
}

export const api: AxiosInstance = create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Client-App': 'mobile',
  },
});

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const customUrl = await serverUrlStorage.get();
  config.baseURL = customUrl && customUrl.trim().length > 0 ? normalizeUrl(customUrl) : API_BASE_URL;

  const token = await tokenStorage.get();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  config.headers.set('X-Client-App', 'mobile');

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.set('Content-Type', 'multipart/form-data');
    config.transformRequest = (data) => data;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<unknown>) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      await clearSessionStorage();
      unauthorizedHandler?.();
    }
    return Promise.reject(buildFailure(error));
  },
);

export function isApiFailure(value: unknown): value is ApiFailure {
  return typeof value === 'object' && value !== null && 'status' in value && 'message' in value;
}

const probe: AxiosInstance = create({
  timeout: 8000,
  headers: { Accept: 'text/html, application/json', 'X-Client-App': 'mobile' },
});

export interface PingResult {
  ok: boolean;
  message: string;
}

export async function initApiBaseUrl(): Promise<string> {
  const active = await getActiveApiBaseUrl();
  api.defaults.baseURL = active;
  return active;
}

export async function getActiveApiBaseUrl(): Promise<string> {
  const custom = await serverUrlStorage.get();
  return custom && custom.trim().length > 0 ? normalizeUrl(custom) : API_BASE_URL;
}

export async function setCustomApiBaseUrl(newUrl: string): Promise<void> {
  const clean = normalizeUrl(newUrl);
  await serverUrlStorage.set(clean);
  api.defaults.baseURL = clean;
}

export async function resetCustomApiBaseUrl(): Promise<void> {
  await serverUrlStorage.clear();
  api.defaults.baseURL = API_BASE_URL;
}

export async function pingBackend(overrideUrl?: string): Promise<PingResult> {
  const target = normalizeUrl(overrideUrl ?? (await getActiveApiBaseUrl()));
  const origin = target.replace(/\/api(\/.*)?$/, '');

  try {
    await probe.get(`${origin}/`);
    return { ok: true, message: `Conexión exitosa con ${target}` };
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      return {
        ok: true,
        message: `Servidor respondió en ${target} (HTTP ${error.response.status}).`,
      };
    }
    return {
      ok: false,
      message: `Sin respuesta en ${target}.`,
    };
  }
}
```

### MicromasterMovil/src/services/auth.service.ts

```typescript
import { api } from '@/services/api';
import type { LoginResponse } from '@/types/models';

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }),

  me: () => api.get<unknown>('/auth/me'),

  logout: () => api.post<void>('/auth/logout'),
};
```

### MicromasterMovil/src/services/dashboard.service.ts

```typescript
import { api } from '@/services/api';
import type {
  DashboardPayload,
  DeliveryIncident,
  DeliveryOrder,
  DeliveryRoute,
  IncidentSummary,
  Kpis,
  RouteSummary,
} from '@/types/models';
import { pickCollection, pickObject } from '@/utils/payload';

export const dashboardService = {
  getSummary: () => api.get<DashboardPayload>('/dashboard'),

  getDeliveryOrders: () => api.get<{ orders: DeliveryOrder[] }>('/delivery/orders'),

  getRoutes: () => api.get<{ routes: DeliveryRoute[]; summary: RouteSummary }>('/delivery/routes'),

  getIncidents: () =>
    api.get<{ incidents: DeliveryIncident[]; summary: IncidentSummary }>('/delivery/incidents'),

  async fetchDashboard(): Promise<DashboardPayload> {
    const { data } = await api.get<DashboardPayload>('/dashboard');
    return data ?? {};
  },

  async fetchKpis(): Promise<Kpis> {
    const { data } = await api.get('/dashboard');
    return (pickObject(data, 'kpis') ?? {}) as unknown as Kpis;
  },

  async fetchRoutesSummary(): Promise<RouteSummary> {
    const { data } = await api.get('/delivery/routes');
    return (pickObject(data, 'summary') ?? {}) as unknown as RouteSummary;
  },
};

export function pickDashboardKpis(data: unknown): Kpis {
  return (pickObject(data, 'kpis') ?? {}) as unknown as Kpis;
}

export function pickOrderCollection(data: unknown): DeliveryOrder[] {
  return pickCollection(data, 'orders') as DeliveryOrder[];
}

export type { Kpis, DeliveryOrder as Order };
```

### MicromasterMovil/src/services/delivery.service.ts

```typescript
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
```

### MicromasterMovil/src/services/offline.service.ts

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

import { isApiFailure } from '@/services/api';
import { deliveryService, type DeliveryReturnInput } from '@/services/delivery.service';
import type {
  DeliveryOrder,
  DeliveryOrderItem,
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
      raw?.name ?? raw?.ingredient?.name ?? raw?.product_name ?? `Producto #${index + 1}`,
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
  const rawItems = Array.isArray(raw?.items) ? raw.items : [];
  const items = rawItems.map((it: any, index: number) => normalizeOrderItem(it, raw?.id ?? 0, index));

  return {
    id: Number(raw?.id),
    order_number: raw?.order_number ?? (raw?.id ? `PED-${raw.id}` : undefined),
    route_id: raw?.route_id != null ? Number(raw.route_id) : null,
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
```

### MicromasterMovil/src/services/stock.service.ts

```typescript
import { api } from '@/services/api';
import type {
  StockAlerts,
  StockBatch,
  StockEntryPayload,
  StockIngredient,
  StockPageMeta,
  StockSummary,
} from '@/types/models';
import { pickCollection, pickObject } from '@/utils/payload';

function unwrap<T>(data: unknown, key: string): T {
  const found = pickObject(data, key);
  if (!found) throw new Error('La respuesta del servidor no incluye los datos esperados.');
  return found as unknown as T;
}

export const stockService = {
  async getBatches(params?: { search?: string; page?: number; status?: string }): Promise<{
    batches: StockBatch[];
    meta: StockPageMeta;
    summary: StockSummary;
  }> {
    const { data } = await api.get('/stock/batches', { params });
    return {
      batches: pickCollection(data, 'batches') as StockBatch[],
      meta: (pickObject(data, 'meta') ?? {}) as unknown as StockPageMeta,
      summary: (pickObject(data, 'summary') ?? {}) as unknown as StockSummary,
    };
  },

  async getAlerts(): Promise<StockAlerts> {
    const { data } = await api.get('/stock/alerts');
    return data as StockAlerts;
  },

  async getIngredients(): Promise<StockIngredient[]> {
    const { data } = await api.get('/stock/ingredients');
    return pickCollection(data, 'ingredients') as StockIngredient[];
  },

  async registerEntry(payload: StockEntryPayload): Promise<StockBatch> {
    const { data } = await api.post('/stock/entry', payload);
    return unwrap<StockBatch>(data, 'batch');
  },

  async registerExit(batchId: number, quantity: number): Promise<StockBatch> {
    const { data } = await api.post('/stock/exit', { batch_id: batchId, quantity });
    return unwrap<StockBatch>(data, 'batch');
  },

  async registerQrScan(payload: StockEntryPayload & { qr_code_hash: string }): Promise<StockBatch> {
    const { data } = await api.post('/stock/qr-scan', payload);
    return unwrap<StockBatch>(data, 'batch');
  },
};
```

### MicromasterMovil/src/services/storage.ts

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { User } from '@/types/models';

export const STORAGE_KEYS = {
  token: '@micromaster/auth/token',
  user: '@micromaster/auth/user',
  settings: '@micromaster/settings',
} as const;

function createStringStorage(key: string) {
  return {
    get: (): Promise<string | null> => AsyncStorage.getItem(key),
    set: (value: string): Promise<void> => AsyncStorage.setItem(key, value),
    clear: (): Promise<void> => AsyncStorage.removeItem(key),
  };
}

export const tokenStorage = createStringStorage(STORAGE_KEYS.token);
export const serverUrlStorage = createStringStorage('@micromaster/settings/server_url');

export const userStorage = {
  get: async (): Promise<User | null> => {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
  set: (user: User): Promise<void> => AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user)),
  clear: (): Promise<void> => AsyncStorage.removeItem(STORAGE_KEYS.user),
};

export async function clearSessionStorage(): Promise<void> {
  await Promise.all([tokenStorage.clear(), userStorage.clear()]);
}
```

### MicromasterMovil/src/services/warehouse.service.ts

```typescript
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
```

## 5. Pantallas y Enrutamiento (Expo Router)

### MicromasterMovil/src/app/_layout.tsx

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SplashScreenController } from '@/components/SplashScreenController';
import { colors } from '@/constants/theme';
import { SessionProvider } from '@/context/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <SplashScreenController />
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="warehouse/picking" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="warehouse/audit-select" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="warehouse/audit" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
```

### MicromasterMovil/src/app/(tabs)/_layout.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import { isAdmin, isMobileAllowedRole, isWarehouseOperator } from '@/constants/roles';
import { colors } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';

export default function TabLayout() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return null;
  }

  if (!user || !isMobileAllowedRole(user.role)) {
    return <Redirect href="/login" />;
  }

  const isAdministrator = isAdmin(user);
  const isWarehouse = isWarehouseOperator(user);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isAdministrator ? 'Finanzas' : isWarehouse ? 'Bodega' : 'Ruta',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={
                isAdministrator
                  ? focused
                    ? 'cash'
                    : 'cash-outline'
                  : isWarehouse
                    ? focused
                      ? 'cube'
                      : 'cube-outline'
                    : focused
                      ? 'navigate-circle'
                      : 'navigate-circle-outline'
              }
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="approvals"
        options={{
          title: 'Aprobaciones',
          href: isAdministrator ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'}
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="critical_alerts"
        options={{
          title: 'Alertas',
          href: isAdministrator ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={focused ? 'warning' : 'warning-outline'}
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="orders_delivery"
        options={{
          title: 'Entregas',
          href: null,
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={String(color)} name={focused ? 'settings' : 'settings-outline'} size={22} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={String(color)} name={focused ? 'person' : 'person-outline'} size={22} />
          ),
        }}
      />
    </Tabs>
  );
}
```

### MicromasterMovil/src/app/(tabs)/approvals.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing } from '@/constants/theme';
import { adminService, type ApprovalItem } from '@/services/admin.service';
import { getApiErrorMessage } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

type FilterType = 'PENDING' | 'APPROVED' | 'REJECTED' | 'all';

export default function ApprovalsScreen() {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [filter, setFilter] = useState<FilterType>('PENDING');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadApprovals = useCallback(async () => {
    try {
      const data = await adminService.getApprovals(filter);
      setError(null);
      setApprovals(data.approvals);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    let active = true;
    adminService
      .getApprovals(filter)
      .then((data) => {
        if (!active) return;
        setError(null);
        setApprovals(data.approvals);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filter]);

  const handleSelectFilter = (next: FilterType) => {
    setError(null);
    setLoading(true);
    setFilter(next);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadApprovals();
  }, [loadApprovals]);

  const handleAction = (item: ApprovalItem, action: 'approve' | 'reject') => {
    const itemId = String(item.id);
    const actionLabel = action === 'approve' ? 'Autorizar' : 'Rechazar';
    const isUserReg = item.event_type === 'USER_REGISTRATION';
    const msg = isUserReg
      ? `¿Confirmas ${action === 'approve' ? 'habilitar el acceso a planta' : 'rechazar el registro'} de ${item.requester_name} (${item.requester_role})?`
      : `Estás a punto de ${action === 'approve' ? 'autorizar' : 'rechazar'} la solicitud de ${item.requester_name} por valor de ${formatMoney(item.amount)}.`;

    Alert.alert(
      `¿${actionLabel} Solicitud?`,
      msg,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: actionLabel,
          style: action === 'reject' ? 'destructive' : 'default',
          onPress: async () => {
            setProcessingId(itemId);
            try {
              const updated = await adminService.actionApproval(itemId, action);
              setApprovals((prev) =>
                prev.map((a) => (String(a.id) === itemId ? updated : a)),
              );
              Alert.alert('Éxito', action === 'approve' ? 'Solicitud autorizada correctamente' : 'Solicitud rechazada');
            } catch (err) {
              Alert.alert('Error', getApiErrorMessage(err));
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  const pendingCount = approvals.filter((a) => a.status === 'PENDING').length;

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        subtitle="Autorización de personal RBAC, cupos y mermas"
        title="Centro de Aprobaciones"
      />

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => handleSelectFilter('PENDING')}
          style={[styles.filterChip, filter === 'PENDING' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'PENDING' && styles.filterTextActive]}>
            Pendientes {pendingCount > 0 ? `(${pendingCount})` : ''}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('all')}
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Todas
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('APPROVED')}
          style={[styles.filterChip, filter === 'APPROVED' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'APPROVED' && styles.filterTextActive]}>
            Autorizadas
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('REJECTED')}
          style={[styles.filterChip, filter === 'REJECTED' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'REJECTED' && styles.filterTextActive]}>
            Rechazadas
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Cargando bandeja de aprobaciones…</Text>
          </View>
        ) : error ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={44} />
            <Text style={styles.emptyTitle}>Sin conexión con el servidor</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadApprovals();
              }}
              style={[styles.filterChip, styles.filterChipActive, { marginTop: 6 }]}
            >
              <Text style={styles.filterTextActive}>Reintentar</Text>
            </Pressable>
          </Card>
        ) : approvals.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.textMuted} name="checkmark-done-circle-outline" size={44} />
            <Text style={styles.emptyTitle}>Bandeja al Día</Text>
            <Text style={styles.emptySubtitle}>
              No hay solicitudes de personal ni operaciones pendientes de autorización.
            </Text>
          </Card>
        ) : (
          approvals.map((item) => {
            const isPending = item.status === 'PENDING';
            const isApproved = item.status === 'APPROVED';
            const isRejected = item.status === 'REJECTED';
            const isProcessing = processingId === item.id;
            const isUserReg = item.event_type === 'USER_REGISTRATION';

            const badgeColor = isUserReg
              ? '#A3E635'
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? '#38BDF8'
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? '#F59E0B'
                  : '#EF4444';

            const badgeIcon = isUserReg
              ? 'person-add'
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? 'card'
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? 'trash-bin'
                  : 'close-circle';

            const badgeLabel = isUserReg
              ? 'ALTA DE PERSONAL · RBAC'
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? 'CUPO CRÉDITO B2B'
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? 'MERMA PLANTA'
                  : 'ANULACIÓN RUTA';

            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  isUserReg && isPending && styles.cardUserReg,
                  isApproved && styles.cardApproved,
                  isRejected && styles.cardRejected,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <View style={styles.typeBadge}>
                      <Ionicons color={badgeColor} name={badgeIcon as any} size={13} />
                      <Text style={[styles.typeBadgeText, { color: badgeColor }]}>
                        {badgeLabel}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        isApproved && styles.statusBadgeApproved,
                        isRejected && styles.statusBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          isApproved && { color: '#10B981' },
                          isRejected && { color: '#EF4444' },
                        ]}
                      >
                        {item.status_label}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                </View>

                <View style={styles.amountBox}>
                  <View style={styles.amountInfo}>
                    <Text style={styles.amountLabel}>
                      {isUserReg ? 'ROL SOLICITADO' : 'MONTO IMPLICADO (COP)'}
                    </Text>
                    <Text style={[styles.amountText, isUserReg && { fontSize: 16, color: '#A3E635' }]}>
                      {isUserReg ? item.requester_role : formatMoney(item.amount)}
                    </Text>
                  </View>
                  <View style={styles.requesterInfo}>
                    <Text style={styles.requesterLabel}>SOLICITANTE</Text>
                    <Text style={styles.requesterName}>
                      {item.requester_name}
                    </Text>
                    <Text style={styles.requesterRole}>
                      {isUserReg ? (item.target_client ?? 'Nuevo Ingreso') : item.requester_role}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailsRow}>
                  <Ionicons color={colors.textMuted} name="information-circle-outline" size={16} />
                  <Text style={styles.detailsText}>{item.details}</Text>
                </View>

                {isPending ? (
                  <View style={styles.actionsRow}>
                    <Pressable
                      disabled={isProcessing}
                      onPress={() => handleAction(item, 'approve')}
                      style={({ pressed }) => [
                        styles.btnApprove,
                        pressed && styles.btnApprovePressed,
                      ]}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Ionicons color="#FFFFFF" name="checkmark-circle" size={18} />
                          <Text style={styles.btnApproveText}>
                            {isUserReg ? 'Habilitar Acceso' : 'Autorizar'}
                          </Text>
                        </>
                      )}
                    </Pressable>

                    <Pressable
                      disabled={isProcessing}
                      onPress={() => handleAction(item, 'reject')}
                      style={({ pressed }) => [
                        styles.btnReject,
                        pressed && styles.btnRejectPressed,
                      ]}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Ionicons color="#FFFFFF" name="close-circle" size={18} />
                          <Text style={styles.btnRejectText}>Rechazar</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.resolutionBox}>
                    <Ionicons
                      color={isApproved ? '#10B981' : '#EF4444'}
                      name={isApproved ? 'shield-checkmark' : 'shield-half'}
                      size={15}
                    />
                    <Text style={styles.resolutionText}>
                      {isApproved
                        ? `Autorizado por ${item.reviewed_by ?? 'Administrador'}`
                        : `Rechazado por ${item.reviewed_by ?? 'Administrador'}`}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    gap: spacing.xs + 2,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterChip: {
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '900',
  },
  scroll: {
    padding: spacing.sm + 4,
    gap: spacing.sm + 4,
    paddingBottom: spacing.xl + 12,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.lg + 4,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm + 6,
    gap: spacing.sm + 2,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardUserReg: {
    borderColor: 'rgba(163, 230, 53, 0.55)',
  },
  cardApproved: {
    borderColor: 'rgba(16, 185, 129, 0.35)',
    backgroundColor: '#0F1E19',
  },
  cardRejected: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
    opacity: 0.88,
  },
  cardHeader: {
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  typeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statusBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  statusBadgeApproved: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusBadgeRejected: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  statusBadgeText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
  },
  itemTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  itemDescription: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderRadius: radius.md,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amountInfo: {
    gap: 2,
    flex: 1,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  amountText: {
    color: '#10B981',
    fontSize: 19,
    fontWeight: '900',
  },
  requesterInfo: {
    alignItems: 'flex-end',
    gap: 1,
  },
  requesterLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  requesterName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  requesterRole: {
    color: colors.textMuted,
    fontSize: 11,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  detailsText: {
    color: colors.textMuted,
    fontSize: 11,
    flex: 1,
    lineHeight: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  btnApprove: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#10B981',
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  btnApprovePressed: {
    backgroundColor: '#059669',
    transform: [{ scale: 0.98 }],
  },
  btnApproveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  btnReject: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  btnRejectPressed: {
    backgroundColor: '#B91C1C',
    transform: [{ scale: 0.98 }],
  },
  btnRejectText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  resolutionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  resolutionText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
```

### MicromasterMovil/src/app/(tabs)/critical_alerts.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing } from '@/constants/theme';
import { adminService, type CriticalAlertItem } from '@/services/admin.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function CriticalAlertsScreen() {
  const [alerts, setAlerts] = useState<CriticalAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await adminService.getCriticalAlerts();
      setError(null);
      setAlerts(data.alerts);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getCriticalAlerts()
      .then((data) => {
        if (!active) return;
        setError(null);
        setAlerts(data.alerts);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadAlerts();
  }, [loadAlerts]);

  const handleDismiss = async (alertItem: CriticalAlertItem) => {
    Alert.alert(
      '¿Marcar como Atendida?',
      `Confirmas que la situación de "${alertItem.title}" ya fue gestionada.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Marcar Atendida',
          onPress: async () => {
            try {
              await adminService.dismissCriticalAlert(alertItem.id);
              setAlerts((prev) =>
                prev.map((a) => (a.id === alertItem.id ? { ...a, dismissed: true } : a)),
              );
            } catch (err) {
              Alert.alert('Error', getApiErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        subtitle="Monitoreo Macro de Riesgos Operativos"
        title="Alertas Críticas"
      />

      <View style={styles.bannerInfo}>
        <Ionicons color="#38BDF8" name="filter" size={16} />
        <Text style={styles.bannerText}>
          Filtro Macro Activo: Se excluyen pinchazos y microincidencias. Solo se notifican quiebres de stock, rutas en riesgo &gt;40% o cuarentenas sanitarias.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Analizando alertas críticas del sistema…</Text>
          </View>
        ) : error ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={48} />
            <Text style={styles.emptyTitle}>Sin conexión con el servidor</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadAlerts();
              }}
              style={[styles.btnDismiss, { paddingHorizontal: spacing.lg, marginTop: 6 }]}
            >
              <Ionicons color="#FFFFFF" name="refresh" size={16} />
              <Text style={styles.btnDismissText}>Reintentar</Text>
            </Pressable>
          </Card>
        ) : alerts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons color="#10B981" name="shield-checkmark" size={54} />
            <Text style={styles.emptyTitle}>Operación en Estado Óptimo</Text>
            <Text style={styles.emptySubtitle}>
              No hay alertas macro activas. Rutas a tiempo, stock de materias primas asegurado y cero lotes en cuarentena.
            </Text>
          </Card>
        ) : (
          alerts.map((item) => {
            const isDismissed = item.dismissed;
            const isEmergency = item.severity === 'EMERGENCY';

            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  isEmergency && styles.cardEmergency,
                  isDismissed && styles.cardDismissed,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.categoryBadge,
                        item.category.includes('SANITARIA') && { backgroundColor: 'rgba(239, 68, 68, 0.2)' },
                        item.category.includes('PRODUCCIÓN') && { backgroundColor: 'rgba(245, 158, 11, 0.2)' },
                      ]}
                    >
                      <Ionicons
                        color={
                          item.category.includes('SANITARIA')
                            ? '#EF4444'
                            : item.category.includes('PRODUCCIÓN')
                              ? '#F59E0B'
                              : '#38BDF8'
                        }
                        name={
                          item.category.includes('SANITARIA')
                            ? 'warning'
                            : item.category.includes('PRODUCCIÓN')
                              ? 'cube'
                              : 'git-branch'
                        }
                        size={14}
                      />
                      <Text style={styles.categoryText}>{item.category}</Text>
                    </View>

                    <View
                      style={[
                        styles.severityBadge,
                        isEmergency && styles.severityEmergency,
                        isDismissed && styles.severityDismissed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.severityText,
                          isEmergency && { color: '#FFFFFF' },
                          isDismissed && { color: colors.textMuted },
                        ]}
                      >
                        {isDismissed ? 'ATENDIDA' : item.severity}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{item.title}</Text>
                </View>

                <Text style={styles.message}>{item.message}</Text>

                <View style={styles.impactBox}>
                  <View style={styles.impactRow}>
                    <Text style={styles.impactLabel}>AFECTADO:</Text>
                    <Text style={styles.impactValue}>{item.affected_entity}</Text>
                  </View>
                  <View style={styles.impactRow}>
                    <Text style={styles.impactLabel}>DETONANTE:</Text>
                    <Text style={styles.impactValue}>{item.trigger_reason}</Text>
                  </View>
                </View>

                {item.type === 'SOS_ALERT' && (item.maps_url || (item.latitude != null && item.longitude != null)) ? (
                  <Pressable
                    onPress={() => {
                      const url =
                        item.maps_url ||
                        `https://maps.google.com/?q=${item.latitude},${item.longitude}`;
                      Linking.openURL(url).catch(() =>
                        Alert.alert('Error', 'No se pudo abrir la aplicación de mapas.'),
                      );
                    }}
                    style={({ pressed }) => [
                      styles.btnDismiss,
                      { borderColor: '#38BDF8', backgroundColor: 'rgba(56, 189, 248, 0.14)' },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Ionicons color="#38BDF8" name="location" size={18} />
                    <Text style={[styles.btnDismissText, { color: '#38BDF8' }]}>
                      Ver Ubicación GPS
                    </Text>
                  </Pressable>
                ) : null}

                {!isDismissed ? (
                  <Pressable
                    onPress={() => handleDismiss(item)}
                    style={({ pressed }) => [
                      styles.btnDismiss,
                      pressed && styles.btnDismissPressed,
                    ]}
                  >
                    <Ionicons color="#FFFFFF" name="checkmark-done" size={18} />
                    <Text style={styles.btnDismissText}>Marcar como Atendida</Text>
                  </Pressable>
                ) : (
                  <View style={styles.dismissedRow}>
                    <Ionicons color={colors.textMuted} name="checkmark-circle-outline" size={16} />
                    <Text style={styles.dismissedText}>Alerta atendida por supervisión</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(56, 189, 248, 0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bannerText: {
    color: '#BAE6FD',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  scroll: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl + 20,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl + 10,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md + 2,
    gap: spacing.md,
    borderWidth: 2,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  cardEmergency: {
    borderColor: '#EF4444',
    backgroundColor: '#1C1014',
    shadowColor: '#EF4444',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  cardDismissed: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
    opacity: 0.7,
  },
  cardHeader: {
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  severityBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  severityEmergency: {
    backgroundColor: '#DC2626',
  },
  severityDismissed: {
    backgroundColor: colors.surfaceAlt,
  },
  severityText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '900',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  message: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  impactBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: radius.lg,
    padding: spacing.sm + 4,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  impactRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
  },
  impactLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    minWidth: 80,
  },
  impactValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  btnDismiss: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.lg,
  },
  btnDismissPressed: {
    backgroundColor: colors.primary,
  },
  btnDismissText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  dismissedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.xs,
  },
  dismissedText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
```

### MicromasterMovil/src/app/(tabs)/index.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { SosModal } from '@/components/SosModal';
import { StatusPill } from '@/components/StatusPill';
import { isAdmin, isWarehouseOperator } from '@/constants/roles';
import { colors, radius, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';
import {
  adminService,
  type AdminDashboardData,
  type ApprovalItem,
  type DriverSosSignal,
  type OperationalUserItem,
  type StockDepletionItem,
} from '@/services/admin.service';
import { deliveryService } from '@/services/delivery.service';
import { offlineService } from '@/services/offline.service';
import { warehouseService, type WarehouseHubData } from '@/services/warehouse.service';
import type { DeliveryOrder, User } from '@/types/models';
import { getApiErrorMessage } from '@/utils/errors';
import { formatMoney, statusTone } from '@/utils/format';

export default function HomeScreen() {
  const { user } = useSession();

  if (isAdmin(user)) {
    return <AdminFinancialHomeScreen user={user} />;
  }

  if (isWarehouseOperator(user)) {
    return <WarehouseActionHubScreen user={user} />;
  }

  return <DriverHomeScreen user={user} />;
}

function AdminFinancialHomeScreen({ user }: { user: User | null }) {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [depletions, setDepletions] = useState<StockDepletionItem[]>([]);
  const [sosSignals, setSosSignals] = useState<DriverSosSignal[]>([]);
  const [users, setUsers] = useState<OperationalUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const [dashRes, appRes, depRes, sosRes, usrRes] = await Promise.all([
      adminService.getFinancialDashboard(),
      adminService.getApprovals('PENDING').then((res) => res.approvals),
      adminService.getStockDepletions(),
      adminService.getSosSignals(),
      adminService.getOperationalUsers(),
    ]);

    return { dashRes, appRes, depRes, sosRes, usrRes };
  }, []);

  useEffect(() => {
    let active = true;

    fetchAll()
      .then(({ dashRes, appRes, depRes, sosRes, usrRes }) => {
        if (!active) return;
        setError(null);
        setData(dashRes);
        setApprovals(appRes);
        setDepletions(depRes);
        setSosSignals(sosRes);
        setUsers(usrRes);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchAll]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setError(null);
    fetchAll()
      .then(({ dashRes, appRes, depRes, sosRes, usrRes }) => {
        setData(dashRes);
        setApprovals(appRes);
        setDepletions(depRes);
        setSosSignals(sosRes);
        setUsers(usrRes);
      })
      .catch((err) => {
        setError(getApiErrorMessage(err));
      })
      .finally(() => setRefreshing(false));
  }, [fetchAll]);

  const handleApprovalAction = async (
    item: ApprovalItem,
    action: 'approve' | 'reject',
    label: string
  ) => {
    const itemId = String(item.id);
    setActionLoadingId(itemId);
    try {
      await adminService.actionApproval(itemId, action);
      setApprovals((prev) => prev.filter((a) => String(a.id) !== itemId));
      Alert.alert(
        action === 'approve' ? '✔️ Acción Ejecutada' : '❌ Petición Rechazada/Retenida',
        `Se ha procesado exitosamente: "${label}"`
      );
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'No se pudo procesar la aprobación');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolveSos = async (signal: DriverSosSignal) => {
    setActionLoadingId(`sos-${signal.id}`);
    try {
      await adminService.resolveSosSignal(signal.id);
      setSosSignals((prev) => prev.filter((s) => s.id !== signal.id));
      Alert.alert('✔️ Emergencia Atendida', `Se cerró la alerta de ${signal.driver_name}.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'No se pudo cerrar la alerta');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCallDriver = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('No se pudo abrir el marcador', `Número: ${phone}`);
    });
  };

  const handleOpenGpsLocation = (signal: DriverSosSignal) => {
    const url =
      signal.maps_url ||
      (signal.latitude != null && signal.longitude != null
        ? `https://maps.google.com/?q=${signal.latitude},${signal.longitude}`
        : null);
    if (!url) return;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir Google Maps.');
    });
  };

  const handleToggleUserStatus = async (targetUser: OperationalUserItem) => {
    const nextStatus = !targetUser.is_active;
    const actionWord = nextStatus ? 'REACTIVAR' : 'SUSPENDER ACCESO A';

    Alert.alert(
      '⚠️ Confirmación de Seguridad',
      `¿Estás seguro de que deseas ${actionWord} ${targetUser.name} (${targetUser.role_label})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: nextStatus ? 'Reactivar' : 'Suspender Acceso',
          style: nextStatus ? 'default' : 'destructive',
          onPress: async () => {
            try {
              const updated = await adminService.toggleUserEmergencyStatus(targetUser);
              setUsers((prev) =>
                prev.map((u) => (u.id === targetUser.id ? updated : u))
              );
              Alert.alert(
                updated.is_active ? '🟢 Usuario Activo' : '🔴 ACCESO SUSPENDIDO',
                `El usuario ${targetUser.name} ha sido ${updated.is_active ? 'reactivado' : 'suspendido inmediatamente'}.`
              );
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'No se pudo modificar el acceso del usuario');
            }
          },
        },
      ]
    );
  };

  const adminFullName = user?.name?.trim() || 'Administrador';
  const routesCompleted = data?.kpis?.routes_completed ?? 0;
  const routesTotal = data?.kpis?.routes_total ?? 0;
  const routePercent = routesTotal > 0 ? Math.min(100, Math.round((routesCompleted / routesTotal) * 100)) : 0;

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.adminHeaderCard}>
          <View style={styles.adminHeaderTop}>
            <View style={styles.adminAvatarBox}>
              <Ionicons color="#10B981" name="shield-checkmark" size={28} />
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.adminHeaderName}>
                {adminFullName}
              </Text>
              <Text style={styles.adminHeaderRole}>
                👑 Administrador de Planta & Operaciones
              </Text>
            </View>
            <View style={styles.liveIndicatorPill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveIndicatorText}>EN VIVO</Text>
            </View>
          </View>
          <View style={styles.adminHeaderBottom}>
            <Ionicons color="#94A3B8" name="hardware-chip-outline" size={14} />
            <Text style={styles.adminHeaderTagline}>
              Centro de Mando Gerencial · Control Móvil de Respuesta Rápida
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.adminErrorBanner}>
            <Ionicons color="#EF4444" name="cloud-offline-outline" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.adminErrorTitle}>Sin conexión con el servidor</Text>
              <Text style={styles.adminErrorSub}>{error}</Text>
            </View>
            <Pressable
              onPress={() => {
                setLoading(true);
                onRefresh();
              }}
              style={styles.adminRetryBtn}
            >
              <Text style={styles.adminRetryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Sincronizando Centro de Mando…</Text>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeaderBox}>
              <Ionicons color="#38BDF8" name="speedometer-outline" size={18} />
              <Text style={styles.sectionHeaderTitle}>TERMÓMETRO FINANCIERO & OPERATIVO</Text>
            </View>

            <View style={styles.financialCardsCol}>
              <View style={[styles.cmdCard, styles.cmdCardCash]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
                    <Ionicons color="#10B981" name="cash" size={24} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: '#10B981' }]}>
                      EFECTIVO TOTAL RECAUDADO EN CALLE
                    </Text>
                    <Text style={styles.cmdCardSub}>Sincronizado con cobros de repartidores</Text>
                  </View>
                </View>
                <Text style={styles.cmdCardAmount}>
                  {formatMoney(data?.kpis?.cash_in_street ?? 0)}
                </Text>
                <View style={styles.cmdCardFoot}>
                  <Ionicons color="#10B981" name="checkmark-done-circle" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    Dinero físico conciliado y en tránsito en ruta
                  </Text>
                </View>
              </View>

              <View style={[styles.cmdCard, styles.cmdCardRoutes]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.2)' }]}>
                    <Ionicons color="#38BDF8" name="navigate" size={24} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: '#38BDF8' }]}>
                      AVANCE GLOBAL DE RUTAS
                    </Text>
                    <Text style={styles.cmdCardSub}>
                      {routesCompleted} de {routesTotal} Rutas Completadas ({routePercent}%)
                    </Text>
                  </View>
                  <View style={styles.routePercentBadge}>
                    <Text style={styles.routePercentBadgeText}>{routePercent}%</Text>
                  </View>
                </View>

                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: `${routePercent}%` }]} />
                </View>

                <View style={styles.cmdCardFoot}>
                  <Ionicons color="#38BDF8" name="trail-sign-outline" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    {routesCompleted} rutas cerradas · {Math.max(0, routesTotal - routesCompleted)} pendiente(s)/en curso
                  </Text>
                </View>
              </View>

              <View style={[styles.cmdCard, styles.cmdCardInventory]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: 'rgba(129, 140, 248, 0.2)' }]}>
                    <Ionicons color="#818CF8" name="cube" size={24} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: '#818CF8' }]}>
                      CAPITAL ACTIVO EN BODEGA
                    </Text>
                    <Text style={styles.cmdCardSub}>Valoración ponderada de existencias físicas</Text>
                  </View>
                </View>
                <Text style={styles.cmdCardAmount}>
                  {formatMoney(data?.kpis?.inventory_value ?? 0)}
                </Text>
                <View style={styles.cmdCardFoot}>
                  <Ionicons color="#818CF8" name="layers-outline" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    Materia prima + producto terminado valorizado
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeaderBox}>
              <Ionicons color="#F59E0B" name="flash" size={18} />
              <Text style={styles.sectionHeaderTitle}>
                APROBACIONES EN CALIENTE (RESPUESTA INMEDIATA)
              </Text>
              {approvals.length > 0 ? (
                <View style={styles.pendingCountPill}>
                  <Text style={styles.pendingCountPillText}>{approvals.length}</Text>
                </View>
              ) : null}
            </View>

            {approvals.length === 0 ? (
              <View style={styles.emptyApprovalsCard}>
                <Ionicons color="#10B981" name="checkmark-circle" size={32} />
                <Text style={styles.emptyApprovalsTitle}>Sin peticiones pendientes</Text>
                <Text style={styles.emptyApprovalsSub}>
                  No hay mermas críticas, excepciones de crédito ni anulaciones retenidas.
                </Text>
              </View>
            ) : (
              <View style={{ gap: spacing.md }}>
                {approvals.map((item) => {
                  const approvalId = String(item.id);
                  const isBusy = actionLoadingId === approvalId;
                  const isWaste = item.event_type === 'HIGH_VALUE_WASTE';
                  const isCredit = item.event_type === 'CREDIT_LIMIT_EXCEEDED';
                  const isCancel = item.event_type === 'INVOICE_CANCELLATION';

                  let approveText = '✔️ Aprobar';
                  let rejectText = '❌ Rechazar';
                  let badgeLabel = 'SOLICITUD';
                  let badgeColor = '#38BDF8';

                  if (isWaste) {
                    approveText = '✔️ Aprobar Baja';
                    rejectText = '❌ Retener para Auditoría';
                    badgeLabel = 'MERMA DE ALTO VALOR';
                    badgeColor = '#EF4444';
                  } else if (isCredit) {
                    approveText = '✔️ Autorizar Crédito';
                    rejectText = '❌ Rechazar Crédito';
                    badgeLabel = 'EXCEPCIÓN DE RUTA: CRÉDITO';
                    badgeColor = '#F59E0B';
                  } else if (isCancel) {
                    approveText = '✔️ Autorizar Anulación';
                    rejectText = '❌ Exigir Entrega';
                    badgeLabel = 'EXCEPCIÓN EN RUTA: ANULACIÓN';
                    badgeColor = '#EC4899';
                  }

                  return (
                    <View key={String(item.id)} style={styles.approvalHotCard}>
                      <View style={styles.approvalHotHead}>
                        <View style={[styles.approvalTypeBadge, { backgroundColor: `${badgeColor}22`, borderColor: badgeColor }]}>
                          <Text style={[styles.approvalTypeBadgeText, { color: badgeColor }]}>
                            {badgeLabel}
                          </Text>
                        </View>
                        <Text style={styles.approvalHotTime}>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Reciente'}
                        </Text>
                      </View>

                      <Text style={styles.approvalHotTitle}>{item.title}</Text>
                      <Text style={styles.approvalHotDesc}>{item.description}</Text>

                      <View style={styles.approvalHotMetaRow}>
                        <View style={styles.approvalMetaItem}>
                          <Ionicons color="#94A3B8" name="person-outline" size={13} />
                          <Text style={styles.approvalMetaText}>{item.requester_name}</Text>
                        </View>
                        {item.amount && item.amount > 0 ? (
                          <View style={styles.approvalMetaItem}>
                            <Ionicons color="#F59E0B" name="pricetag-outline" size={13} />
                            <Text style={styles.approvalMetaAmount}>{formatMoney(item.amount)}</Text>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.giantActionRow}>
                        <Pressable
                          disabled={isBusy}
                          style={({ pressed }) => [
                            styles.giantActionBtn,
                            styles.giantActionReject,
                            pressed && styles.giantActionPressed,
                            isBusy && { opacity: 0.5 },
                          ]}
                          onPress={() => handleApprovalAction(item, 'reject', rejectText)}
                        >
                          {isBusy ? (
                            <ActivityIndicator color="#EF4444" size="small" />
                          ) : (
                            <Text style={styles.giantActionRejectText}>{rejectText}</Text>
                          )}
                        </Pressable>

                        <Pressable
                          disabled={isBusy}
                          style={({ pressed }) => [
                            styles.giantActionBtn,
                            styles.giantActionApprove,
                            pressed && styles.giantActionPressed,
                            isBusy && { opacity: 0.5 },
                          ]}
                          onPress={() => handleApprovalAction(item, 'approve', approveText)}
                        >
                          {isBusy ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                          ) : (
                            <Text style={styles.giantActionApproveText}>{approveText}</Text>
                          )}
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.sectionHeaderBox}>
              <Ionicons color="#EF4444" name="shield-outline" size={18} />
              <Text style={[styles.sectionHeaderTitle, { color: '#EF4444' }]}>
                PANEL DE ALERTAS ROJAS & SEGURIDAD (S.O.S.)
              </Text>
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color="#EF4444" name="alert-circle" size={18} />
                <Text style={styles.sosBlockTitle}>Quiebres de Stock Crítico (0 unidades/kg)</Text>
              </View>
              <Text style={styles.sosBlockSub}>
                Insumos agotados que pueden paralizar líneas de producción:
              </Text>

              <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
                {depletions.length === 0 ? (
                  <View style={styles.emptySosBox}>
                    <Ionicons color="#10B981" name="checkmark-done" size={20} />
                    <Text style={styles.emptySosText}>Sin quiebres de stock en MySQL</Text>
                  </View>
                ) : (
                  depletions.map((dep) => (
                    <View key={dep.id} style={styles.depletionCard}>
                      <View style={styles.depletionIconBox}>
                        <Ionicons color="#EF4444" name="close-circle" size={20} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.depletionName}>{dep.name}</Text>
                        <Text style={styles.depletionSub}>{dep.message}</Text>
                      </View>
                      <View style={styles.urgentBadge}>
                        <Text style={styles.urgentBadgeText}>0 STOCK</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color="#EF4444" name="warning" size={18} />
                <Text style={styles.sosBlockTitle}>Alertas S.O.S. en Carretera</Text>
                {sosSignals.length > 0 ? (
                  <View style={styles.sosCountBadge}>
                    <Text style={styles.sosCountBadgeText}>{sosSignals.length} ACTIVAS</Text>
                  </View>
                ) : null}
              </View>

              {sosSignals.length === 0 ? (
                <View style={styles.emptySosBox}>
                  <Ionicons color="#10B981" name="checkmark-done" size={24} />
                  <Text style={styles.emptySosText}>No hay emergencias de conductores en curso</Text>
                </View>
              ) : (
                <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
                  {sosSignals.map((sig) => {
                    const isBusy = actionLoadingId === `sos-${sig.id}`;
                    const hasGps = Boolean(
                      sig.maps_url || (sig.latitude != null && sig.longitude != null),
                    );
                    const formattedTime = sig.created_at
                      ? new Date(sig.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Activa';

                    return (
                      <View key={sig.id} style={styles.sosSignalCard}>
                        <View style={styles.sosSignalHead}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sosSignalDriver}>
                              🚨 {sig.driver_name}
                            </Text>
                            <Text style={styles.sosSignalLocation}>
                              {sig.title} · {sig.affected_entity}
                            </Text>
                          </View>
                          <Text style={styles.sosSignalTime}>{formattedTime}</Text>
                        </View>

                        <View style={styles.sosReasonBox}>
                          <Text style={styles.sosReasonLabel}>Motivo Reportado:</Text>
                          <Text style={styles.sosReasonText}>{sig.message}</Text>
                        </View>

                        <View style={styles.sosActionRow}>
                          {hasGps ? (
                            <Pressable
                              style={styles.sosMapBtn}
                              onPress={() => handleOpenGpsLocation(sig)}
                            >
                              <Ionicons color="#38BDF8" name="location" size={15} />
                              <Text style={styles.sosMapBtnText}>Ver Ubicación GPS</Text>
                            </Pressable>
                          ) : null}

                          {sig.phone ? (
                            <Pressable
                              style={styles.sosCallBtn}
                              onPress={() => handleCallDriver(sig.phone!)}
                            >
                              <Ionicons color="#FFFFFF" name="call" size={15} />
                              <Text style={styles.sosCallBtnText}>Llamar</Text>
                            </Pressable>
                          ) : null}

                          <Pressable
                            disabled={isBusy}
                            style={styles.sosResolveBtn}
                            onPress={() => handleResolveSos(sig)}
                          >
                            {isBusy ? (
                              <ActivityIndicator color="#10B981" size="small" />
                            ) : (
                              <>
                                <Ionicons color="#10B981" name="checkmark" size={15} />
                                <Text style={styles.sosResolveBtnText}>Atendida</Text>
                              </>
                            )}
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color="#F59E0B" name="power" size={18} />
                <Text style={styles.sosBlockTitle}>Switch de Emergencia · Bloqueo de Acceso</Text>
              </View>
              <Text style={styles.sosBlockSub}>
                Suspende temporalmente el acceso móvil a conductores u operarios ante incidencias graves o auditorías:
              </Text>

              <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                {users.map((u) => {
                  return (
                    <View
                      key={u.id}
                      style={[
                        styles.userSwitchRow,
                        !u.is_active && styles.userSwitchRowSuspended,
                      ]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={styles.userName}>{u.name}</Text>
                          <View
                            style={[
                              styles.userStatusPill,
                              u.is_active ? styles.userPillActive : styles.userPillSuspended,
                            ]}
                          >
                            <Text
                              style={[
                                styles.userStatusPillText,
                                u.is_active ? { color: '#10B981' } : { color: '#EF4444' },
                              ]}
                            >
                              {u.is_active ? 'ACTIVO' : 'SUSPENDIDO'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.userRoleText}>
                          {u.role_label} · {u.vehicle ?? 'Planta Central'}
                        </Text>
                      </View>

                      <Switch
                        disabled={false}
                        thumbColor={u.is_active ? '#10B981' : '#EF4444'}
                        trackColor={{ false: '#3B1818', true: '#0E3A28' }}
                        value={u.is_active}
                        onValueChange={() => handleToggleUserStatus(u)}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          </>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </Screen>
  );
}

function WarehouseActionHubScreen({ user }: { user: User | null }) {
  const [hubData, setHubData] = useState<WarehouseHubData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHub = useCallback(async () => {
    try {
      const res = await warehouseService.getHub();
      setError(null);
      setHubData(res);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    warehouseService
      .getHub()
      .then((res) => {
        if (!active) return;
        setError(null);
        setHubData(res);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadHub();
  }, [loadHub]);

  const firstName = user?.name?.split(' ')[0] ?? 'Auxiliar';
  const pickingsCount = hubData?.counts?.pickings ?? 0;

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.warehouseScroll}
        refreshControl={
          <RefreshControl
            colors={['#10B981']}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor="#10B981"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.whHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.whGreeting}>Hola, {firstName}</Text>
            <Text style={styles.whSub}>
              {hubData?.operator?.dock ?? 'Muelle Principal'} · {hubData?.operator?.shift ?? 'Turno Bodega Activo'}
            </Text>
          </View>
          <View style={styles.whRoleBadge}>
            <Ionicons color="#38BDF8" name="cube" size={16} />
            <Text style={styles.whRoleText}>BODEGA</Text>
          </View>
        </View>

        {error ? (
          <View style={styles.adminErrorBanner}>
            <Ionicons color="#EF4444" name="cloud-offline-outline" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.adminErrorTitle}>Sin conexión con la base de datos</Text>
              <Text style={styles.adminErrorSub}>{error}</Text>
            </View>
            <Pressable onPress={onRefresh} style={styles.adminRetryBtn}>
              <Text style={styles.adminRetryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.whButtonsContainer}>
          <Pressable
            onPress={() => router.push('/warehouse/picking')}
            style={({ pressed }) => [
              styles.whGiantBtn,
              styles.whBtnDispatch,
              pressed && styles.whGiantBtnPressed,
            ]}
          >
            <View style={styles.whBtnContent}>
              <View style={[styles.whBtnIconBox, { backgroundColor: '#1E3A8A' }]}>
                <Ionicons color="#60A5FA" name="cube" size={36} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.whBtnTopRow}>
                  <Text style={styles.whBtnTitle}>📦 ALISTAMIENTO</Text>
                  <View style={styles.whBadgeBlue}>
                    <Text style={styles.whBadgeBlueText}>
                      {pickingsCount} {pickingsCount === 1 ? 'Pedido' : 'Pedidos'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.whBtnSub}>
                  Checklist por cliente sin escáner. Despacho rápido en estiba y descuento automático.
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/warehouse/audit-select')}
            style={({ pressed }) => [
              styles.whGiantBtn,
              styles.whBtnAudit,
              pressed && styles.whGiantBtnPressed,
            ]}
          >
            <View style={styles.whBtnContent}>
              <View style={[styles.whBtnIconBox, { backgroundColor: '#78350F' }]}>
                <Ionicons color="#FBBF24" name="clipboard" size={36} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.whBtnTopRow}>
                  <Text style={styles.whBtnTitle}>📋 AUDITORÍA</Text>
                  <View style={styles.whBadgeAmber}>
                    <Text style={styles.whBadgeAmberText}>Bifurcación Limpia</Text>
                  </View>
                </View>
                <Text style={styles.whBtnSub}>
                  ¿Qué área vas a auditar? Insumos (Modo Báscula) o Producto Terminado (Modo Conteo).
                </Text>
              </View>
            </View>
          </Pressable>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </Screen>
  );
}

function DriverHomeScreen({ user }: { user: User | null }) {
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [cashTally, setCashTally] = useState<number>(0);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sosVisible, setSosVisible] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const localOrders = await offlineService.getOrders();
      const localCash = await offlineService.getCashTally();
      const pendingCount = await offlineService.getPendingCount();

      setOrders(localOrders);
      setCashTally(localCash);
      setPendingSyncCount(pendingCount);

      try {
        const result = await deliveryService.getOrders();
        if (result?.orders) {
          await offlineService.saveOrders(result.orders);
          const syncedOrders = await offlineService.getOrders();
          setOrders(syncedOrders);
          setPendingSyncCount(await offlineService.getPendingCount());
        }
      } catch {
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleManualSync = useCallback(async () => {
    setSyncing(true);
    try {
      await offlineService.syncOutbox();
      const pending = await offlineService.getPendingCount();
      setPendingSyncCount(pending);
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const unsubscribe = offlineService.subscribe(() => {
      void loadData();
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void offlineService.syncOutbox().then(() => loadData());
      }
    });

    return () => {
      unsubscribe();
      appStateSub.remove();
    };
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void handleManualSync().finally(() => {
      void loadData();
    });
  }, [loadData, handleManualSync]);

  const openWaze = (order: DeliveryOrder) => {
    const lat = order.latitude;
    const lng = order.longitude;
    const rawAddress = order.destination ?? order.client_name ?? 'Centro';
    const popayanQuery = encodeURIComponent(`${rawAddress}, Popayán, Cauca, Colombia`);

    if (lat != null && lng != null) {
      const wazeUrl = `waze://?ll=${lat},${lng}&navigate=yes`;
      const mapsUrl =
        Platform.OS === 'ios'
          ? `maps://?daddr=${lat},${lng}`
          : `geo:${lat},${lng}?q=${lat},${lng}(${popayanQuery})`;

      Linking.canOpenURL(wazeUrl)
        .then((supported) => (supported ? Linking.openURL(wazeUrl) : Linking.openURL(mapsUrl)))
        .catch(() => {
          Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
          ).catch(() => undefined);
        });
      return;
    }

    const wazeTextUrl = `waze://?q=${popayanQuery}&navigate=yes`;
    const webMapsUrl = `https://www.google.com/maps/search/?api=1&query=${popayanQuery}`;

    Linking.canOpenURL(wazeTextUrl)
      .then((supported) => (supported ? Linking.openURL(wazeTextUrl) : Linking.openURL(webMapsUrl)))
      .catch(() => {
        Linking.openURL(webMapsUrl).catch(() => undefined);
      });
  };

  const openOrderDetail = (orderId: number | string) => {
    router.push({
      pathname: '/orders_delivery/[id]',
      params: { id: String(orderId) },
    });
  };

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'delivered').length;
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled').length;
  const pendingOrders = totalOrders - completedOrders - cancelledOrders;
  const progressPercent = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

  const firstName = user?.name?.split(' ')[0] ?? 'Conductor';
  const primaryRouteOrder = orders.find((o) => o.route?.route_code || o.delivery_zone) ?? orders[0];
  const activeRouteCode = primaryRouteOrder?.route?.route_code;
  const activeZone =
    primaryRouteOrder?.route?.delivery_zone || primaryRouteOrder?.delivery_zone;
  const activeRouteSubtitle = activeRouteCode
    ? `Ruta Activa: ${activeRouteCode}${activeZone ? ` · ${activeZone}` : ''}`
    : activeZone
      ? `Zona Asignada: ${activeZone}`
      : 'Sin ruta activa asignada';

  return (
    <Screen edges={['top']}>
      <View
        style={[
          styles.syncBanner,
          pendingSyncCount > 0 ? styles.syncBannerPending : styles.syncBannerOk,
        ]}
      >
        <View style={styles.syncBannerLeft}>
          <Ionicons
            color={pendingSyncCount > 0 ? '#F59E0B' : '#10B981'}
            name={pendingSyncCount > 0 ? 'cloud-offline' : 'cloud-done'}
            size={18}
          />
          <Text style={styles.syncBannerText}>
            {pendingSyncCount > 0
              ? `${pendingSyncCount} acción(es) pendiente(s) de sincronizar (Offline)`
              : 'Base de datos sincronizada con la oficina'}
          </Text>
        </View>
        {pendingSyncCount > 0 ? (
          <Pressable
            disabled={syncing}
            onPress={handleManualSync}
            style={styles.syncButton}
          >
            {syncing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.syncButtonText}>Sincronizar</Text>
            )}
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hola, {firstName}</Text>
            <Text style={styles.routeLabel}>{activeRouteSubtitle}</Text>
          </View>
          <View style={styles.driverBadge}>
            <Ionicons color={colors.primary} name="shield-checkmark" size={16} />
            <Text style={styles.driverBadgeText}>EN RUTA</Text>
          </View>
        </View>

        <View style={styles.cashCard}>
          <View style={styles.cashTopRow}>
            <View style={styles.cashIconBox}>
              <Ionicons color="#10B981" name="wallet" size={28} />
            </View>
            <View style={styles.cashTitleBox}>
              <Text style={styles.cashLabel}>ARQUEO DE BOLSILLO</Text>
              <Text style={styles.cashSubtitle}>
                Efectivo físico a entregar al supervisor
              </Text>
            </View>
          </View>

          <View style={styles.cashAmountBox}>
            <Text style={styles.cashAmount}>{formatMoney(cashTally)}</Text>
          </View>

          <View style={styles.cashFooter}>
            <View style={styles.cashTipRow}>
              <Ionicons color="#10B981" name="checkmark-circle" size={16} />
              <Text style={styles.cashTip}>
                Cuadre instantáneo en cangurera al volver a base
              </Text>
            </View>
          </View>
        </View>

        <Card style={styles.progressCard}>
          <View style={styles.progressHead}>
            <View>
              <Text style={styles.progressTitle}>Progreso del Día</Text>
              <Text style={styles.progressSubtitle}>
                Entregas completadas: <Text style={styles.highlight}>{completedOrders}</Text> de {totalOrders}
              </Text>
            </View>
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>{progressPercent}%</Text>
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(progressPercent, 100)}%` },
              ]}
            />
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {completedOrders}
              </Text>
              <Text style={styles.statLabel}>Entregados</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.warning }]}>
                {pendingOrders}
              </Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.danger }]}>
                {cancelledOrders}
              </Text>
              <Text style={styles.statLabel}>Novedad/Rechazo</Text>
            </View>
          </View>
        </Card>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Entregas Asignadas Hoy</Text>
          <Text style={styles.sectionCount}>{orders.length} clientes</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Cargando ruta de hoy…</Text>
          </View>
        ) : orders.length === 0 ? (
          <Card>
            <EmptyState
              icon="navigate-outline"
              title="Sin entregas asignadas"
              message="Cuando el Supervisor Logístico libere pedidos a tu ruta, aparecerán aquí automáticamente."
            />
          </Card>
        ) : (
          orders.map((order, index) => {
            const isDelivered = order.status === 'delivered';
            const isCancelled = order.status === 'cancelled';

            return (
              <Pressable
                key={String(order.id ?? index)}
                onPress={() => openOrderDetail(order.id)}
                style={({ pressed }) => [
                  styles.orderCard,
                  isDelivered && styles.orderCardDelivered,
                  isCancelled && styles.orderCardCancelled,
                  pressed && styles.orderCardPressed,
                ]}
              >
                <View style={styles.orderTopRow}>
                  <View style={styles.orderIndexBadge}>
                    <Text style={styles.orderIndexText}>#{index + 1}</Text>
                  </View>
                  <View style={styles.clientInfo}>
                    <Text style={styles.clientName} numberOfLines={1}>
                      {order.client_name ?? `Pedido #${order.id}`}
                    </Text>
                    <Text style={styles.clientAddress} numberOfLines={2}>
                      {order.destination ?? 'Dirección sin especificar'}
                    </Text>
                  </View>
                  <StatusPill
                    label={
                      isDelivered
                        ? 'Entregado'
                        : isCancelled
                          ? 'Cancelado'
                          : 'Pendiente'
                    }
                    tone={statusTone(order.status)}
                  />
                </View>

                <View style={styles.orderBottomRow}>
                  <View style={styles.amountBox}>
                    <Text style={styles.amountLabel}>Monto a cobrar:</Text>
                    <Text style={styles.orderAmount}>
                      {formatMoney(order.amount)}
                    </Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        openWaze(order);
                      }}
                      style={styles.wazeSmallButton}
                    >
                      <Ionicons color="#38BDF8" name="navigate" size={16} />
                      <Text style={styles.wazeSmallText}>Waze</Text>
                    </Pressable>

                    <View
                      style={[
                        styles.openDetailButton,
                        isDelivered ? styles.openDetailButtonDelivered : styles.openDetailButtonPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.openDetailText,
                          isDelivered ? styles.openDetailTextDelivered : styles.openDetailTextPending,
                        ]}
                      >
                        {isDelivered ? 'Ver Remisión' : 'Entregar >'}
                      </Text>
                      <Ionicons
                        color={isDelivered ? '#94A3B8' : '#FFFFFF'}
                        name={isDelivered ? 'document-text-outline' : 'chevron-forward'}
                        size={16}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      <View style={styles.floatingSosContainer}>
        <Pressable
          onPress={() => setSosVisible(true)}
          style={({ pressed }) => [
            styles.sosButton,
            pressed && styles.sosButtonPressed,
          ]}
        >
          <View style={styles.sosPulseIcon}>
            <Ionicons color="#FFFFFF" name="alert-circle" size={28} />
          </View>
          <View style={styles.sosTextBox}>
            <Text style={styles.sosTitle}>BOTÓN S.O.S.</Text>
            <Text style={styles.sosSubtitle}>Pánico Logístico Inmediato</Text>
          </View>
          <Ionicons color="#FFFFFF" name="chevron-forward" size={24} />
        </Pressable>
      </View>

      <SosModal onClose={() => setSosVisible(false)} visible={sosVisible} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },

  adminHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  adminGreeting: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  adminSub: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  adminHeaderCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    gap: spacing.sm,
    shadowColor: '#10B981',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  adminHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  adminAvatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminHeaderName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  adminHeaderRole: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  liveIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  liveIndicatorText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  adminHeaderBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: spacing.xs,
  },
  adminHeaderTagline: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },

  sectionHeaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionHeaderTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.8,
    flex: 1,
  },
  pendingCountPill: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  pendingCountPillText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
  },

  financialCardsCol: {
    gap: spacing.md,
  },
  cmdCard: {
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1.5,
    elevation: 3,
  },
  cmdCardCash: {
    backgroundColor: '#0A1C16',
    borderColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  cmdCardRoutes: {
    backgroundColor: '#0A1726',
    borderColor: '#38BDF8',
    shadowColor: '#38BDF8',
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  cmdCardInventory: {
    backgroundColor: '#12122B',
    borderColor: '#818CF8',
    shadowColor: '#818CF8',
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  cmdCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cmdIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cmdCardLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  cmdCardSub: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  cmdCardAmount: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
  },
  cmdCardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: spacing.xs,
  },
  cmdCardFootText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  routePercentBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  routePercentBadgeText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '900',
  },

  emptyApprovalsCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyApprovalsTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyApprovalsSub: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
  },
  approvalHotCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#334155',
    gap: spacing.sm,
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  approvalHotHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  approvalTypeBadge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  approvalTypeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  approvalHotTime: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
  approvalHotTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  approvalHotDesc: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 18,
  },
  approvalHotMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.md,
  },
  approvalMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  approvalMetaText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  approvalMetaAmount: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '900',
  },
  giantActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  giantActionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giantActionPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  giantActionReject: {
    backgroundColor: '#3B1818',
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  giantActionRejectText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  giantActionApprove: {
    backgroundColor: '#059669',
    borderWidth: 1.5,
    borderColor: '#10B981',
  },
  giantActionApproveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },

  sosBlock: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  sosBlockHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sosBlockTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    flex: 1,
  },
  sosBlockSub: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  depletionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#1E1418',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  depletionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  depletionName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  depletionSub: {
    color: '#94A3B8',
    fontSize: 11,
  },
  zeroStock: {
    color: '#EF4444',
    fontWeight: '900',
  },
  urgentBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  urgentBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  sosCountBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  sosCountBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  emptySosBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  emptySosText: {
    color: '#D1FAE5',
    fontSize: 12,
    fontWeight: '600',
  },
  sosSignalCard: {
    backgroundColor: '#261215',
    borderWidth: 1.5,
    borderColor: '#EF4444',
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
    gap: spacing.xs,
  },
  sosSignalHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sosSignalDriver: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  sosSignalLocation: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  sosSignalTime: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '800',
  },
  sosReasonBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: spacing.xs + 2,
    borderRadius: radius.md,
  },
  sosReasonLabel: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sosReasonText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 2,
  },
  sosActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  sosMapBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosMapBtnText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  sosCallBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosCallBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  adminErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
  },
  adminErrorTitle: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '800',
  },
  adminErrorSub: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  adminRetryBtn: {
    backgroundColor: '#EF4444',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  adminRetryBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  sosResolveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosResolveBtnText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },

  userSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#334155',
  },
  userSwitchRowSuspended: {
    borderColor: '#EF4444',
    backgroundColor: '#261215',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  userRoleText: {
    color: '#94A3B8',
    fontSize: 11,
  },
  userStatusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  userPillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  userPillSuspended: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  userStatusPillText: {
    fontSize: 9,
    fontWeight: '900',
  },

  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderBottomWidth: 1,
  },
  syncBannerOk: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  syncBannerPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  syncBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
  },
  syncBannerText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  syncButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  syncButtonText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '800',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  greeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  routeLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  driverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  driverBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  cashCard: {
    backgroundColor: '#0F1E19',
    borderWidth: 2,
    borderColor: '#10B981',
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: '#10B981',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  cashTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cashIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashTitleBox: {
    flex: 1,
  },
  cashLabel: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  cashSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  cashAmountBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  cashAmount: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 1,
  },
  cashFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(16, 185, 129, 0.2)',
    paddingTop: spacing.xs,
  },
  cashTipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cashTip: {
    color: '#D1FAE5',
    fontSize: 12,
    fontWeight: '600',
  },
  progressCard: {
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  progressSubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  highlight: {
    color: colors.primary,
    fontWeight: '800',
  },
  percentBadge: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
  },
  percentText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  progressBarTrack: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: spacing.xs,
  },
  statBox: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionCount: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  orderCard: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  orderCardDelivered: {
    borderColor: '#334155',
    backgroundColor: '#0F172A',
    opacity: 0.8,
  },
  orderCardCancelled: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
    opacity: 0.85,
  },
  orderCardPressed: {
    transform: [{ scale: 0.99 }],
    borderColor: colors.primary,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  orderIndexBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  orderIndexText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  clientInfo: {
    flex: 1,
    gap: 3,
  },
  clientName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  clientAddress: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  orderBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  amountBox: {
    gap: 2,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  orderAmount: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wazeSmallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  wazeSmallText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  openDetailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  openDetailButtonPending: {
    backgroundColor: '#059669',
    borderWidth: 1.5,
    borderColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.45,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  openDetailButtonDelivered: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
  },
  openDetailText: {
    fontSize: 13,
    fontWeight: '800',
  },
  openDetailTextPending: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  openDetailTextDelivered: {
    color: '#94A3B8',
    fontWeight: '700',
  },
  floatingSosContainer: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
  },
  sosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#EF4444',
    borderRadius: radius.xl,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    shadowColor: '#DC2626',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  sosButtonPressed: {
    backgroundColor: '#B91C1C',
    transform: [{ scale: 0.98 }],
  },
  sosPulseIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTextBox: {
    flex: 1,
  },
  sosTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sosSubtitle: {
    color: '#FEE2E2',
    fontSize: 12,
    fontWeight: '600',
  },

  warehouseScroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  whHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  whGreeting: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  whSub: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  whRoleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  whRoleText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  whButtonsContainer: {
    gap: 16,
    marginTop: spacing.xs,
  },
  whGiantBtn: {
    borderRadius: radius.xl,
    padding: spacing.md,
    minHeight: 124,
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  whGiantBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  whBtnReception: {
    backgroundColor: '#059669',
    borderWidth: 1.5,
    borderColor: '#10B981',
  },
  whBtnDispatch: {
    backgroundColor: '#1D4ED8',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
  },
  whBtnAudit: {
    backgroundColor: '#B45309',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
  },
  whBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  whBtnIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whBtnTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  whBtnTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  whBtnSub: {
    color: '#F1F5F9',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  whBadgeGreen: {
    backgroundColor: 'rgba(4, 120, 87, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  whBadgeGreenText: {
    color: '#D1FAE5',
    fontSize: 11,
    fontWeight: '800',
  },
  whBadgeBlue: {
    backgroundColor: 'rgba(30, 58, 138, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#60A5FA',
  },
  whBadgeBlueText: {
    color: '#DBEAFE',
    fontSize: 11,
    fontWeight: '800',
  },
  whBadgeAmber: {
    backgroundColor: 'rgba(120, 53, 15, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#FBBF24',
  },
  whBadgeAmberText: {
    color: '#FEF3C7',
    fontSize: 11,
    fontWeight: '800',
  },
});
```

### MicromasterMovil/src/app/(tabs)/orders_delivery/_layout.tsx

```tsx
import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export default function OrdersDeliveryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
```

### MicromasterMovil/src/app/(tabs)/orders_delivery/[id].tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SignaturePadModal } from '@/components/SignaturePadModal';
import { StatusPill } from '@/components/StatusPill';
import { colors, radius, spacing } from '@/constants/theme';
import { deliveryService } from '@/services/delivery.service';
import { offlineService } from '@/services/offline.service';
import type { DeliveryOrder, DeliveryOrderItem } from '@/types/models';
import { formatMoney, statusTone, toNumber } from '@/utils/format';

type ActivePayment = 'cash' | 'transfer' | 'credit';
type DeliveryStep = 'unload' | 'payment';

interface PaymentOption {
  key: ActivePayment;
  title: string;
  badge: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    key: 'cash',
    title: 'Pago en Efectivo',
    badge: 'Calculadora',
    description: 'Billetes, cambio en vivo y arqueo de bolsillo',
    icon: 'cash',
    color: '#10B981',
  },
  {
    key: 'transfer',
    title: 'Transferencia (Nequi / Bancos)',
    badge: 'Foto Offline',
    description: 'Foto a pantalla de comprobante (Cero digitación)',
    icon: 'phone-portrait',
    color: '#38BDF8',
  },
  {
    key: 'credit',
    title: 'Crédito Aprobado',
    badge: 'Firma Digital',
    description: 'Firma táctil de deuda y entrega conforme',
    icon: 'card',
    color: '#A855F7',
  },
];

const NOVELTY_REASONS = [
  'Empaque roto / abollado',
  'Avería / Derrame físico',
  'Vencido / Mal estado',
  'No solicitado por cliente',
  'Faltante en camión',
];

const REJECTION_REASONS = [
  'Cliente canceló el pedido',
  'No tiene dinero para pagar',
  'Negocio cerrado',
  'Rechazo total por calidad',
];

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  const [items, setItems] = useState<DeliveryOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentStep, setCurrentStep] = useState<DeliveryStep>('unload');

  const [paymentMethod, setPaymentMethod] = useState<ActivePayment>('cash');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [receivedString, setReceivedString] = useState<string>('');

  const [transferReceiptUri, setTransferReceiptUri] = useState<string | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [signatureModalVisible, setSignatureModalVisible] = useState(false);
  const [takingPhoto, setTakingPhoto] = useState(false);

  const [itemNoveltyVisible, setItemNoveltyVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<DeliveryOrderItem | null>(null);
  const [rejectedQuantity, setRejectedQuantity] = useState(1);
  const [selectedReason, setSelectedReason] = useState(NOVELTY_REASONS[0]);

  const [rejectionVisible, setRejectionVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState(REJECTION_REASONS[0]);

  const [processing, setProcessing] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    try {
      let found = await offlineService.getOrderById(id);
      if (!found || !found.items || found.items.length === 0) {
        try {
          const remote = await deliveryService.getOrder(id);
          if (remote) {
            found = offlineService.normalizeOrder(remote);
          }
        } catch {
        }
      }

      if (found) {
        setOrder(found);
        const orderItems = found.items ?? [];
        setItems(orderItems);

        if (found.status === 'delivered') {
          setCurrentStep('payment');
        }

        if (found.payment_method === 'transfer' || found.payment_method === 'qr') {
          setPaymentMethod('transfer');
        } else if (found.payment_method === 'credit') {
          setPaymentMethod('credit');
        } else {
          setPaymentMethod('cash');
        }

        const initialTotal = calculateRecalculatedTotal(found, orderItems);
        setReceivedString(String(initialTotal));
        if (found.pod_photo_uri) setPhotoUri(found.pod_photo_uri);
        if (found.transfer_receipt_uri) setTransferReceiptUri(found.transfer_receipt_uri);
        if (found.signature_base64) {
          setSignatureData(found.signature_base64);
        } else if (found.signature_captured || found.signature_url) {
          setSignatureData(found.signature_url || 'captured');
        }
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const calculateRecalculatedTotal = (ord: DeliveryOrder | null, itemList: DeliveryOrderItem[]): number => {
    const orig = toNumber(ord?.original_amount ?? ord?.amount ?? 0);
    if (!itemList || itemList.length === 0) return orig;

    const discount = itemList.reduce((sum, it) => {
      const rejected = it.rejected_quantity || 0;
      const unitPr = it.unit_price || 0;
      return sum + rejected * unitPr;
    }, 0);

    return Math.max(0, orig - discount);
  };

  const originalTotal = toNumber(order?.original_amount ?? order?.amount ?? 0);
  const recalculatedTotal = calculateRecalculatedTotal(order, items);
  const totalDiscount = Math.max(0, originalTotal - recalculatedTotal);
  const receivedAmount = Number(receivedString || 0);
  const changeDue = receivedAmount - recalculatedTotal;

  const handleUpdateItems = (nextItems: DeliveryOrderItem[]) => {
    setItems(nextItems);
    const newTotal = calculateRecalculatedTotal(order, nextItems);
    setReceivedString(String(newTotal));
  };

  const handleConfirmItem = (itemId: number | string) => {
    const next = items.map((it) => {
      if (String(it.id) === String(itemId)) {
        return {
          ...it,
          confirmed: true,
          rejected_quantity: 0,
          rejection_reason: undefined,
        };
      }
      return it;
    });
    handleUpdateItems(next);
  };

  const handleConfirmAll = () => {
    const next = items.map((it) => ({
      ...it,
      confirmed: true,
      rejected_quantity: 0,
      rejection_reason: undefined,
    }));
    handleUpdateItems(next);
  };

  const handleOpenNoveltyModal = (item: DeliveryOrderItem) => {
    setSelectedItem(item);
    setRejectedQuantity(item.rejected_quantity && item.rejected_quantity > 0 ? item.rejected_quantity : 1);
    setSelectedReason(item.rejection_reason ?? NOVELTY_REASONS[0]);
    setItemNoveltyVisible(true);
  };

  const handleSaveItemNovelty = () => {
    if (!selectedItem) return;
    const maxQty = selectedItem.quantity || 1;
    const qty = Math.min(Math.max(1, rejectedQuantity), maxQty);

    const next = items.map((it) => {
      if (String(it.id) === String(selectedItem.id)) {
        return {
          ...it,
          confirmed: true,
          rejected_quantity: qty,
          rejection_reason: selectedReason,
        };
      }
      return it;
    });

    handleUpdateItems(next);
    setItemNoveltyVisible(false);
    setSelectedItem(null);
  };

  const handleRemoveNovelty = (itemId: number | string) => {
    const next = items.map((it) => {
      if (String(it.id) === String(itemId)) {
        return {
          ...it,
          confirmed: true,
          rejected_quantity: 0,
          rejection_reason: undefined,
        };
      }
      return it;
    });
    handleUpdateItems(next);
  };

  const handleKeypadPress = (key: string) => {
    if (key === 'C') {
      setReceivedString('');
      return;
    }
    if (key === 'DEL') {
      setReceivedString((prev) => prev.slice(0, -1));
      return;
    }
    if (receivedString.length >= 10) return;
    setReceivedString((prev) => (prev === '0' ? key : prev + key));
  };

  const addQuickAmount = (val: number) => {
    const current = Number(receivedString || 0);
    setReceivedString(String(current + val));
  };

  const setExactAmount = () => {
    setReceivedString(String(recalculatedTotal));
  };

  const openNavigationApp = () => {
    const lat = order?.latitude;
    const lng = order?.longitude;
    const rawAddress = order?.destination ?? order?.client_name ?? 'Centro';
    const popayanQuery = encodeURIComponent(`${rawAddress}, Popayán, Cauca, Colombia`);

    if (lat != null && lng != null) {
      const wazeUrl = `waze://?ll=${lat},${lng}&navigate=yes`;
      const mapsUrl =
        Platform.OS === 'ios'
          ? `maps://?daddr=${lat},${lng}`
          : `geo:${lat},${lng}?q=${lat},${lng}(${popayanQuery})`;

      Linking.canOpenURL(wazeUrl)
        .then((supported) => (supported ? Linking.openURL(wazeUrl) : Linking.openURL(mapsUrl)))
        .catch(() => {
          Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
          ).catch(() => undefined);
        });
      return;
    }

    const wazeTextUrl = `waze://?q=${popayanQuery}&navigate=yes`;
    const webMapsUrl = `https://www.google.com/maps/search/?api=1&query=${popayanQuery}`;

    Linking.canOpenURL(wazeTextUrl)
      .then((supported) => (supported ? Linking.openURL(wazeTextUrl) : Linking.openURL(webMapsUrl)))
      .catch(() => {
        Linking.openURL(webMapsUrl).catch(() => undefined);
      });
  };

  const takeTransferReceiptPhoto = async () => {
    setTakingPhoto(true);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de cámara necesario',
          'Se requiere acceso a la cámara para fotografiar la pantalla del comprobante de transferencia.',
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.3,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setTransferReceiptUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'No se pudo abrir la cámara.');
    } finally {
      setTakingPhoto(false);
    }
  };

  const takePodPhoto = async () => {
    setTakingPhoto(true);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permiso de cámara necesario',
          'Se requiere acceso a la cámara para fotografiar las cajas en el local o fachada.',
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.3,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'No se pudo abrir la cámara.');
    } finally {
      setTakingPhoto(false);
    }
  };

  const handleDeliveredComplete = async () => {
    if (!order) return;

    if (paymentMethod === 'transfer' && !transferReceiptUri) {
      Alert.alert(
        'Foto del Comprobante Requerida',
        'Pídele al cliente que muestre la transferencia exitosa en su celular y toma la foto antes de cerrar la entrega.',
        [
          { text: 'Tomar Foto Ahora', onPress: takeTransferReceiptPhoto },
          { text: 'Cancelar', style: 'cancel' },
        ],
      );
      return;
    }

    if (paymentMethod === 'credit' && !signatureData) {
      Alert.alert(
        'Firma Digital Requerida',
        'El cliente debe firmar digitalmente en la pantalla aceptando la entrega a crédito.',
        [
          { text: 'Firmar Ahora', onPress: () => setSignatureModalVisible(true) },
          { text: 'Cancelar', style: 'cancel' },
        ],
      );
      return;
    }

    setProcessing(true);
    const hasAnyReturns = items.some((it) => (it.rejected_quantity ?? 0) > 0);
    const returnsPayload = items
      .filter((it) => (it.rejected_quantity ?? 0) > 0 && Number(it.order_item_id ?? it.id) > 0)
      .map((it) => ({
        order_item_id: Number(it.order_item_id ?? it.id),
        quantity_returned: Number(it.rejected_quantity),
        reason: it.rejection_reason || 'Devolución parcial registrada en sitio',
        disposition: 'quarantine' as const,
      }));

    const validSignatureBase64 =
      signatureData && signatureData.startsWith('data:image/') ? signatureData : undefined;
    const computedReceivedAmount =
      paymentMethod === 'cash'
        ? receivedAmount
        : paymentMethod === 'credit'
          ? 0
          : recalculatedTotal;

    try {
      if (paymentMethod === 'cash') {
        await offlineService.addCash(
          receivedAmount > 0 ? recalculatedTotal : 0,
          order.id,
          order.client_name ?? `Pedido #${order.id}`,
        );
      }

      await offlineService.updateLocalOrder(order.id, {
        status: 'delivered',
        status_label: hasAnyReturns ? 'Entrega Parcial' : 'Entregado',
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'credit' ? 'pending' : 'confirmed',
        payment_status_label:
          paymentMethod === 'cash'
            ? 'Cobrado en Efectivo'
            : paymentMethod === 'transfer'
              ? 'Transferencia (Por Conciliar)'
              : 'Crédito Autorizado',
        amount: recalculatedTotal,
        original_amount: originalTotal,
        adjusted_amount: recalculatedTotal,
        received_amount: computedReceivedAmount,
        change_due: paymentMethod === 'cash' && changeDue > 0 ? changeDue : 0,
        pod_photo_uri: photoUri,
        transfer_receipt_uri: transferReceiptUri,
        signature_base64: validSignatureBase64 ?? null,
        signature_captured: Boolean(signatureData),
        items,
      });

      await offlineService.enqueueAction(
        'COMPLETE_DELIVERY',
        {
          orderId: order.id,
          paymentMethod,
          originalAmount: originalTotal,
          recalculatedAmount: recalculatedTotal,
          hasReturns: hasAnyReturns,
          returns: returnsPayload,
          receivedAmount: computedReceivedAmount,
          changeDue: paymentMethod === 'cash' && changeDue > 0 ? changeDue : 0,
          photoUri,
          transferReceiptUri,
          signatureBase64: validSignatureBase64,
          hasSignature: Boolean(signatureData),
          deliveredAt: new Date().toISOString(),
        },
        order.id,
      );

      const summaryText =
        paymentMethod === 'cash'
          ? `Pedido registrado exitosamente.\nEfectivo sumado al Arqueo: ${formatMoney(recalculatedTotal)}${
              changeDue > 0 ? `\nCambio entregado: ${formatMoney(changeDue)}` : ''
            }`
          : paymentMethod === 'transfer'
            ? `Transferencia registrada por ${formatMoney(recalculatedTotal)}.\nComprobante guardado para conciliación en la web.`
            : `Despacho a crédito registrado por ${formatMoney(recalculatedTotal)} con firma digital aceptada.`;

      Alert.alert(
        '¡Entrega Registrada!',
        summaryText,
        [{ text: 'Continuar a Ruta', onPress: () => router.back() }],
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmRejection = async () => {
    if (!order) return;
    setRejectionVisible(false);
    setProcessing(true);

    let lat: number | null = null;
    let lng: number | null = null;
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        lat = loc.coords.latitude;
        lng = loc.coords.longitude;
      }
    } catch {
    }

    try {
      await offlineService.updateLocalOrder(order.id, {
        status: 'cancelled',
        status_label: 'Rechazo Total',
        pod_photo_uri: photoUri,
      });

      await offlineService.enqueueAction(
        'REJECT_DELIVERY',
        {
          orderId: order.id,
          reason: rejectionReason,
          disposition: 'quarantine',
          photoUri,
          latitude: lat,
          longitude: lng,
        },
        order.id,
      );

      Alert.alert(
        'Pedido Rechazado Totalmente',
        `El pedido #${order.id} fue marcado como no entregado por: ${rejectionReason}. Mercancía retornará en cuarentena.`,
        [{ text: 'Volver a Ruta', onPress: () => router.back() }],
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Screen edges={['top']}>
        <ScreenHeader back title="Detalle de Entrega" />
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loadingText}>Cargando pedido…</Text>
        </View>
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen edges={['top']}>
        <ScreenHeader back title="Detalle de Entrega" />
        <Card>
          <Text style={styles.errorText}>Pedido no encontrado.</Text>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Volver a la Ruta</Text>
          </Pressable>
        </Card>
      </Screen>
    );
  }

  const isAlreadyDelivered = order.status === 'delivered';
  const allItemsChecked = items.length > 0 && items.every((it) => it.confirmed);
  const selectedOption = PAYMENT_OPTIONS.find((p) => p.key === paymentMethod) ?? PAYMENT_OPTIONS[0];

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        back
        subtitle={order.route?.route_code ?? 'Ruta del Día'}
        title="Entrega al Cliente"
      />

      <View style={styles.stepsHeader}>
        <Pressable
          onPress={() => setCurrentStep('unload')}
          style={[styles.stepTab, currentStep === 'unload' && styles.stepTabActive]}
        >
          <View style={[styles.stepBadge, currentStep === 'unload' && styles.stepBadgeActive]}>
            <Text style={styles.stepBadgeText}>1</Text>
          </View>
          <Text style={[styles.stepLabel, currentStep === 'unload' && styles.stepLabelActive]}>
            Descargue Físico
          </Text>
        </Pressable>

        <View style={styles.stepArrow}>
          <Ionicons color={colors.textMuted} name="chevron-forward" size={16} />
        </View>

        <Pressable
          onPress={() => setCurrentStep('payment')}
          style={[styles.stepTab, currentStep === 'payment' && styles.stepTabActive]}
        >
          <View style={[styles.stepBadge, currentStep === 'payment' && styles.stepBadgeActive]}>
            <Text style={styles.stepBadgeText}>2</Text>
          </View>
          <Text style={[styles.stepLabel, currentStep === 'payment' && styles.stepLabelActive]}>
            Cobro & Cierre
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.clientCard}>
          <View style={styles.clientTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.clientTitle}>
                {order.client_name ?? `Pedido #${order.id}`}
              </Text>
              <Text style={styles.orderNumber}>Orden #{order.id}</Text>
            </View>
            <StatusPill
              label={order.status_label ?? order.status ?? 'Pendiente'}
              tone={statusTone(order.status)}
            />
          </View>

          <View style={styles.addressBox}>
            <View style={styles.addressTextCol}>
              <Text style={styles.addressLabel}>DIRECCIÓN DE ENTREGA</Text>
              <Text style={styles.addressText}>
                {order.destination ?? 'Dirección sin especificar'}
              </Text>
            </View>
            <Pressable onPress={openNavigationApp} style={styles.wazeButton}>
              <Ionicons color="#FFFFFF" name="navigate" size={18} />
              <Text style={styles.wazeButtonText}>Waze</Text>
            </Pressable>
          </View>

          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>
                {totalDiscount > 0 ? 'MONTO CON DEVOLUCIÓN:' : 'TOTAL A COBRAR:'}
              </Text>
              {totalDiscount > 0 ? (
                <Text style={styles.originalAmountCrossed}>
                  Original: {formatMoney(originalTotal)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.totalAmount}>{formatMoney(recalculatedTotal)}</Text>
          </View>
        </View>

        {currentStep === 'unload' ? (
          <View style={styles.section}>
            <View style={styles.manifestHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.manifestTitle}>MANIFIESTO DE DESCARGUE</Text>
                <Text style={styles.manifestSubtitle}>
                  Baja y cuenta la mercancía física junto al cliente:
                </Text>
              </View>
              <Pressable onPress={handleConfirmAll} style={styles.checkAllButton}>
                <Ionicons color="#10B981" name="checkmark-done" size={16} />
                <Text style={styles.checkAllText}>Todo Conforme</Text>
              </Pressable>
            </View>

            <View style={styles.itemsList}>
              {items.map((item, index) => {
                const hasReturn = (item.rejected_quantity ?? 0) > 0;
                const deliveredQty = (item.quantity || 1) - (item.rejected_quantity || 0);

                return (
                  <View
                    key={String(item.id ?? index)}
                    style={[
                      styles.itemCard,
                      item.confirmed && !hasReturn && styles.itemCardConfirmed,
                      hasReturn && styles.itemCardHasReturn,
                    ]}
                  >
                    <View style={styles.itemTopRow}>
                      <View
                        style={[
                          styles.qtyBox,
                          hasReturn ? styles.qtyBoxReturn : item.confirmed ? styles.qtyBoxConfirmed : null,
                        ]}
                      >
                        <Text style={styles.qtyNumber}>{item.quantity}</Text>
                        <Text style={styles.qtyUnit}>{item.unit}</Text>
                      </View>

                      <View style={styles.itemDetails}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemPriceSub}>
                          {formatMoney(item.unit_price)} c/u • Subtotal: {formatMoney(item.total_price)}
                        </Text>
                      </View>
                    </View>

                    {hasReturn ? (
                      <View style={styles.noveltyAlertBanner}>
                        <Ionicons color="#F59E0B" name="alert-circle" size={16} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.noveltyAlertTitle}>
                            Devolución parcial: {item.rejected_quantity} {item.unit} rechazada(s)
                          </Text>
                          <Text style={styles.noveltyAlertReason}>
                            Motivo: {item.rejection_reason} • Descuento: -{formatMoney((item.rejected_quantity || 0) * (item.unit_price || 0))}
                          </Text>
                          <Text style={styles.noveltyAlertDelivered}>
                            Se entregan al cliente: {deliveredQty} {item.unit}
                          </Text>
                        </View>
                      </View>
                    ) : item.confirmed ? (
                      <View style={styles.confirmedBanner}>
                        <Ionicons color="#10B981" name="checkmark-circle" size={16} />
                        <Text style={styles.confirmedBannerText}>
                          {item.quantity} {item.unit} verificadas y descargadas conformes
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.itemActionsRow}>
                      <Pressable
                        onPress={() => handleConfirmItem(item.id)}
                        style={[
                          styles.btnItemConfirm,
                          item.confirmed && !hasReturn && styles.btnItemConfirmActive,
                        ]}
                      >
                        <Ionicons
                          color={item.confirmed && !hasReturn ? '#FFFFFF' : '#10B981'}
                          name="checkmark"
                          size={18}
                        />
                        <Text
                          style={[
                            styles.btnItemConfirmText,
                            item.confirmed && !hasReturn && styles.btnItemConfirmTextActive,
                          ]}
                        >
                          Conforme
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handleOpenNoveltyModal(item)}
                        style={[
                          styles.btnItemNovelty,
                          hasReturn && styles.btnItemNoveltyActive,
                        ]}
                      >
                        <Ionicons
                          color={hasReturn ? '#FFFFFF' : '#F59E0B'}
                          name="alert-circle-outline"
                          size={18}
                        />
                        <Text
                          style={[
                            styles.btnItemNoveltyText,
                            hasReturn && styles.btnItemNoveltyTextActive,
                          ]}
                        >
                          {hasReturn ? 'Editar Devolución' : 'Novedad / Devolución'}
                        </Text>
                      </Pressable>

                      {hasReturn ? (
                        <Pressable
                          onPress={() => handleRemoveNovelty(item.id)}
                          style={styles.btnItemUndo}
                        >
                          <Ionicons color={colors.textMuted} name="close" size={18} />
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.manifestSummaryBox}>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryLabel}>Total original del pedido:</Text>
                <Text style={styles.summaryValue}>{formatMoney(originalTotal)}</Text>
              </View>
              {totalDiscount > 0 ? (
                <View style={styles.summaryLine}>
                  <Text style={[styles.summaryLabel, { color: colors.warning }]}>
                    Descuento por devoluciones en sitio:
                  </Text>
                  <Text style={[styles.summaryValue, { color: colors.warning }]}>
                    - {formatMoney(totalDiscount)}
                  </Text>
                </View>
              ) : null}
              <View style={[styles.summaryLine, styles.summaryTotalLine]}>
                <Text style={styles.summaryTotalLabel}>TOTAL A COBRAR AJUSTADO:</Text>
                <Text style={styles.summaryTotalValue}>{formatMoney(recalculatedTotal)}</Text>
              </View>
            </View>

            <Pressable
              onPress={() => setCurrentStep('payment')}
              style={styles.proceedToPaymentBtn}
            >
              <Text style={styles.proceedToPaymentBtnText}>
                {allItemsChecked ? 'Continuar al Cobro' : 'Confirmar Descargue y Cobrar'} ({formatMoney(recalculatedTotal)}) ➔
              </Text>
            </Pressable>
          </View>
        ) : null}

        {currentStep === 'payment' ? (
          <View style={styles.section}>
            <Pressable
              onPress={() => setCurrentStep('unload')}
              style={styles.backToManifestBtn}
            >
              <Ionicons color={colors.primary} name="arrow-back" size={16} />
              <Text style={styles.backToManifestText}>
                Volver a Lista de Descargue (Revisar productos)
              </Text>
            </Pressable>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>MÉTODO DE PAGO</Text>
              <Pressable
                onPress={() => setDropdownOpen((prev) => !prev)}
                style={[
                  styles.dropdownButton,
                  dropdownOpen && styles.dropdownButtonActive,
                ]}
              >
                <View style={styles.dropdownSelectedLeft}>
                  <View
                    style={[
                      styles.dropdownIconCircle,
                      { backgroundColor: selectedOption.color },
                    ]}
                  >
                    <Ionicons color="#FFFFFF" name={selectedOption.icon} size={20} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.dropdownTitleRow}>
                      <Text style={styles.dropdownSelectedTitle}>
                        {selectedOption.title}
                      </Text>
                      <View style={[styles.badgeTag, { borderColor: selectedOption.color }]}>
                        <Text style={[styles.badgeTagText, { color: selectedOption.color }]}>
                          {selectedOption.badge}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.dropdownSelectedDesc} numberOfLines={1}>
                      {selectedOption.description}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  color={colors.textMuted}
                  name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={22}
                />
              </Pressable>

              {dropdownOpen ? (
                <View style={styles.dropdownMenu}>
                  {PAYMENT_OPTIONS.map((opt) => {
                    const isSelected = paymentMethod === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => {
                          setPaymentMethod(opt.key);
                          setDropdownOpen(false);
                        }}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.dropdownItemSelected,
                        ]}
                      >
                        <View
                          style={[
                            styles.dropdownItemIcon,
                            { backgroundColor: opt.color },
                          ]}
                        >
                          <Ionicons color="#FFFFFF" name={opt.icon} size={18} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.dropdownItemTitle,
                              isSelected && { color: opt.color },
                            ]}
                          >
                            {opt.title}
                          </Text>
                          <Text style={styles.dropdownItemDesc}>
                            {opt.description}
                          </Text>
                        </View>
                        {isSelected ? (
                          <Ionicons color="#10B981" name="checkmark-circle" size={20} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>

            {paymentMethod === 'cash' ? (
              <View style={styles.keypadSection}>
                <View style={styles.receivedDisplayBox}>
                  <Text style={styles.receivedDisplayLabel}>DINERO RECIBIDO EN EFECTIVO:</Text>
                  <Text style={styles.receivedDisplayText}>
                    {receivedString ? formatMoney(receivedAmount) : '$ 0'}
                  </Text>

                  <View
                    style={[
                      styles.changeBadge,
                      changeDue >= 0 ? styles.changeBadgeOk : styles.changeBadgeMissing,
                    ]}
                  >
                    <Ionicons
                      color={changeDue >= 0 ? '#10B981' : '#F59E0B'}
                      name={changeDue >= 0 ? 'checkmark-circle' : 'alert-circle'}
                      size={18}
                    />
                    <Text style={styles.changeBadgeText}>
                      {changeDue >= 0
                        ? `Cambio a devolver: ${formatMoney(changeDue)}`
                        : `Faltan: ${formatMoney(Math.abs(changeDue))}`}
                    </Text>
                  </View>
                </View>

                <View style={styles.quickShortcutsRow}>
                  <Pressable onPress={setExactAmount} style={styles.shortcutBtnPrimary}>
                    <Text style={styles.shortcutBtnTextPrimary}>Pago Exacto</Text>
                  </Pressable>
                  <Pressable onPress={() => addQuickAmount(10000)} style={styles.shortcutBtn}>
                    <Text style={styles.shortcutBtnText}>+$10k</Text>
                  </Pressable>
                  <Pressable onPress={() => addQuickAmount(20000)} style={styles.shortcutBtn}>
                    <Text style={styles.shortcutBtnText}>+$20k</Text>
                  </Pressable>
                  <Pressable onPress={() => addQuickAmount(50000)} style={styles.shortcutBtn}>
                    <Text style={styles.shortcutBtnText}>+$50k</Text>
                  </Pressable>
                  <Pressable onPress={() => addQuickAmount(100000)} style={styles.shortcutBtn}>
                    <Text style={styles.shortcutBtnText}>+$100k</Text>
                  </Pressable>
                </View>

                <View style={styles.keypadGrid}>
                  {[
                    ['1', '2', '3'],
                    ['4', '5', '6'],
                    ['7', '8', '9'],
                    ['C', '0', 'DEL'],
                  ].map((row, rIndex) => (
                    <View key={`row-${rIndex}`} style={styles.keypadRow}>
                      {row.map((k) => (
                        <Pressable
                          key={k}
                          onPress={() => handleKeypadPress(k)}
                          style={({ pressed }) => [
                            styles.keypadKey,
                            (k === 'C' || k === 'DEL') && styles.keypadKeySpecial,
                            pressed && styles.keypadKeyPressed,
                          ]}
                        >
                          {k === 'DEL' ? (
                            <Ionicons color="#FFFFFF" name="backspace-outline" size={24} />
                          ) : (
                            <Text
                              style={[
                                styles.keypadKeyText,
                                k === 'C' && { color: '#EF4444' },
                              ]}
                            >
                              {k}
                            </Text>
                          )}
                        </Pressable>
                      ))}
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {paymentMethod === 'transfer' ? (
              <View style={styles.transferSectionCard}>
                <View style={styles.transferCardHeader}>
                  <View style={styles.transferIconBox}>
                    <Ionicons color="#38BDF8" name="phone-portrait" size={26} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transferCardTitle}>Comprobante de Transferencia</Text>
                    <Text style={styles.transferCardSub}>
                      Pídele al cliente que muestre la pantalla con la transacción exitosa
                    </Text>
                  </View>
                </View>

                {transferReceiptUri ? (
                  <View style={styles.transferAttachedBox}>
                    <Image
                      source={{ uri: transferReceiptUri }}
                      style={styles.transferPreviewImg}
                    />
                    <View style={styles.transferAttachedDetails}>
                      <View style={styles.transferSuccessTag}>
                        <Ionicons color="#10B981" name="checkmark-circle" size={16} />
                        <Text style={styles.transferSuccessTagText}>Comprobante Guardado</Text>
                      </View>
                      <Text style={styles.transferHintText}>
                        Evidencia offline lista. Se conciliará en la oficina web al sincronizar.
                      </Text>
                      <Pressable
                        onPress={takeTransferReceiptPhoto}
                        style={styles.retakePhotoButton}
                      >
                        <Ionicons color="#38BDF8" name="camera" size={14} />
                        <Text style={styles.retakePhotoButtonText}>Tomar otra foto</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.soberButtonContainer}>
                    <Pressable
                      disabled={takingPhoto}
                      onPress={takeTransferReceiptPhoto}
                      style={({ pressed }) => [
                        styles.btnSoberTransfer,
                        pressed && styles.btnSoberTransferPressed,
                      ]}
                    >
                      {takingPhoto ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Ionicons color="#FFFFFF" name="camera" size={24} />
                          <Text style={styles.btnSoberTransferText}>
                            Tomar Foto al Comprobante
                          </Text>
                        </>
                      )}
                    </Pressable>
                    <Text style={styles.soberPolicyHint}>
                      Política MicroMaster: Cero digitación en calle. Solo foto de evidencia.
                    </Text>
                  </View>
                )}
              </View>
            ) : null}

            {paymentMethod === 'credit' ? (
              <View style={styles.creditSectionCard}>
                <View style={styles.creditCardHeader}>
                  <View style={styles.creditIconBox}>
                    <Ionicons color="#A855F7" name="document-text" size={26} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.creditCardTitle}>Aceptación de Deuda a Crédito</Text>
                    <Text style={styles.creditCardSub}>
                      El cliente acepta formalmente el despacho y la cuenta por cobrar
                    </Text>
                  </View>
                </View>

                {signatureData ? (
                  <View style={styles.creditAttachedBox}>
                    <View style={styles.creditSignatureIconBox}>
                      <Ionicons color="#10B981" name="checkmark-circle" size={32} />
                    </View>
                    <View style={styles.creditAttachedDetails}>
                      <View style={styles.creditSuccessTag}>
                        <Ionicons color="#10B981" name="shield-checkmark" size={16} />
                        <Text style={styles.creditSuccessTagText}>Firma Digital Aceptada</Text>
                      </View>
                      <Text style={styles.creditHintText}>
                        Deuda registrada por {formatMoney(recalculatedTotal)} para {order.client_name ?? 'el cliente'}.
                      </Text>
                      <Pressable
                        onPress={() => setSignatureModalVisible(true)}
                        style={styles.retakeSignatureButton}
                      >
                        <Ionicons color="#A855F7" name="pencil" size={14} />
                        <Text style={styles.retakeSignatureButtonText}>Rehacer firma del cliente</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.soberButtonContainer}>
                    <Pressable
                      onPress={() => setSignatureModalVisible(true)}
                      style={({ pressed }) => [
                        styles.btnSoberCredit,
                        pressed && styles.btnSoberCreditPressed,
                      ]}
                    >
                      <Ionicons color="#FFFFFF" name="pencil" size={24} />
                      <Text style={styles.btnSoberCreditText}>
                        Solicitar Firma Digital al Cliente
                      </Text>
                    </Pressable>
                    <Text style={styles.soberPolicyHint}>
                      El tendero firmará con su dedo en la pantalla para validar la entrega.
                    </Text>
                  </View>
                )}
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>PRUEBA DE ENTREGA (POD) OPCIONAL</Text>
              <View style={styles.podOptionsRow}>
                <Pressable
                  disabled={takingPhoto}
                  onPress={takePodPhoto}
                  style={[
                    styles.podOptionCard,
                    photoUri ? styles.podOptionCardActive : null,
                  ]}
                >
                  {takingPhoto ? (
                    <ActivityIndicator color={colors.primary} size="small" />
                  ) : photoUri ? (
                    <View style={styles.podAttachedBox}>
                      <Image source={{ uri: photoUri }} style={styles.podPhotoThumb} />
                      <View style={{ flex: 1 }}>
                        <View style={styles.podAttachedBadge}>
                          <Ionicons color="#10B981" name="checkmark-circle" size={14} />
                          <Text style={styles.podAttachedBadgeText}>Foto Mercancía Lista</Text>
                        </View>
                        <Text style={styles.podRetakeText}>Toca para cambiar</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.podInner}>
                      <Ionicons color="#38BDF8" name="camera" size={24} />
                      <Text style={styles.podButtonTitle}>Foto Mercancía / Fachada</Text>
                      <Text style={styles.podButtonSub}>Cajas dejadas / negocio</Text>
                    </View>
                  )}
                </Pressable>

                {paymentMethod !== 'credit' ? (
                  <Pressable
                    onPress={() => setSignatureModalVisible(true)}
                    style={[
                      styles.podOptionCard,
                      signatureData ? styles.podOptionCardActive : null,
                    ]}
                  >
                    {signatureData ? (
                      <View style={styles.podAttachedBox}>
                        <View style={styles.signatureThumbPlaceholder}>
                          <Ionicons color="#10B981" name="pencil" size={22} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.podAttachedBadge}>
                            <Ionicons color="#10B981" name="checkmark-circle" size={14} />
                            <Text style={styles.podAttachedBadgeText}>Firma Registrada</Text>
                          </View>
                          <Text style={styles.podRetakeText}>Toca para rehacer</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.podInner}>
                        <Ionicons color="#A855F7" name="pencil" size={24} />
                        <Text style={styles.podButtonTitle}>Firma Digital</Text>
                        <Text style={styles.podButtonSub}>Firmar con el dedo</Text>
                      </View>
                    )}
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View style={styles.closeActionsSection}>
              <Text style={styles.sectionTitle}>ACCIÓN DE CIERRE</Text>

              <View style={styles.closeButtonsRow}>
                <Pressable
                  disabled={processing || isAlreadyDelivered}
                  onPress={handleDeliveredComplete}
                  style={({ pressed }) => [
                    styles.btnDeliverComplete,
                    paymentMethod === 'transfer' && styles.btnDeliverCompleteBlue,
                    paymentMethod === 'credit' && styles.btnDeliverCompletePurple,
                    isAlreadyDelivered && styles.btnDisabled,
                    pressed && styles.btnDeliverPressed,
                  ]}
                >
                  {processing ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Ionicons
                        color="#04150F"
                        name={
                          paymentMethod === 'cash'
                            ? 'checkmark-done-circle'
                            : paymentMethod === 'transfer'
                              ? 'cloud-upload'
                              : 'shield-checkmark'
                        }
                        size={26}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.btnDeliverText} numberOfLines={1}>
                          {isAlreadyDelivered
                            ? 'Ya Entregado'
                            : paymentMethod === 'cash'
                              ? `CONFIRMAR EFECTIVO (${formatMoney(recalculatedTotal)})`
                              : paymentMethod === 'transfer'
                                ? `REGISTRAR TRANSFERENCIA (${formatMoney(recalculatedTotal)})`
                                : `CONFIRMAR CRÉDITO (${formatMoney(recalculatedTotal)})`}
                        </Text>
                        <Text style={styles.btnDeliverSub} numberOfLines={1}>
                          {paymentMethod === 'cash'
                            ? 'Sumar al Arqueo de Bolsillo'
                            : paymentMethod === 'transfer'
                              ? 'Guardar offline para conciliar en web'
                              : 'Guardar deuda con firma digital'}
                        </Text>
                      </View>
                    </>
                  )}
                </Pressable>

                <Pressable
                  disabled={processing || isAlreadyDelivered}
                  onPress={() => setRejectionVisible(true)}
                  style={({ pressed }) => [
                    styles.btnRejectSide,
                    pressed && styles.btnRejectPressed,
                  ]}
                >
                  <Ionicons color="#FFFFFF" name="close-circle" size={20} />
                  <Text style={styles.btnRejectSideText}>Rechazo Total</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal animationType="slide" transparent visible={itemNoveltyVisible}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <Ionicons color="#F59E0B" name="alert-circle" size={26} />
              <Text style={styles.modalTitle}>Devolución Parcial en Sitio</Text>
            </View>

            {selectedItem ? (
              <View style={styles.modalItemInfo}>
                <Text style={styles.modalItemName}>{selectedItem.name}</Text>
                <Text style={styles.modalItemSub}>
                  Total pedido: {selectedItem.quantity} {selectedItem.unit} • {formatMoney(selectedItem.unit_price)} c/u
                </Text>
              </View>
            ) : null}

            <Text style={styles.modalLabel}>¿Cuántas unidades devuelve el cliente?</Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setRejectedQuantity((prev) => Math.max(1, prev - 1))}
                style={styles.stepperBtn}
              >
                <Ionicons color="#FFFFFF" name="remove" size={24} />
              </Pressable>
              <View style={styles.stepperDisplay}>
                <Text style={styles.stepperDisplayText}>
                  {rejectedQuantity} {selectedItem?.unit ?? 'Unidades'}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  setRejectedQuantity((prev) =>
                    Math.min(selectedItem?.quantity || 10, prev + 1),
                  )
                }
                style={styles.stepperBtn}
              >
                <Ionicons color="#FFFFFF" name="add" size={24} />
              </Pressable>
            </View>

            <View style={styles.discountImpactBox}>
              <Text style={styles.discountImpactText}>
                Impacto en factura: -
                {formatMoney(
                  rejectedQuantity * (selectedItem?.unit_price || 0),
                )}
              </Text>
            </View>

            <Text style={styles.modalLabel}>Motivo de la devolución:</Text>
            <View style={styles.reasonsGrid}>
              {NOVELTY_REASONS.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setSelectedReason(r)}
                  style={[
                    styles.reasonChip,
                    selectedReason === r && styles.reasonChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonChipText,
                      selectedReason === r && styles.reasonChipTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable onPress={handleSaveItemNovelty} style={styles.confirmNoveltyBtn}>
              <Text style={styles.confirmBtnText}>Aplicar Devolución Parcial</Text>
            </Pressable>
            <Pressable
              onPress={() => setItemNoveltyVisible(false)}
              style={styles.modalCancelBtn}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal animationType="slide" transparent visible={rejectionVisible}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <Ionicons color="#EF4444" name="close-circle" size={26} />
              <Text style={styles.modalTitle}>Rechazar Todo el Pedido</Text>
            </View>

            <Text style={styles.modalLabel}>Motivo del rechazo completo:</Text>
            <View style={styles.reasonsList}>
              {REJECTION_REASONS.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setRejectionReason(r)}
                  style={[
                    styles.rejectionCard,
                    rejectionReason === r && styles.rejectionCardActive,
                  ]}
                >
                  <Ionicons
                    color={rejectionReason === r ? '#EF4444' : colors.textMuted}
                    name={
                      rejectionReason === r
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={22}
                  />
                  <Text style={styles.rejectionCardText}>{r}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={takingPhoto}
              onPress={takePodPhoto}
              style={[
                styles.podOptionCard,
                photoUri ? styles.podOptionCardActive : null,
                { marginBottom: 14, width: '100%' },
              ]}
            >
              {takingPhoto ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : photoUri ? (
                <View style={styles.podAttachedBox}>
                  <Image source={{ uri: photoUri }} style={styles.podPhotoThumb} />
                  <View style={{ flex: 1 }}>
                    <View style={styles.podAttachedBadge}>
                      <Ionicons color="#10B981" name="checkmark-circle" size={14} />
                      <Text style={styles.podAttachedBadgeText}>Evidencia Fotográfica Lista</Text>
                    </View>
                    <Text style={styles.podRetakeText}>Toca para cambiar foto</Text>
                  </View>
                </View>
              ) : (
                <View style={[styles.podInner, { flexDirection: 'row', gap: 10, paddingVertical: 10 }]}>
                  <Ionicons color="#38BDF8" name="camera" size={20} />
                  <Text style={styles.podButtonTitle}>Foto Fachada / Negocio Cerrado</Text>
                </View>
              )}
            </Pressable>

            <Pressable onPress={handleConfirmRejection} style={styles.confirmRejectBtn}>
              <Text style={styles.confirmBtnText}>Confirmar Rechazo Total</Text>
            </Pressable>
            <Pressable
              onPress={() => setRejectionVisible(false)}
              style={styles.modalCancelBtn}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <SignaturePadModal
        clientName={order.client_name}
        onClose={() => setSignatureModalVisible(false)}
        onSave={(data) => {
          setSignatureData(data);
          Alert.alert(
            'Firma Registrada',
            paymentMethod === 'credit'
              ? 'La firma digital de aceptación de crédito quedó guardada exitosamente.'
              : 'La firma digital del receptor quedó validada y asociada al pedido.',
          );
        }}
        visible={signatureModalVisible}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  errorText: {
    color: colors.text,
    fontSize: 16,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  stepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  stepTabActive: {
    backgroundColor: colors.surfaceAlt,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: colors.primary,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  stepLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  stepLabelActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  stepArrow: {
    paddingHorizontal: 4,
  },

  clientCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  clientTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  clientTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  orderNumber: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressTextCol: {
    flex: 1,
    gap: 2,
  },
  addressLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  addressText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  wazeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0284C7',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  wazeButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  totalLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  originalAmountCrossed: {
    color: colors.textMuted,
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  totalAmount: {
    color: '#10B981',
    fontSize: 24,
    fontWeight: '900',
  },

  section: {
    gap: spacing.sm,
  },
  manifestHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  manifestTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  manifestSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  checkAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  checkAllText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  itemsList: {
    gap: spacing.sm,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  itemCardConfirmed: {
    borderColor: '#10B981',
    backgroundColor: '#0C1C17',
  },
  itemCardHasReturn: {
    borderColor: '#F59E0B',
    backgroundColor: '#1E190E',
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  qtyBox: {
    width: 68,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  qtyBoxConfirmed: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10B981',
  },
  qtyBoxReturn: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: '#F59E0B',
  },
  qtyNumber: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 24,
  },
  qtyUnit: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  itemPriceSub: {
    color: colors.textMuted,
    fontSize: 12,
  },
  confirmedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  confirmedBannerText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  noveltyAlertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: radius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  noveltyAlertTitle: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '800',
  },
  noveltyAlertReason: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  noveltyAlertDelivered: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  itemActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 2,
  },
  btnItemConfirm: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 9,
  },
  btnItemConfirmActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  btnItemConfirmText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  btnItemConfirmTextActive: {
    color: '#FFFFFF',
  },
  btnItemNovelty: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 9,
  },
  btnItemNoveltyActive: {
    backgroundColor: '#D97706',
    borderColor: '#F59E0B',
  },
  btnItemNoveltyText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '800',
  },
  btnItemNoveltyTextActive: {
    color: '#FFFFFF',
  },
  btnItemUndo: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  manifestSummaryBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
    marginTop: spacing.xs,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  summaryTotalLine: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    marginTop: 2,
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  summaryTotalValue: {
    color: '#10B981',
    fontSize: 18,
    fontWeight: '900',
  },
  proceedToPaymentBtn: {
    backgroundColor: '#10B981',
    paddingVertical: spacing.md + 2,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
    marginTop: spacing.xs,
  },
  proceedToPaymentBtnText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  backToManifestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderColor: colors.border,
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  backToManifestText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },

  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  dropdownButtonActive: {
    borderColor: colors.primary,
  },
  dropdownSelectedLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dropdownIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  dropdownSelectedTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  badgeTag: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeTagText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dropdownSelectedDesc: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  dropdownMenu: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginTop: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemSelected: {
    backgroundColor: colors.surfaceAlt,
  },
  dropdownItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownItemTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  dropdownItemDesc: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },

  keypadSection: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  receivedDisplayBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  receivedDisplayLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  receivedDisplayText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: 4,
  },
  changeBadgeOk: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  changeBadgeMissing: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  changeBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  quickShortcutsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  shortcutBtnPrimary: {
    flex: 1.4,
    backgroundColor: '#10B981',
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutBtnTextPrimary: {
    color: '#04150F',
    fontSize: 12,
    fontWeight: '900',
  },
  shortcutBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  keypadGrid: {
    gap: spacing.xs + 2,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  keypadKey: {
    flex: 1,
    height: 52,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keypadKeySpecial: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  keypadKeyPressed: {
    backgroundColor: colors.primary,
  },
  keypadKeyText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },

  transferSectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  transferCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  transferIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  transferCardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  transferCardSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  soberButtonContainer: {
    gap: spacing.xs + 2,
    marginTop: spacing.xs,
  },
  btnSoberTransfer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#0284C7',
    paddingVertical: spacing.md + 4,
    borderRadius: radius.xl,
    shadowColor: '#0284C7',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  btnSoberTransferPressed: {
    backgroundColor: '#0369A1',
    transform: [{ scale: 0.98 }],
  },
  btnSoberTransferText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  soberPolicyHint: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  transferAttachedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#0C1A24',
    borderColor: '#38BDF8',
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  transferPreviewImg: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: '#000000',
  },
  transferAttachedDetails: {
    flex: 1,
    gap: 4,
  },
  transferSuccessTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  transferSuccessTagText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '800',
  },
  transferHintText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  retakePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  retakePhotoButtonText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },

  creditSectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  creditCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  creditIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 1,
    borderColor: '#A855F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditCardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  creditCardSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  btnSoberCredit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#9333EA',
    paddingVertical: spacing.md + 4,
    borderRadius: radius.xl,
    shadowColor: '#9333EA',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  btnSoberCreditPressed: {
    backgroundColor: '#7E22CE',
    transform: [{ scale: 0.98 }],
  },
  btnSoberCreditText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  creditAttachedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#1E1428',
    borderColor: '#A855F7',
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  creditSignatureIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#10B981',
    borderWidth: 1,
  },
  creditAttachedDetails: {
    flex: 1,
    gap: 4,
  },
  creditSuccessTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  creditSuccessTagText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '800',
  },
  creditHintText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  retakeSignatureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  retakeSignatureButtonText: {
    color: '#A855F7',
    fontSize: 12,
    fontWeight: '700',
  },

  podOptionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  podOptionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 90,
    justifyContent: 'center',
  },
  podOptionCardActive: {
    borderColor: '#10B981',
    backgroundColor: '#0F1E19',
  },
  podInner: {
    alignItems: 'center',
    gap: 4,
  },
  podButtonTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  podButtonSub: {
    color: colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
  },
  podAttachedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  podPhotoThumb: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: '#000000',
  },
  signatureThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: '#0C1C17',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#10B981',
    borderWidth: 1,
  },
  podAttachedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  podAttachedBadgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  podRetakeText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },

  closeActionsSection: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  closeButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btnDeliverComplete: {
    flex: 2.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#10B981',
    borderRadius: radius.xl,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.md,
    shadowColor: '#10B981',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  btnDeliverCompleteBlue: {
    backgroundColor: '#38BDF8',
    shadowColor: '#38BDF8',
  },
  btnDeliverCompletePurple: {
    backgroundColor: '#A855F7',
    shadowColor: '#A855F7',
  },
  btnDeliverPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  btnDeliverText: {
    color: '#04150F',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  btnDeliverSub: {
    color: '#04150F',
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.85,
  },
  btnDisabled: {
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  btnRejectSide: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#DC2626',
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  btnRejectSideText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  btnRejectPressed: {
    backgroundColor: '#B91C1C',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl + 20 : spacing.xl,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  modalItemInfo: {
    backgroundColor: colors.surfaceAlt,
    padding: spacing.sm + 4,
    borderRadius: radius.md,
    borderColor: colors.border,
    borderWidth: 1,
  },
  modalItemName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  modalItemSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  modalLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepperDisplay: {
    minWidth: 140,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: radius.lg,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepperDisplayText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  discountImpactBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  discountImpactText: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '800',
  },
  reasonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  reasonChip: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  reasonChipActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    borderColor: '#F59E0B',
  },
  reasonChipText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  reasonChipTextActive: {
    color: '#F59E0B',
    fontWeight: '800',
  },
  confirmNoveltyBtn: {
    backgroundColor: '#F59E0B',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  confirmRejectBtn: {
    backgroundColor: '#EF4444',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  modalCancelBtn: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  modalCancelText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  reasonsList: {
    gap: spacing.xs + 2,
  },
  rejectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rejectionCardActive: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  rejectionCardText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
});
```

### MicromasterMovil/src/app/(tabs)/orders_delivery/index.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusPill } from '@/components/StatusPill';
import { MODULE_IDS, roleLabel } from '@/constants/roles';
import { colors, radius, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';
import { RoleGate } from '@/components/RoleGate';
import { deliveryService } from '@/services/delivery.service';
import { offlineService } from '@/services/offline.service';
import type { DeliveryRoute, RouteStop, RouteSummary } from '@/types/models';
import { formatDate, formatMoney, formatNumber, statusTone } from '@/utils/format';

function routeMeta(route: DeliveryRoute): string[] {
  const parts: string[] = [];
  if (route.scheduled_date) parts.push(formatDate(route.scheduled_date));
  if (route.distance_km != null) parts.push(`${formatNumber(route.distance_km, 1)} km`);
  if (route.duration_min != null) parts.push(`${Math.round(route.duration_min)} min`);
  return parts;
}

function stopTone(stop: RouteStop): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  return statusTone(stop.status);
}

function paymentLabel(stop: RouteStop): string | null {
  if (stop.payment_status === 'completed') return 'Cobrado';
  if (stop.payment_status === 'confirmed') return 'Confirmado';
  if (stop.payment_status === 'pending') return 'Por cobrar';
  return null;
}

export default function OrdersDeliveryScreen() {
  const { user } = useSession();

  const [routes, setRoutes] = useState<DeliveryRoute[]>([]);
  const [summary, setSummary] = useState<RouteSummary>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fallbackToOffline = useCallback(async () => {
    const offlineOrders = await offlineService.getOrders();
    if (offlineOrders.length === 0) {
      setRoutes([]);
      setSummary({});
      setError(null);
      return;
    }

    const grouped = new Map<number, typeof offlineOrders>();
    offlineOrders.forEach((o) => {
      const key = Number(o.route_id ?? o.route?.id ?? 0);
      const list = grouped.get(key) ?? [];
      list.push(o);
      grouped.set(key, list);
    });

    const builtRoutes: DeliveryRoute[] = Array.from(grouped.entries()).map(([routeId, list]) => {
      const first = list[0];
      const stops: RouteStop[] = list.map((o) => ({
        order_id: Number(o.id),
        client_name: o.client_name,
        destination: o.destination,
        latitude: o.latitude ?? null,
        longitude: o.longitude ?? null,
        status: o.status,
        payment_status: o.payment_status,
        amount: o.amount ?? 0,
      }));

      const deliveredCount = stops.filter((s) => s.status === 'delivered').length;
      const progress = stops.length > 0 ? Math.round((deliveredCount / stops.length) * 100) : 0;
      const zoneName = first?.route?.delivery_zone ?? first?.delivery_zone ?? 'Popayán';

      return {
        id: routeId || 1,
        route_code: first?.route?.route_code ?? (routeId ? `RUTA-${routeId}` : 'RUTA-CACHÉ'),
        delivery_zone: zoneName,
        destination: first?.route?.destination ?? `Zona ${zoneName}`,
        status: deliveredCount === stops.length ? 'completed' : 'in_progress',
        status_label: deliveredCount === stops.length ? 'Completada' : 'En Ruta (Caché)',
        scheduled_date: new Date().toISOString(),
        progress,
        stops_count: stops.length,
        delivered_count: deliveredCount,
        stops,
        open_incidents: 0,
      };
    });

    const completedCount = builtRoutes.filter((r) => r.status === 'completed').length;
    setRoutes(builtRoutes);
    setSummary({
      total: builtRoutes.length,
      active: builtRoutes.length - completedCount,
      completed: completedCount,
      open_incidents: 0,
    });
    setError(null);
  }, []);

  const load = useCallback(() => {
    deliveryService
      .getRoutes()
      .then((result) => {
        if (result.routes && result.routes.length > 0) {
          setRoutes(result.routes);
          setSummary(result.summary);
          setError(null);
        } else {
          void fallbackToOffline();
        }
      })
      .catch(() => {
        void fallbackToOffline();
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, [fallbackToOffline]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const retry = useCallback(() => {
    setLoading(true);
    load();
  }, [load]);

  const openOrder = useCallback((orderId: number | string) => {
    router.push({
      pathname: '/orders_delivery/[id]',
      params: { id: String(orderId) },
    });
  }, []);

  const chips = [
    { key: 'total', label: 'Rutas', value: summary.total ?? routes.length, icon: 'git-branch-outline' as const, tone: 'info' as const },
    { key: 'active', label: 'Activas', value: summary.active ?? 0, icon: 'play-outline' as const, tone: 'warning' as const },
    { key: 'completed', label: 'Completadas', value: summary.completed ?? 0, icon: 'checkmark-done-outline' as const, tone: 'success' as const },
    { key: 'incidents', label: 'Incidencias', value: summary.open_incidents ?? 0, icon: 'warning-outline' as const, tone: 'danger' as const },
  ];

  const chipColors: Record<string, string> = {
    info: colors.info,
    warning: colors.warning,
    success: colors.success,
    danger: colors.danger,
  };

  return (
    <RoleGate module={MODULE_IDS.orders}>
      <Screen
        edges={['top']}
        header={
          <ScreenHeader
            subtitle={`${roleLabel(user?.role)} · ${user?.name ?? ''}`}
            title="Rutas asignadas"
          />
        }
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              colors={[colors.primary]}
              tintColor={colors.primary}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.chips}>
            {chips.map((chip) => (
              <View key={chip.key} style={styles.chip}>
                <Ionicons color={chipColors[chip.tone]} name={chip.icon} size={16} />
                <Text style={styles.chipValue}>{formatNumber(chip.value)}</Text>
                <Text style={styles.chipLabel}>{chip.label}</Text>
              </View>
            ))}
          </View>

          {error ? (
            <Card accent>
              <View style={styles.errorRow}>
                <Ionicons color={colors.danger} name="cloud-offline-outline" size={20} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
              <AppButton icon="refresh-outline" title="Reintentar" variant="secondary" onPress={retry} />
            </Card>
          ) : null}

          {loading && !error ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.loadingText}>Cargando rutas y paradas…</Text>
            </View>
          ) : null}

          {!loading && !error && routes.length === 0 ? (
            <Card>
              <EmptyState
                icon="map-outline"
                message="Cuando el equipo de logística te asigne una ruta aparecerá aquí."
                title="Sin rutas asignadas"
              />
            </Card>
          ) : null}

          {routes.map((route) => {
            const stops = route.stops ?? [];
            const meta = routeMeta(route);

            return (
              <Card key={route.id}>
                <View style={styles.routeHead}>
                  <View style={styles.routeCode}>
                    <Ionicons color={colors.primary} name="navigate" size={16} />
                    <Text style={styles.routeCodeText}>{route.route_code}</Text>
                  </View>
                  <StatusPill label={route.status_label ?? route.status} tone={statusTone(route.status)} />
                </View>

                <Text style={styles.routeDestination} numberOfLines={2}>
                  {route.destination ?? 'Destino sin definir'}
                </Text>

                <View style={styles.metaRow}>
                  {meta.map((item) => (
                    <View key={item} style={styles.metaChip}>
                      <Text style={styles.metaText}>{item}</Text>
                    </View>
                  ))}
                  {(route.open_incidents ?? 0) > 0 ? (
                    <View style={[styles.metaChip, styles.metaChipDanger]}>
                      <Ionicons color={colors.danger} name="warning" size={12} />
                      <Text style={[styles.metaText, styles.metaTextDanger]}>
                        {route.open_incidents} abierta(s)
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(route.progress ?? 0, 100)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressLabel}>
                  {route.delivered_count ?? 0}/{route.stops_count ?? stops.length} paradas ·{' '}
                  {route.progress ?? 0}% completado
                </Text>

                <View style={styles.stopsBox}>
                  <Text style={styles.stopsTitle}>Paradas de entrega</Text>
                  {stops.length === 0 ? (
                    <EmptyState icon="location-outline" title="Sin paradas con coordenadas" />
                  ) : (
                    stops.map((stop, index) => {
                      const label = paymentLabel(stop);
                      return (
                        <Pressable
                          key={`${stop.order_id}-${index}`}
                          onPress={() => openOrder(stop.order_id)}
                          style={({ pressed }) => [styles.stopRow, pressed && styles.stopRowPressed]}
                        >
                          <View style={styles.stopIndex}>
                            <Text style={styles.stopIndexText}>{index + 1}</Text>
                          </View>
                          <View style={styles.stopInfo}>
                            <Text style={styles.stopClient} numberOfLines={1}>
                              {stop.client_name ?? `Pedido #${stop.order_id}`}
                            </Text>
                            <Text style={styles.stopDestination} numberOfLines={1}>
                              {stop.destination ?? 'Sin dirección'}
                            </Text>
                            <View style={styles.stopPills}>
                              <StatusPill label={statusLabel(stop.status)} tone={stopTone(stop)} />
                              {label ? (
                                <StatusPill
                                  label={label}
                                  tone={stop.payment_status === 'pending' ? 'warning' : 'success'}
                                />
                              ) : null}
                            </View>
                          </View>
                          <View style={styles.stopRight}>
                            <Text style={styles.stopAmount}>{formatMoney(stop.amount)}</Text>
                            <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
                          </View>
                        </Pressable>
                      );
                    })
                  )}
                </View>
              </Card>
            );
          })}
        </ScrollView>
      </Screen>
    </RoleGate>
  );
}

function statusLabel(status?: string): string {
  switch (status) {
    case 'pending':
      return 'Pendiente';
    case 'assigned':
      return 'Asignado';
    case 'in_transit':
      return 'En tránsito';
    case 'delivered':
      return 'Entregado';
    case 'cancelled':
      return 'Cancelado';
    default:
      return status ?? 'Sin estado';
  }
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
  },
  chipValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  chipLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  routeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  routeCode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  routeCodeText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  routeDestination: {
    color: colors.textMuted,
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  metaChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaChipDanger: {
    borderColor: `${colors.danger}66`,
    backgroundColor: colors.dangerSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  metaTextDanger: {
    color: colors.danger,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  stopsBox: {
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  stopsTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
  },
  stopRowPressed: {
    opacity: 0.8,
    borderColor: colors.primary,
  },
  stopIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: `${colors.primary}66`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopIndexText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  stopInfo: {
    flex: 1,
    gap: 2,
  },
  stopClient: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  stopDestination: {
    color: colors.textMuted,
    fontSize: 12,
  },
  stopPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: 2,
  },
  stopRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  stopAmount: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
});
```

### MicromasterMovil/src/app/(tabs)/profile.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { colors, radius, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';

export default function ProfileScreen() {
  const { user, signOut, refreshUser } = useSession();
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const normalizedName = user?.name?.trim() ? user.name.trim() : 'Sin nombre';

  const initials = normalizedName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const onSignOut = () => {
    Alert.alert('Cerrar sesión', '¿Deseas cerrar tu turno en MicroMaster?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Turno',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshUser();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Perfil Operativo</Text>

        <Card accent>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.profileText}>
              <Text style={styles.name}>{normalizedName}</Text>
              <Text style={styles.email}>{user?.email ?? '—'}</Text>
            </View>
          </View>

          <View style={styles.rolePill}>
            <Ionicons color={colors.primary} name="shield-checkmark-outline" size={14} />
            <Text style={styles.roleText}>{user?.role_label ?? user?.role ?? 'Operador'}</Text>
          </View>
        </Card>

        <Card
          header={
            <Text style={styles.sectionTitle}>Credenciales de Planta & RBAC</Text>
          }
        >
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nombre</Text>
            <Text style={styles.infoValue}>{normalizedName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Correo Corporativo</Text>
            <Text style={styles.infoValue}>{user?.email ?? '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Documento (CC / NIT)</Text>
            <Text style={styles.infoValue}>{user?.identity_document ?? '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Celular de Turno</Text>
            <Text style={styles.infoValue}>{user?.phone ?? '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Operador</Text>
            <Text style={styles.infoValue}>#{String(user?.id ?? '—')}</Text>
          </View>
        </Card>

        <AppButton
          icon="refresh-outline"
          loading={refreshing}
          title="Sincronizar Perfil"
          variant="secondary"
          onPress={onRefresh}
        />

        <AppButton
          icon="log-out-outline"
          loading={signingOut}
          title="Finalizar Turno / Salir"
          variant="danger"
          onPress={onSignOut}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.sm + 4,
    paddingVertical: spacing.sm + 4,
    paddingBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  email: {
    color: colors.textMuted,
    fontSize: 13,
  },
  rolePill: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
  },
  roleText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  infoValue: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
});
```

### MicromasterMovil/src/app/(tabs)/settings.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { colors, radius, spacing } from '@/constants/theme';
import { API_BASE_URL, getActiveApiBaseUrl, pingBackend } from '@/services/api';

interface SettingRowProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SettingRow({ icon, title, subtitle, value, onValueChange }: SettingRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons color={colors.primary} name={icon} size={18} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        trackColor={{ false: colors.border, true: colors.primaryPressed }}
        thumbColor={value ? colors.primary : colors.textMuted}
        value={value}
        onValueChange={onValueChange}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [biometrics, setBiometrics] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState<string | null>(null);
  const [connectionOk, setConnectionOk] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState(API_BASE_URL);

  useEffect(() => {
    getActiveApiBaseUrl()
      .then((url) => setActiveEndpoint(url))
      .catch(() => undefined);
  }, []);

  const testConnection = async () => {
    setTesting(true);
    setConnectionMessage(null);
    try {
      const current = await getActiveApiBaseUrl();
      setActiveEndpoint(current);
      const result = await pingBackend(current);
      setConnectionOk(result.ok);
      setConnectionMessage(result.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Ajustes de Terminal</Text>
        <Text style={styles.subtitle}>Telemetría, sincronización y servidor de planta</Text>

        <Card
          header={
            <Text style={styles.sectionTitle}>Preferencias</Text>
          }
        >
          <SettingRow
            icon="notifications-outline"
            subtitle="Alertas de envíos y rutas"
            title="Notificaciones"
            value={notifications}
            onValueChange={setNotifications}
          />
          <SettingRow
            icon="sync-outline"
            subtitle="Actualiza datos en segundo plano"
            title="Sincronización automática"
            value={autoSync}
            onValueChange={setAutoSync}
          />
          <SettingRow
            icon="finger-print-outline"
            subtitle="Acceso rápido con biometría"
            title="Bloqueo biométrico"
            value={biometrics}
            onValueChange={setBiometrics}
          />
        </Card>

        <Card
          header={
            <Text style={styles.sectionTitle}>Conexión con MicroMaster Web</Text>
          }
        >
          <View style={styles.endpointBox}>
            <Ionicons color={colors.textMuted} name="server-outline" size={16} />
            <Text selectable style={styles.endpointText}>
              {activeEndpoint}
            </Text>
          </View>

          <AppButton
            icon="wifi-outline"
            loading={testing}
            title="Probar conexión"
            variant="secondary"
            onPress={testConnection}
          />

          {connectionMessage ? (
            <View
              style={[
                styles.statusBox,
                { borderColor: connectionOk ? colors.primary : colors.danger },
              ]}
            >
              <Ionicons
                color={connectionOk ? colors.primary : colors.danger}
                name={connectionOk ? 'checkmark-circle' : 'close-circle'}
                size={18}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: connectionOk ? colors.primary : colors.danger },
                ]}
              >
                {connectionMessage}
              </Text>
            </View>
          ) : null}

          <Text style={styles.hint}>
            Configura la IP de tu backend Laravel en la variable EXPO_PUBLIC_API_URL (archivo .env).
          </Text>
        </Card>

        <Card
          header={
            <Text style={styles.sectionTitle}>Acerca de</Text>
          }
        >
          <View style={styles.aboutRow}>
            <Text style={styles.rowTitle}>Versión</Text>
            <Text style={styles.rowSubtitle}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.rowTitle}>Plataforma</Text>
            <Text style={styles.rowSubtitle}>Expo Go · React Native</Text>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: -spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  rowSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  endpointBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  endpointText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontFamily: 'monospace',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
```

### MicromasterMovil/src/app/index.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';

export default function Index() {
  const { isAuthenticated, isLoading } = useSession();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <Ionicons color={colors.primary} name="cube" size={48} />
        <Text style={styles.brand}>MicroMaster</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.md }} />
      </View>
    );
  }

  return <Redirect href={isAuthenticated ? '/(tabs)' : '/login'} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  brand: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
```

### MicromasterMovil/src/app/login.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, radius, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';
import {
  getActiveApiBaseUrl,
  pingBackend,
  resetCustomApiBaseUrl,
  setCustomApiBaseUrl,
} from '@/services/api';
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errors';

export default function LoginScreen() {
  const { signIn } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [serverUrl, setServerUrl] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverPingStatus, setServerPingStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle');
  const [serverPingMessage, setServerPingMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    getActiveApiBaseUrl().then((url) => {
      if (!active) return;
      setServerUrl(url);
      setServerPingStatus('checking');
      pingBackend(url).then((res) => {
        if (!active) return;
        setServerPingStatus(res.ok ? 'ok' : 'error');
        setServerPingMessage(res.message);
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveServerUrl = async () => {
    if (!serverUrl.trim()) return;
    setServerPingStatus('checking');
    await setCustomApiBaseUrl(serverUrl.trim());
    const res = await pingBackend(serverUrl.trim());
    setServerPingStatus(res.ok ? 'ok' : 'error');
    setServerPingMessage(res.message);
  };

  const onSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = 'El correo es obligatorio.';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Ingresa un correo válido.';
    if (!password) errors.password = 'La contraseña es obligatoria.';

    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(getApiErrorMessage(err));
      setFieldErrors(getApiValidationErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Ionicons color={colors.onPrimary} name="cube" size={26} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.brandTitleRow}>
                <Text style={styles.title}>MicroMaster</Text>
                <View style={styles.ColdBadge}>
                  <Text style={styles.ColdBadgeText}>BPM · FEFO B2B</Text>
                </View>
              </View>
              <Text style={styles.subtitle}>Terminal Móvil de Bodega, Planta y Reparto B2B</Text>
            </View>
          </View>

          <Card>
            <Text style={styles.cardTitle}>Ingreso de Turno Operativo</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons color={colors.danger} name="alert-circle" size={18} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TextField
              autoCapitalize="none"
              autoComplete="email"
              error={fieldErrors.email}
              icon="mail-outline"
              keyboardType="email-address"
              label="Correo Corporativo"
              placeholder="operador@micromaster.com"
              value={email}
              onChangeText={setEmail}
            />

            <TextField
              autoCapitalize="none"
              autoComplete="password"
              error={fieldErrors.password}
              icon="lock-closed-outline"
              label="Contraseña de Turno"
              placeholder="••••••••"
              secure
              value={password}
              onChangeText={setPassword}
            />

            <AppButton
              icon="log-in-outline"
              loading={loading}
              title="Iniciar Turno"
              onPress={onSubmit}
            />

            <Pressable
              style={styles.serverInfoBar}
              onPress={() => setShowServerConfig(!showServerConfig)}
            >
              <View
                style={[
                  styles.statusDot,
                  serverPingStatus === 'ok'
                    ? styles.statusDotOk
                    : serverPingStatus === 'checking'
                      ? styles.statusDotChecking
                      : styles.statusDotError,
                ]}
              />
              <Text numberOfLines={1} style={styles.serverInfoText}>
                {serverUrl || 'Detectando servidor...'}
              </Text>
              <Ionicons
                color={colors.textMuted}
                name={showServerConfig ? 'chevron-up' : 'settings-outline'}
                size={16}
              />
            </Pressable>

            {showServerConfig ? (
              <View style={styles.serverConfigBox}>
                <Text style={styles.serverConfigTitle}>Configuración de Servidor API</Text>

                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  <Pressable
                    style={styles.quickPresetChip}
                    onPress={() => {
                      setServerUrl('http://10.0.2.2:8000/api');
                    }}
                  >
                    <Text style={styles.quickPresetChipText}>📱 Emulador (10.0.2.2:8000/api)</Text>
                  </Pressable>
                </View>

                <TextField
                  autoCapitalize="none"
                  label="URL de API Laravel"
                  placeholder="http://10.0.2.2:8000/api"
                  value={serverUrl}
                  onChangeText={setServerUrl}
                />
                {serverPingMessage ? (
                  <Text
                    style={[
                      styles.serverPingText,
                      serverPingStatus === 'ok' ? styles.textSuccess : styles.textDanger,
                    ]}
                  >
                    {serverPingMessage}
                  </Text>
                ) : null}
                <View style={styles.serverActionRow}>
                  <Pressable
                    style={({ pressed }) => [styles.serverActionBtn, pressed && { opacity: 0.85 }]}
                    onPress={handleSaveServerUrl}
                  >
                    <Ionicons color={colors.onPrimary} name="save-outline" size={15} />
                    <Text style={styles.serverActionBtnText}>Guardar y Probar</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.serverResetBtn, pressed && { opacity: 0.85 }]}
                    onPress={async () => {
                      await resetCustomApiBaseUrl();
                      const def = await getActiveApiBaseUrl();
                      setServerUrl(def);
                      const res = await pingBackend(def);
                      setServerPingStatus(res.ok ? 'ok' : 'error');
                      setServerPingMessage(res.message);
                    }}
                  >
                    <Ionicons color={colors.textMuted} name="refresh-outline" size={15} />
                    <Text style={styles.serverResetBtnText}>Restablecer</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Cuentas internas provisionadas por el Administrador de MicroMaster
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    paddingHorizontal: 2,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  ColdBadge: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ColdBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 12,
  },
  serverInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotOk: {
    backgroundColor: colors.primary,
  },
  statusDotChecking: {
    backgroundColor: colors.warning,
  },
  statusDotError: {
    backgroundColor: colors.danger,
  },
  serverInfoText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  serverConfigBox: {
    backgroundColor: colors.surfaceAlt,
    padding: spacing.sm + 4,
    borderRadius: radius.sm,
    borderColor: colors.border,
    borderWidth: 1,
    gap: spacing.xs + 2,
  },
  quickPresetChip: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quickPresetChipText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  serverConfigTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  serverPingText: {
    fontSize: 11,
  },
  textSuccess: {
    color: colors.primary,
  },
  textDanger: {
    color: colors.danger,
  },
  serverActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  serverActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  serverActionBtnText: {
    color: colors.onPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  serverResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
  },
  serverResetBtnText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
```

### MicromasterMovil/src/app/warehouse/audit-select.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing } from '@/constants/theme';

export default function WarehouseAuditSelectScreen() {
  const insets = useSafeAreaInsets();

  const handleSelectMission = (nature: 'INSUMO' | 'PRODUCTO_TERMINADO') => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    router.push({
      pathname: '/warehouse/audit',
      params: { nature },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color="#FFFFFF" name="arrow-back" size={24} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Auditoría de Inventario</Text>
          <Text style={styles.headerSub}>Selección de Misión de Conteo</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>MISIÓN</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.promptCard}>
          <Text style={styles.promptQuestion}>¿Qué área vas a auditar?</Text>
          <Text style={styles.promptDesc}>
            Selecciona el tipo de inventario físico para cargar la lista guiada sin amontonamiento ni confusión visual:
          </Text>
        </View>

        <Pressable
          onPress={() => handleSelectMission('INSUMO')}
          style={({ pressed }) => [
            styles.giantMissionBtn,
            styles.missionBtnInsumos,
            pressed && styles.missionBtnPressed,
          ]}
        >
          <View style={styles.btnContentRow}>
            <View style={[styles.iconContainer, { backgroundColor: '#064E3B' }]}>
              <Ionicons color="#34D399" name="scale" size={42} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <Text style={styles.missionTitle}>🌾 Insumos / Materia Prima</Text>
                <View style={styles.badgeGreen}>
                  <Text style={styles.badgeGreenText}>Modo Báscula</Text>
                </View>
              </View>
              <Text style={styles.missionDesc}>
                Carnes (bola negra, pernil), pollo a granel, harina y canecas líquidas.
              </Text>
              <View style={styles.ruleNoticeRow}>
                <Ionicons color="#A7F3D0" name="checkmark-done" size={14} />
                <Text style={styles.ruleNoticeText}>
                  Solo Kilogramos y Litros (Kg / L) · Cero cajas o pacas
                </Text>
              </View>
            </View>
          </View>
        </Pressable>

        <Pressable
          onPress={() => handleSelectMission('PRODUCTO_TERMINADO')}
          style={({ pressed }) => [
            styles.giantMissionBtn,
            styles.missionBtnPT,
            pressed && styles.missionBtnPressed,
          ]}
        >
          <View style={styles.btnContentRow}>
            <View style={[styles.iconContainer, { backgroundColor: '#0C4A6E' }]}>
              <Ionicons color="#38BDF8" name="cube" size={42} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <Text style={styles.missionTitle}>📦 Producto Terminado</Text>
                <View style={styles.badgeBlue}>
                  <Text style={styles.badgeBlueText}>Modo Conteo</Text>
                </View>
              </View>
              <Text style={styles.missionDesc}>
                Embutidos empacados, pacas de gaseosa, aceites embotellados y snacks.
              </Text>
              <View style={styles.ruleNoticeRow}>
                <Ionicons color="#BAE6FD" name="checkmark-done" size={14} />
                <Text style={styles.ruleNoticeText}>
                  Solo Cantidades Cerradas (Cajas / Pacas) · Cero pesos o gramos
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0F172A',
  },
  backBtn: {
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: '#1E293B',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  headerBadge: {
    backgroundColor: '#78350F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  headerBadgeText: {
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '900',
  },
  content: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 20,
  },
  promptCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  promptQuestion: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
  },
  promptDesc: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  giantMissionBtn: {
    borderRadius: radius.xl,
    padding: spacing.md,
    minHeight: 140,
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    borderWidth: 2,
  },
  missionBtnInsumos: {
    backgroundColor: '#022C22',
    borderColor: '#10B981',
  },
  missionBtnPT: {
    backgroundColor: '#082F49',
    borderColor: '#38BDF8',
  },
  missionBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 68,
    height: 68,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  missionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },
  badgeGreen: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  badgeGreenText: {
    color: '#A7F3D0',
    fontSize: 11,
    fontWeight: '800',
  },
  badgeBlue: {
    backgroundColor: '#0C4A6E',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#7DD3FC',
  },
  badgeBlueText: {
    color: '#BAE6FD',
    fontSize: 11,
    fontWeight: '800',
  },
  missionDesc: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 18,
  },
  ruleNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  ruleNoticeText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
});
```

### MicromasterMovil/src/app/warehouse/audit.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomNumpad } from '@/components/CustomNumpad';
import { radius, spacing } from '@/constants/theme';
import {
  warehouseService,
  type AuditBatch,
  type AuditNature,
  type AuditPlan,
  type AuditReason,
  type AuditZone,
  type UnlistedItem,
} from '@/services/warehouse.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function WarehouseAuditScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ nature?: string }>();

  const activeNature: AuditNature =
    params.nature === 'PRODUCTO_TERMINADO' ? 'PRODUCTO_TERMINADO' : 'INSUMO';

  const [zones, setZones] = useState<AuditZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('');
  const [auditPlan, setAuditPlan] = useState<AuditPlan | null>(null);
  const [unlistedItems, setUnlistedItems] = useState<UnlistedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [expandedProductIds, setExpandedProductIds] = useState<Record<number, boolean>>({});

  const [weighTarget, setWeighTarget] = useState<{
    productId: number;
    productName: string;
    unit: string;
    tareApplicable: boolean;
    defaultTarePerCrate: number;
    batch: AuditBatch;
  } | null>(null);
  const [weighActiveField, setWeighActiveField] = useState<'gross' | 'crates'>('gross');
  const [grossInput, setGrossInput] = useState('');
  const [cratesInput, setCratesInput] = useState('0');
  const [showWeighModal, setShowWeighModal] = useState(false);

  const [countTarget, setCountTarget] = useState<{
    productId: number;
    productName: string;
    unit: string;
    batch: AuditBatch;
  } | null>(null);
  const [countInput, setCountInput] = useState('');
  const [showCountModal, setShowCountModal] = useState(false);

  const [pendingDiscrepancy, setPendingDiscrepancy] = useState<{
    productId: number;
    productName: string;
    batchId: number;
    batchCode: string;
    unit: string;
    expectedQty: number;
    physicalQty: number;
    difference: number;
  } | null>(null);
  const [showJustificationModal, setShowJustificationModal] = useState(false);

  const [showUnlistedModal, setShowUnlistedModal] = useState(false);
  const [unlistedIngredientId, setUnlistedIngredientId] = useState<number | null>(null);
  const [unlistedBatch, setUnlistedBatch] = useState('');
  const [unlistedExpiration, setUnlistedExpiration] = useState('');
  const [unlistedQty, setUnlistedQty] = useState('');
  const [unlistedUnit, setUnlistedUnit] = useState('kg');
  const [unlistedActiveField, setUnlistedActiveField] = useState<'qty' | null>(null);

  const applyPlanExpansion = useCallback((plan: AuditPlan) => {
    setAuditPlan(plan);
    const initialExpanded: Record<number, boolean> = {};
    plan.products.forEach((p, idx) => {
      initialExpanded[p.id] = idx === 0;
    });
    setExpandedProductIds(initialExpanded);
    if (plan.products.length > 0) {
      setUnlistedIngredientId(plan.products[0].id);
      setUnlistedUnit(plan.products[0].unit);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const z = await warehouseService.getAuditZones(activeNature);
      setZones(z);
      if (z.length > 0) {
        const defaultZoneId = z[0].id;
        setSelectedZoneId(defaultZoneId);
        const plan = await warehouseService.getAuditPlan(defaultZoneId, activeNature);
        applyPlanExpansion(plan);
      } else {
        setSelectedZoneId('');
        setAuditPlan({
          zone_id: '',
          zone_name: 'Sin zonas activas',
          nature: activeNature,
          status: 'EMPTY',
          products: [],
        });
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeNature, applyPlanExpansion]);

  const handleSelectZone = useCallback(
    async (zoneId: string) => {
      setSelectedZoneId(zoneId);
      setLoading(true);
      setError(null);
      try {
        const plan = await warehouseService.getAuditPlan(zoneId, activeNature);
        applyPlanExpansion(plan);
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [activeNature, applyPlanExpansion],
  );

  useEffect(() => {
    let active = true;
    warehouseService
      .getAuditZones(activeNature)
      .then((z) => {
        if (!active) return null;
        setError(null);
        setZones(z);
        if (z.length > 0) {
          const defaultZoneId = z[0].id;
          setSelectedZoneId(defaultZoneId);
          return warehouseService.getAuditPlan(defaultZoneId, activeNature);
        }
        setSelectedZoneId('');
        setAuditPlan({
          zone_id: '',
          zone_name: 'Sin zonas activas',
          nature: activeNature,
          status: 'EMPTY',
          products: [],
        });
        return null;
      })
      .then((plan) => {
        if (!active || !plan) return;
        applyPlanExpansion(plan);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeNature, applyPlanExpansion]);

  const toggleExpand = (productId: number) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
    }
    setExpandedProductIds((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleConfirmBatch = async (productId: number, batch: AuditBatch) => {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }

    try {
      await warehouseService.confirmBatch(batch.id);
      setAuditPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              batches: p.batches.map((b) => {
                if (b.id !== batch.id) return b;
                return {
                  ...b,
                  status: 'CONFIRMED',
                  physical_quantity: b.expected_quantity,
                  discrepancy_reason: null,
                };
              }),
            };
          }),
        };
      });
    } catch (err) {
      Alert.alert('Error al Confirmar Lote', getApiErrorMessage(err));
    }
  };

  const handleOpenWeighModal = (productId: number, productName: string, unit: string, batch: AuditBatch) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setWeighTarget({
      productId,
      productName,
      unit,
      tareApplicable: isScaleMode,
      defaultTarePerCrate: 1.8,
      batch,
    });
    setGrossInput(String(batch.physical_quantity || batch.expected_quantity));
    setCratesInput('0');
    setWeighActiveField('gross');
    setShowWeighModal(true);
  };

  const handleConfirmWeighing = () => {
    if (!weighTarget) return;
    setShowWeighModal(false);

    const gross = parseFloat(grossInput) || 0;
    const crates = parseInt(cratesInput, 10) || 0;
    const tarePerCrate = weighTarget.tareApplicable ? weighTarget.defaultTarePerCrate : 0;
    const totalTare = Math.round(crates * tarePerCrate * 10) / 10;
    const calculatedNet = Math.max(0, Math.round((gross - totalTare) * 10) / 10);
    const expected = weighTarget.batch.expected_quantity;

    if (Math.abs(calculatedNet - expected) < 0.0001) {
      void handleConfirmBatch(weighTarget.productId, weighTarget.batch);
      setWeighTarget(null);
      return;
    }

    setPendingDiscrepancy({
      productId: weighTarget.productId,
      productName: weighTarget.productName,
      batchId: weighTarget.batch.id,
      batchCode: weighTarget.batch.batch_code,
      unit: weighTarget.unit,
      expectedQty: expected,
      physicalQty: calculatedNet,
      difference: Math.round((calculatedNet - expected) * 100) / 100,
    });
    setShowJustificationModal(true);
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
    }
  };

  const handleOpenCountModal = (productId: number, productName: string, unit: string, batch: AuditBatch) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setCountTarget({
      productId,
      productName,
      unit,
      batch,
    });
    setCountInput(String(batch.physical_quantity || batch.expected_quantity));
    setShowCountModal(true);
  };

  const handleConfirmCounting = (val: string) => {
    if (!countTarget) return;
    setShowCountModal(false);

    const physical = parseFloat(val) || 0;
    const expected = countTarget.batch.expected_quantity;

    if (Math.abs(physical - expected) < 0.0001) {
      void handleConfirmBatch(countTarget.productId, countTarget.batch);
      setCountTarget(null);
      return;
    }

    setPendingDiscrepancy({
      productId: countTarget.productId,
      productName: countTarget.productName,
      batchId: countTarget.batch.id,
      batchCode: countTarget.batch.batch_code,
      unit: countTarget.unit,
      expectedQty: expected,
      physicalQty: physical,
      difference: Math.round((physical - expected) * 100) / 100,
    });
    setShowJustificationModal(true);
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
    }
  };

  const handleSaveDiscrepancyReason = async (reason: AuditReason) => {
    if (!pendingDiscrepancy) return;
    const { productId, batchId, physicalQty } = pendingDiscrepancy;

    setShowJustificationModal(false);
    setSubmitting(true);

    try {
      const res = await warehouseService.adjustBatch({
        batchId,
        physicalQuantity: physicalQty,
        reason,
        notes: `Auditoría móvil (${activeNature === 'INSUMO' ? 'Modo Báscula' : 'Modo Conteo'}) en zona ${selectedZoneId || 'General'}`,
      });

      try {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
      }

      setAuditPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              batches: p.batches.map((b) => {
                if (b.id !== batchId) return b;
                return {
                  ...b,
                  status: 'DISCREPANCY',
                  physical_quantity: physicalQty,
                  discrepancy_reason: reason,
                };
              }),
            };
          }),
        };
      });

      if (res.approval_created) {
        Alert.alert(
          '⚠️ Solicitud de Aprobación Creada',
          res.message || 'El descuadre supera $50.000 COP y fue enviado al Administrador.',
        );
      } else {
        Alert.alert('Ajuste Registrado', res.message);
      }
    } catch (err) {
      Alert.alert('Error al Ajustar Lote', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
      setPendingDiscrepancy(null);
      setWeighTarget(null);
      setCountTarget(null);
    }
  };

  const handleSaveUnlisted = async () => {
    const qty = parseFloat(unlistedQty);
    if (!unlistedIngredientId || !unlistedBatch.trim() || isNaN(qty) || qty <= 0) {
      Alert.alert('Atención', 'Selecciona el producto, digita el código de lote y la cantidad física (> 0).');
      return;
    }

    const selectedProduct = auditPlan?.products.find((p) => p.id === unlistedIngredientId);
    setSubmitting(true);

    try {
      const res = await warehouseService.registerUnlisted({
        ingredientId: unlistedIngredientId,
        batchCode: unlistedBatch.trim(),
        physicalQuantity: qty,
        storageZone: selectedZoneId || undefined,
        expirationDate: unlistedExpiration.trim() || undefined,
      });

      setUnlistedItems((prev) => [
        ...prev,
        {
          id: res.batch?.id ?? `unlisted-${Date.now()}`,
          product_name: selectedProduct?.name ?? res.batch?.ingredient?.name ?? 'Producto',
          batch_code: unlistedBatch.trim(),
          physical_quantity: qty,
          unit: selectedProduct?.unit ?? unlistedUnit,
          found_at: new Date().toISOString(),
        },
      ]);

      setShowUnlistedModal(false);
      setUnlistedBatch('');
      setUnlistedExpiration('');
      setUnlistedQty('');

      Alert.alert('Sobrante Registrado en MySQL', res.message);
      if (selectedZoneId) {
        void handleSelectZone(selectedZoneId);
      }
    } catch (err) {
      Alert.alert('Error al Registrar Sobrante', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalizeZone = () => {
    if (!selectedZoneId) {
      router.back();
      return;
    }

    Alert.alert(
      'Finalizar Auditoría de Zona',
      `¿Deseas consolidar el inventario de ${auditPlan?.zone_name}? Las diferencias mayores a $50.000 COP quedaron enviadas para aprobación del Administrador.`,
      [
        { text: 'Seguir auditando', style: 'cancel' },
        {
          text: 'Finalizar y Consolidar',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              const res = await warehouseService.finalizeZone(selectedZoneId);
              Alert.alert('Zona Finalizada', res.message, [
                { text: 'Volver al Hub', onPress: () => router.back() },
              ]);
            } catch (err) {
              Alert.alert('Error al Finalizar Zona', getApiErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  const allBatches = auditPlan?.products.flatMap((p) => p.batches) ?? [];
  const totalBatches = allBatches.length;
  const confirmedBatches = allBatches.filter((b) => b.status === 'CONFIRMED').length;
  const discrepancyBatches = allBatches.filter((b) => b.status === 'DISCREPANCY').length;
  const auditedCount = confirmedBatches + discrepancyBatches;
  const progressPercent = totalBatches > 0 ? Math.round((auditedCount / totalBatches) * 100) : 0;

  const isScaleMode = activeNature === 'INSUMO';

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={isScaleMode ? '#10B981' : '#38BDF8'} size="large" />
        <Text style={styles.loadingText}>
          {isScaleMode ? 'Cargando Libreta de Báscula (Insumos)...' : 'Cargando Checklist de Almacén (PT)...'}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color="#FFFFFF" name="arrow-back" size={24} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {isScaleMode ? 'Auditoría: Insumos / MP' : 'Auditoría: Producto Terminado'}
          </Text>
          <Text style={styles.headerSub}>
            {isScaleMode ? 'Modo Báscula & Tara' : 'Modo Conteo Cerrado'} · {auditPlan?.zone_name}
          </Text>
        </View>
        <View
          style={[
            styles.natureModeBadge,
            isScaleMode ? styles.natureBadgeScale : styles.natureBadgeCount,
          ]}
        >
          <Text
            style={[
              styles.natureModeBadgeText,
              isScaleMode ? styles.natureBadgeScaleText : styles.natureBadgeCountText,
            ]}
          >
            {isScaleMode ? 'BÁSCULA' : 'CONTEO'}
          </Text>
        </View>
      </View>

      <View style={styles.zoneSelectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {zones.map((z) => {
            const isSelected = z.id === selectedZoneId;
            return (
              <Pressable
                key={z.id}
                onPress={() => {
                  handleSelectZone(z.id);
                }}
                style={[
                  styles.zonePill,
                  isSelected && (isScaleMode ? styles.zonePillActiveScale : styles.zonePillActiveCount),
                ]}
              >
                <Text style={[styles.zonePillText, isSelected && styles.zonePillTextActive]}>
                  {z.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.statusBar}>
        <View style={styles.statusBarRow}>
          <Text style={styles.statusProgressText}>
            Lotes conciliados: {auditedCount} / {totalBatches} ({progressPercent}%)
          </Text>
          <View style={styles.countersRow}>
            <View style={styles.counterChipGreen}>
              <Text style={styles.counterChipGreenText}>{confirmedBatches} Conformes</Text>
            </View>
            {discrepancyBatches > 0 && (
              <View style={styles.counterChipRed}>
                <Text style={styles.counterChipRedText}>{discrepancyBatches} Descuadres</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: isScaleMode ? '#10B981' : '#38BDF8',
              },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.diffAlertBox}>
            <Text style={styles.diffAlertNumber}>Sin conexión con el servidor</Text>
            <Text style={styles.diffAlertText}>{error}</Text>
            <Pressable
              onPress={() => {
                void loadInitialData();
              }}
              style={[styles.confirmBatchBtn, { height: 40, marginTop: 8 }]}
            >
              <Text style={styles.confirmBatchBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        <View
          style={[
            styles.modeNoticeBanner,
            isScaleMode ? styles.modeNoticeScale : styles.modeNoticeCount,
          ]}
        >
          <Ionicons
            color={isScaleMode ? '#34D399' : '#38BDF8'}
            name={isScaleMode ? 'scale' : 'cube'}
            size={22}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.modeNoticeTitle, { color: isScaleMode ? '#A7F3D0' : '#BAE6FD' }]}>
              {isScaleMode
                ? 'INTERFAZ DE INSUMOS: MODO BÁSCULA ACTIVO'
                : 'INTERFAZ DE PRODUCTO TERMINADO: MODO CONTEO ACTIVO'}
            </Text>
            <Text style={styles.modeNoticeDesc}>
              {isScaleMode
                ? 'Todo se rige por Peso Neto (Kg/Litros). Cero paquetes o unidades sueltas.'
                : 'Checklist de almacén en cantidades cerradas (Cajas, Pacas). Cero báscula o tara.'}
            </Text>
          </View>
        </View>

        {auditPlan && auditPlan.products.length === 0 && !error ? (
          <View style={styles.productMasterCard}>
            <View style={{ padding: spacing.lg, alignItems: 'center', gap: 6 }}>
              <Ionicons color="#10B981" name="checkmark-done-circle-outline" size={38} />
              <Text style={styles.productName}>Sin lotes activos en esta categoría</Text>
              <Text style={styles.modeNoticeDesc}>
                No hay lotes con stock disponible para auditar en MySQL en esta zona.
              </Text>
            </View>
          </View>
        ) : null}

        {auditPlan?.products.map((product) => {
          const isExpanded = !!expandedProductIds[product.id];
          const totalExpected = product.batches.reduce((sum, b) => sum + b.expected_quantity, 0);
          const totalPhysical = product.batches.reduce(
            (sum, b) => sum + (b.status === 'PENDING' ? b.expected_quantity : b.physical_quantity),
            0
          );
          const hasDiscrepancy = product.batches.some((b) => b.status === 'DISCREPANCY');
          const allConfirmed =
            product.batches.length > 0 && product.batches.every((b) => b.status === 'CONFIRMED');
          const productZoneLabel =
            product.batches[0]?.storage_zone || auditPlan.zone_name || 'Bodega';

          return (
            <View key={product.id} style={styles.productMasterCard}>
              <Pressable onPress={() => toggleExpand(product.id)} style={styles.productMasterHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.productTitleRow}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <View style={styles.skuBadge}>
                      <Text style={styles.skuBadgeText}>{product.sku || '—'}</Text>
                    </View>
                  </View>

                  <Text style={styles.locationLabel}>{productZoneLabel}</Text>

                  <View style={styles.masterStockRow}>
                    <Text style={styles.masterExpectedText}>
                      Sistema:{' '}
                      <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>
                        {totalExpected} {product.unit}
                      </Text>
                    </Text>

                    {allConfirmed && (
                      <View style={styles.badgeSuccess}>
                        <Text style={styles.badgeSuccessText}>CONCILIADO</Text>
                      </View>
                    )}
                    {hasDiscrepancy && (
                      <View style={styles.badgeWarning}>
                        <Text style={styles.badgeWarningText}>
                          DIFERENCIA ({totalPhysical - totalExpected} {product.unit})
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.expandChevronBox}>
                  <Ionicons
                    color="#94A3B8"
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={24}
                  />
                </View>
              </Pressable>

              {isExpanded && (
                <View style={styles.batchesDetailContainer}>
                  <Text style={styles.batchesDetailTitle}>
                    {isScaleMode
                      ? `LOTES CÁRNICOS / INSUMOS A PESAR (${product.batches.length})`
                      : `LOTES CERRADOS A CONTAR (${product.batches.length})`}
                  </Text>

                  {product.batches.map((batch) => {
                    const isConfirmed = batch.status === 'CONFIRMED';
                    const isDiscrepant = batch.status === 'DISCREPANCY';
                    const diff = Math.round((batch.physical_quantity - batch.expected_quantity) * 100) / 100;

                    return (
                      <View
                        key={batch.id}
                        style={[
                          styles.batchRowCard,
                          isConfirmed && styles.batchRowConfirmed,
                          isDiscrepant && styles.batchRowDiscrepant,
                        ]}
                      >
                        <View style={styles.batchInfoCol}>
                          <View style={styles.batchCodeRow}>
                            <Text style={styles.batchCodeText}>{batch.batch_code}</Text>
                            <Text style={styles.batchExpiryText}>
                              Vence: {batch.expiration_date ?? 'N/A'}
                            </Text>
                          </View>

                          <View style={styles.quantitiesRow}>
                            <Text style={styles.batchExpectedQty}>
                              Esperado:{' '}
                              <Text style={{ color: '#F8FAFC', fontWeight: '800' }}>
                                {batch.expected_quantity} {product.unit}
                              </Text>
                            </Text>

                            {isDiscrepant ? (
                              <Text style={styles.batchPhysicalDiff}>
                                Físico: {batch.physical_quantity} {product.unit} ({diff > 0 ? `+${diff}` : diff})
                              </Text>
                            ) : null}
                          </View>

                          {isDiscrepant && batch.discrepancy_reason ? (
                            <View style={styles.discrepancyReasonBadge}>
                              <Text style={styles.discrepancyReasonText}>
                                Motivo: {batch.discrepancy_reason}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <View style={styles.batchActionsRow}>
                          <Pressable
                            onPress={() => void handleConfirmBatch(product.id, batch)}
                            style={({ pressed }) => [
                              styles.confirmBatchBtn,
                              isConfirmed && styles.confirmBatchBtnActive,
                              pressed && { transform: [{ scale: 0.96 }] },
                            ]}
                          >
                            <Ionicons
                              color={isConfirmed ? '#04150F' : '#34D399'}
                              name="checkmark-circle"
                              size={20}
                            />
                            <Text
                              style={[
                                styles.confirmBatchBtnText,
                                isConfirmed && styles.confirmBatchBtnTextActive,
                              ]}
                            >
                              {isConfirmed
                                ? 'Confirmado'
                                : isScaleMode
                                ? 'Peso Coincide'
                                : 'Conteo Coincide'}
                            </Text>
                          </Pressable>

                          {isScaleMode ? (
                            <Pressable
                              onPress={() =>
                                handleOpenWeighModal(product.id, product.name, product.unit, batch)
                              }
                              style={({ pressed }) => [
                                styles.discrepancyBtnScale,
                                isDiscrepant && styles.discrepancyBtnActive,
                                pressed && { transform: [{ scale: 0.96 }] },
                              ]}
                            >
                              <Ionicons
                                color={isDiscrepant ? '#F87171' : '#FBBF24'}
                                name="scale-outline"
                                size={18}
                              />
                              <Text
                                style={[
                                  styles.discrepancyBtnText,
                                  isDiscrepant && styles.discrepancyBtnTextActive,
                                ]}
                              >
                                {isDiscrepant ? 'Re-pesaje' : 'Pesar Báscula'}
                              </Text>
                            </Pressable>
                          ) : (
                            <Pressable
                              onPress={() =>
                                handleOpenCountModal(product.id, product.name, product.unit, batch)
                              }
                              style={({ pressed }) => [
                                styles.discrepancyBtnCount,
                                isDiscrepant && styles.discrepancyBtnActive,
                                pressed && { transform: [{ scale: 0.96 }] },
                              ]}
                            >
                              <Ionicons
                                color={isDiscrepant ? '#F87171' : '#38BDF8'}
                                name="keypad-outline"
                                size={18}
                              />
                              <Text
                                style={[
                                  styles.discrepancyBtnText,
                                  isDiscrepant && styles.discrepancyBtnTextActive,
                                ]}
                              >
                                {isDiscrepant ? 'Corregir' : 'Digitar Cajas'}
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {unlistedItems.length > 0 && (
          <View style={styles.unlistedSection}>
            <View style={styles.unlistedSectionHeader}>
              <Ionicons color="#38BDF8" name="cube-outline" size={20} />
              <Text style={styles.unlistedSectionTitle}>
                Productos Sobrantes Registrados ({unlistedItems.length})
              </Text>
            </View>

            {unlistedItems.map((item) => (
              <View key={String(item.id)} style={styles.unlistedItemCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.unlistedItemName}>{item.product_name}</Text>
                  <Text style={styles.unlistedItemSub}>
                    Lote: {item.batch_code} · {item.physical_quantity} {item.unit}
                  </Text>
                </View>
                <View style={styles.unlistedFoundBadge}>
                  <Text style={styles.unlistedFoundText}>SOBRANTE</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {auditPlan && auditPlan.products.length > 0 ? (
          <Pressable
            onPress={() => {
              const firstProd = auditPlan.products[0];
              if (firstProd) {
                setUnlistedIngredientId(firstProd.id);
                setUnlistedUnit(firstProd.unit);
              }
              setShowUnlistedModal(true);
            }}
            style={styles.unlistedTriggerBtn}
          >
            <Ionicons color="#38BDF8" name="add-circle-outline" size={22} />
            <Text style={styles.unlistedTriggerBtnText}>
              [ + Registrar Producto No Listado / Sobrante ]
            </Text>
          </Pressable>
        ) : null}

        <Pressable disabled={submitting} onPress={handleFinalizeZone} style={styles.finalizeZoneBtn}>
          <Ionicons color="#04150F" name="shield-checkmark" size={24} />
          <Text style={styles.finalizeZoneBtnText}>
            Finalizar y Consolidar Auditoría de Zona
          </Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowWeighModal(false)}
        transparent
        visible={showWeighModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.weighModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.weighModalTitle}>Libreta de Báscula (Pesaje)</Text>
                <Text style={styles.weighModalSub}>
                  {weighTarget?.productName} ({weighTarget?.batch.batch_code})
                </Text>
              </View>
              <Pressable onPress={() => setShowWeighModal(false)} style={styles.closeModalCircle}>
                <Ionicons color="#CBD5E1" name="close" size={20} />
              </Pressable>
            </View>

            <View style={styles.weighInputsRow}>
              <Pressable
                onPress={() => setWeighActiveField('gross')}
                style={[
                  styles.weighBoxInput,
                  weighActiveField === 'gross' && styles.weighBoxInputActive,
                ]}
              >
                <Text style={styles.weighBoxLabel}>Peso Báscula (Bruto)</Text>
                <Text style={styles.weighBoxValue}>
                  {grossInput ? `${grossInput} ${weighTarget?.unit}` : '0.0'}
                </Text>
              </Pressable>

              {weighTarget?.tareApplicable && (
                <Pressable
                  onPress={() => setWeighActiveField('crates')}
                  style={[
                    styles.weighBoxInput,
                    weighActiveField === 'crates' && styles.weighBoxInputActive,
                  ]}
                >
                  <Text style={styles.weighBoxLabel}>[ Canastillas Plásticas ]</Text>
                  <Text style={styles.weighBoxValue}>{cratesInput} can.</Text>
                </Pressable>
              )}
            </View>

            {(() => {
              const gross = parseFloat(grossInput) || 0;
              const crates = parseInt(cratesInput, 10) || 0;
              const tarePerCrate = weighTarget?.tareApplicable ? (weighTarget?.defaultTarePerCrate ?? 1.8) : 0;
              const totalTare = Math.round(crates * tarePerCrate * 10) / 10;
              const net = Math.max(0, Math.round((gross - totalTare) * 10) / 10);

              return (
                <View style={styles.netLiveBox}>
                  <View>
                    <Text style={styles.netLiveLabel}>PESO NETO CALCULADO</Text>
                    <Text style={styles.netLiveVal}>
                      {net.toFixed(1)} {weighTarget?.unit}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.tareDeductionLive}>
                      Tara: -{totalTare.toFixed(1)} {weighTarget?.unit}
                    </Text>
                    <Text style={styles.expectedLive}>
                      Sistema: {weighTarget?.batch.expected_quantity} {weighTarget?.unit}
                    </Text>
                  </View>
                </View>
              );
            })()}

            <CustomNumpad
              allowDecimal={weighActiveField === 'gross'}
              confirmColor="#10B981"
              confirmLabel="Confirmar Pesaje Neto"
              onCancel={() => setShowWeighModal(false)}
              onChange={(val) => {
                if (weighActiveField === 'gross') {
                  setGrossInput(val);
                } else {
                  setCratesInput(val);
                }
              }}
              onConfirm={handleConfirmWeighing}
              subtitle={
                weighActiveField === 'gross'
                  ? 'Captura el peso registrado en la báscula de piso'
                  : `Tara de ${weighTarget?.defaultTarePerCrate} kg por canastilla plástica`
              }
              title={
                weighActiveField === 'gross'
                  ? 'Peso Bruto en Báscula'
                  : 'Canastillas de Tara'
              }
              unit={weighActiveField === 'gross' ? weighTarget?.unit : 'canastillas'}
              value={weighActiveField === 'gross' ? grossInput : cratesInput}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowCountModal(false)}
        transparent
        visible={showCountModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <CustomNumpad
              allowDecimal={false}
              confirmColor="#38BDF8"
              confirmLabel="Confirmar Conteo de Cajas"
              onCancel={() => setShowCountModal(false)}
              onChange={(val) => setCountInput(val)}
              onConfirm={handleConfirmCounting}
              subtitle={`Sistema espera: ${countTarget?.batch.expected_quantity} ${countTarget?.unit}`}
              title={`Conteo: ${countTarget?.productName ?? ''}`}
              unit={countTarget?.unit ?? 'Cajas'}
              value={countInput}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => setShowJustificationModal(false)}
        transparent
        visible={showJustificationModal}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.justificationCard}>
            <View style={styles.justificationHeader}>
              <Ionicons color="#F87171" name="alert-circle" size={28} />
              <View style={{ flex: 1 }}>
                <Text style={styles.justificationTitle}>Descuadre en Lote</Text>
                <Text style={styles.justificationSub}>
                  {pendingDiscrepancy?.productName} ({pendingDiscrepancy?.batchCode})
                </Text>
              </View>
            </View>

            <View style={styles.diffAlertBox}>
              <Text style={styles.diffAlertText}>
                Esperado: {pendingDiscrepancy?.expectedQty} {pendingDiscrepancy?.unit} → Físico: {pendingDiscrepancy?.physicalQty} {pendingDiscrepancy?.unit}
              </Text>
              <Text style={styles.diffAlertNumber}>
                Diferencia: {pendingDiscrepancy?.difference} {pendingDiscrepancy?.unit}
              </Text>
            </View>

            <Text style={styles.justificationPrompt}>
              Selecciona el motivo del descuadre para aprobación del supervisor:
            </Text>

            <View style={styles.justificationButtonsList}>
              <Pressable
                onPress={() => handleSaveDiscrepancyReason('FALTANTE')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceFaltante, pressed && { opacity: 0.8 }]}
              >
                <Ionicons color="#38BDF8" name="help-circle-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>Faltante no justificado</Text>
                  <Text style={styles.justChoiceDesc}>Mercancía no encontrada físicamente en ubicación</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleSaveDiscrepancyReason('AVERIA')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceAveria, pressed && { opacity: 0.8 }]}
              >
                <Ionicons color="#F59E0B" name="construct-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>
                    {isScaleMode ? 'Avería / Deshuese / Merma' : 'Avería Física / Empaque Roto'}
                  </Text>
                  <Text style={styles.justChoiceDesc}>
                    {isScaleMode
                      ? 'Deshuese, merma por descongelación o daño en pieza'
                      : 'Caja rota, daño en empaque o envases averiados'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleSaveDiscrepancyReason('VENCIDO')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceVencido, pressed && { opacity: 0.8 }]}
              >
                <Ionicons color="#EF4444" name="warning-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>
                    {isScaleMode ? 'Descomposición / Caducidad FEFO' : 'Vencido / Cuarentena Sanitaria'}
                  </Text>
                  <Text style={styles.justChoiceDesc}>Fecha expirada o alteración organoléptica / frío</Text>
                </View>
              </Pressable>
            </View>

            <Pressable
              onPress={() => setShowJustificationModal(false)}
              style={styles.closeJustModalBtn}
            >
              <Text style={styles.closeJustModalBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowUnlistedModal(false)}
        transparent
        visible={showUnlistedModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.unlistedModalSheet}>
            <View style={styles.unlistedModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unlistedModalTitle}>Registrar Producto No Listado</Text>
                <Text style={styles.unlistedModalSub}>
                  Sobrante en {auditPlan?.zone_name} ({isScaleMode ? 'Insumos' : 'Prod. Terminado'})
                </Text>
              </View>
              <Pressable onPress={() => setShowUnlistedModal(false)} style={styles.closeModalCircle}>
                <Ionicons color="#CBD5E1" name="close" size={20} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ gap: 12 }}>
              <View style={styles.unlistedHeaderNotice}>
                <Ionicons color="#38BDF8" name="information-circle-outline" size={20} />
                <Text style={styles.unlistedHeaderNoticeText}>
                  Cero cámaras: Registra el sobrante físico encontrado directamente con el teclado numérico.
                </Text>
              </View>

              <View style={styles.unlistedFieldsBox}>
                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Producto / SKU en MySQL:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {(auditPlan?.products ?? []).map((p) => {
                        const selected = unlistedIngredientId === p.id;
                        return (
                          <Pressable
                            key={p.id}
                            onPress={() => {
                              setUnlistedIngredientId(p.id);
                              setUnlistedUnit(p.unit);
                            }}
                            style={[
                              styles.zonePill,
                              selected && (isScaleMode ? styles.zonePillActiveScale : styles.zonePillActiveCount),
                            ]}
                          >
                            <Text style={[styles.zonePillText, selected && styles.zonePillTextActive]}>
                              {p.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Código de Lote:</Text>
                  <TextInput
                    autoCapitalize="characters"
                    onChangeText={setUnlistedBatch}
                    placeholder="Ej. LOT-SOBR-2026"
                    placeholderTextColor="#64748B"
                    style={styles.unlistedTextInput}
                    value={unlistedBatch}
                  />
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Fecha de Vencimiento (opcional YYYY-MM-DD):</Text>
                  <TextInput
                    onChangeText={setUnlistedExpiration}
                    placeholder="Ej. 2026-12-30"
                    placeholderTextColor="#64748B"
                    style={styles.unlistedTextInput}
                    value={unlistedExpiration}
                  />
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>
                    {isScaleMode ? 'Peso Neto en Báscula (kg):' : 'Cantidad Cerrada (Cajas/Pacas):'}
                  </Text>
                  <Pressable
                    onPress={() => setUnlistedActiveField('qty')}
                    style={[styles.unlistedInputPressable, { borderColor: '#38BDF8' }]}
                  >
                    <Text style={[styles.unlistedInputText, { color: '#38BDF8', fontWeight: '800' }]}>
                      {unlistedQty ? `${unlistedQty} ${unlistedUnit}` : 'Tocar para abrir Teclado'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {unlistedActiveField === 'qty' && (
                <CustomNumpad
                  allowDecimal={isScaleMode}
                  confirmColor="#38BDF8"
                  confirmLabel="Fijar Cantidad"
                  onCancel={() => setUnlistedActiveField(null)}
                  onChange={(val) => setUnlistedQty(val)}
                  onConfirm={() => setUnlistedActiveField(null)}
                  title={isScaleMode ? 'Peso Neto del Sobrante' : 'Cajas / Pacas del Sobrante'}
                  unit={unlistedUnit}
                  value={unlistedQty}
                />
              )}

              <Pressable
                disabled={submitting}
                onPress={handleSaveUnlisted}
                style={styles.saveUnlistedBtn}
              >
                <Ionicons color="#04150F" name="save" size={20} />
                <Text style={styles.saveUnlistedBtnText}>
                  {submitting ? 'Registrando en MySQL...' : 'Registrar como Sobrante en Pasillo'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
  },
  center: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0F172A',
  },
  backBtn: {
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: '#1E293B',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  natureModeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  natureBadgeScale: {
    backgroundColor: '#064E3B',
  },
  natureBadgeCount: {
    backgroundColor: '#0C4A6E',
  },
  natureModeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  natureBadgeScaleText: {
    color: '#A7F3D0',
  },
  natureBadgeCountText: {
    color: '#BAE6FD',
  },
  zoneSelectorContainer: {
    backgroundColor: '#0F172A',
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  zonePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#1E293B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  zonePillActiveScale: {
    backgroundColor: '#064E3B',
    borderColor: '#10B981',
  },
  zonePillActiveCount: {
    backgroundColor: '#0C4A6E',
    borderColor: '#38BDF8',
  },
  zonePillText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  zonePillTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  statusBar: {
    backgroundColor: '#111827',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 6,
  },
  statusBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusProgressText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  countersRow: {
    flexDirection: 'row',
    gap: 6,
  },
  counterChipGreen: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  counterChipGreenText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '800',
  },
  counterChipRed: {
    backgroundColor: '#450A0A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  counterChipRedText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '800',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  scroll: {
    padding: spacing.md,
    gap: 14,
  },
  modeNoticeBanner: {
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  modeNoticeScale: {
    backgroundColor: '#022C22',
    borderColor: '#059669',
  },
  modeNoticeCount: {
    backgroundColor: '#082F49',
    borderColor: '#0284C7',
  },
  modeNoticeTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  modeNoticeDesc: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  productMasterCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#1E293B',
    overflow: 'hidden',
  },
  productMasterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: '#0F172A',
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '900',
  },
  skuBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  skuBadgeText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  locationLabel: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  masterStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  masterExpectedText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  badgeSuccess: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeSuccessText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '800',
  },
  badgeWarning: {
    backgroundColor: '#450A0A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeWarningText: {
    color: '#F87171',
    fontSize: 10,
    fontWeight: '800',
  },
  expandChevronBox: {
    paddingLeft: 8,
  },
  batchesDetailContainer: {
    backgroundColor: '#020617',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    padding: spacing.md,
    gap: 10,
  },
  batchesDetailTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  batchRowCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 10,
  },
  batchRowConfirmed: {
    borderColor: '#059669',
    backgroundColor: '#022C22',
  },
  batchRowDiscrepant: {
    borderColor: '#DC2626',
    backgroundColor: '#2A0808',
  },
  batchInfoCol: {
    gap: 4,
  },
  batchCodeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  batchCodeText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  batchExpiryText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  quantitiesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  batchExpectedQty: {
    color: '#94A3B8',
    fontSize: 13,
  },
  batchPhysicalDiff: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '800',
  },
  discrepancyReasonBadge: {
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  discrepancyReasonText: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '700',
  },
  batchActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  confirmBatchBtn: {
    flex: 2,
    height: 48,
    backgroundColor: '#064E3B',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#059669',
  },
  confirmBatchBtnActive: {
    backgroundColor: '#10B981',
    borderColor: '#34D399',
  },
  confirmBatchBtnText: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '800',
  },
  confirmBatchBtnTextActive: {
    color: '#04150F',
    fontWeight: '900',
  },
  discrepancyBtnScale: {
    flex: 1.5,
    height: 48,
    backgroundColor: '#1E293B',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  discrepancyBtnCount: {
    flex: 1.5,
    height: 48,
    backgroundColor: '#1E293B',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  discrepancyBtnActive: {
    backgroundColor: '#450A0A',
    borderColor: '#DC2626',
  },
  discrepancyBtnText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
  },
  discrepancyBtnTextActive: {
    color: '#F87171',
  },
  unlistedSection: {
    backgroundColor: '#0F172A',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  unlistedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 6,
  },
  unlistedSectionTitle: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '800',
  },
  unlistedItemCard: {
    backgroundColor: '#020617',
    borderRadius: radius.md,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  unlistedItemName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  unlistedItemSub: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  unlistedFoundBadge: {
    backgroundColor: '#0369A1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  unlistedFoundText: {
    color: '#E0F2FE',
    fontSize: 10,
    fontWeight: '800',
  },
  unlistedTriggerBtn: {
    height: 52,
    backgroundColor: '#0F172A',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: '#0284C7',
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  unlistedTriggerBtnText: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '800',
  },
  finalizeZoneBtn: {
    height: 56,
    backgroundColor: '#10B981',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
    elevation: 4,
  },
  finalizeZoneBtnText: {
    color: '#04150F',
    fontSize: 16,
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    padding: spacing.md,
    backgroundColor: '#0F172A',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  weighModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  weighModalTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
  },
  weighModalSub: {
    color: '#94A3B8',
    fontSize: 13,
  },
  weighInputsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  weighBoxInput: {
    flex: 1,
    backgroundColor: '#020617',
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  weighBoxInputActive: {
    borderColor: '#10B981',
    backgroundColor: '#062018',
  },
  weighBoxLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  weighBoxValue: {
    color: '#34D399',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
  },
  netLiveBox: {
    backgroundColor: '#022C22',
    borderWidth: 1.5,
    borderColor: '#059669',
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  netLiveLabel: {
    color: '#A7F3D0',
    fontSize: 10,
    fontWeight: '900',
  },
  netLiveVal: {
    color: '#34D399',
    fontSize: 24,
    fontWeight: '900',
  },
  tareDeductionLive: {
    color: '#FDE68A',
    fontSize: 12,
    fontWeight: '700',
  },
  expectedLive: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  justificationCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.lg,
    width: '100%',
    borderWidth: 1,
    borderColor: '#334155',
    gap: 12,
  },
  justificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  justificationTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
  },
  justificationSub: {
    color: '#94A3B8',
    fontSize: 13,
  },
  diffAlertBox: {
    backgroundColor: '#450A0A',
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  diffAlertText: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  diffAlertNumber: {
    color: '#FCA5A5',
    fontSize: 15,
    fontWeight: '900',
  },
  justificationPrompt: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  justificationButtonsList: {
    gap: 10,
  },
  justChoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    gap: 10,
  },
  justChoiceFaltante: {
    backgroundColor: '#431407',
    borderColor: '#EA580C',
  },
  justChoiceAveria: {
    backgroundColor: '#1E1B4B',
    borderColor: '#6366F1',
  },
  justChoiceVencido: {
    backgroundColor: '#14532D',
    borderColor: '#22C55E',
  },
  justChoiceEmoji: {
    fontSize: 24,
  },
  justChoiceTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  justChoiceDesc: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  closeJustModalBtn: {
    height: 48,
    backgroundColor: '#1E293B',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  closeJustModalBtnText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '700',
  },
  unlistedModalSheet: {
    maxHeight: '85%',
    backgroundColor: '#0F172A',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.md,
  },
  unlistedModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  unlistedModalTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
  },
  unlistedModalSub: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  closeModalCircle: {
    padding: 6,
    backgroundColor: '#1E293B',
    borderRadius: radius.pill,
  },
  unlistedHeaderNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderRadius: radius.md,
    padding: 10,
  },
  unlistedHeaderNoticeText: {
    color: '#BAE6FD',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  unlistedFieldsBox: {
    backgroundColor: '#020617',
    borderRadius: radius.md,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  unlistedInputRow: {
    gap: 4,
  },
  unlistedInputLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  unlistedInputPressable: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: radius.sm,
    padding: 10,
  },
  unlistedInputText: {
    color: '#F8FAFC',
    fontSize: 14,
  },
  unlistedTextInput: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 9,
    color: '#F8FAFC',
    fontSize: 14,
  },
  saveUnlistedBtn: {
    height: 52,
    backgroundColor: '#38BDF8',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 10,
  },
  saveUnlistedBtnText: {
    color: '#04150F',
    fontSize: 15,
    fontWeight: '900',
  },
});
```

### MicromasterMovil/src/app/warehouse/picking.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing } from '@/constants/theme';
import {
  warehouseService,
  type ApprovedPickingItem,
  type ApprovedPickingOrder,
  type PickingBatchOption,
} from '@/services/warehouse.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function WarehousePickingScreen() {
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<ApprovedPickingOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<ApprovedPickingOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [itemStatuses, setItemStatuses] = useState<Record<number, boolean>>({});
  const [batchOverrides, setBatchOverrides] = useState<Record<number, Record<number, number>>>({});
  const [batchPickerItem, setBatchPickerItem] = useState<ApprovedPickingItem | null>(null);
  const [completing, setCompleting] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const res = await warehouseService.getApprovedPickingOrders();
      setError(null);
      setOrders(res);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    warehouseService
      .getApprovedPickingOrders()
      .then((res) => {
        if (!active) return;
        setError(null);
        setOrders(res);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadOrders();
  }, [loadOrders]);

  const handleSelectOrder = (order: ApprovedPickingOrder) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setSelectedOrder(order);
    const initialStatuses: Record<number, boolean> = {};
    order.items.forEach((item) => {
      initialStatuses[item.order_item_id] = item.ready;
    });
    setItemStatuses(initialStatuses);
  };

  const handleToggleItemReady = (orderItemId: number) => {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }
    setItemStatuses((prev) => ({
      ...prev,
      [orderItemId]: !prev[orderItemId],
    }));
  };

  const resolveActiveBatch = (orderId: number, item: ApprovedPickingItem): PickingBatchOption | null => {
    const overrideBatchId = batchOverrides[orderId]?.[item.order_item_id];
    if (overrideBatchId) {
      const found = item.available_batches.find((b) => b.id === overrideBatchId);
      if (found) return found;
    }
    return item.fefo_suggested_batch;
  };

  const handleSelectBatchOverride = (orderId: number, orderItemId: number, batchId: number) => {
    setBatchOverrides((prev) => ({
      ...prev,
      [orderId]: {
        ...(prev[orderId] ?? {}),
        [orderItemId]: batchId,
      },
    }));
    setBatchPickerItem(null);
  };

  const handleCompleteOrder = async () => {
    if (!selectedOrder) return;

    const allReady = selectedOrder.items.every((it) => itemStatuses[it.order_item_id]);
    if (!allReady) {
      Alert.alert(
        'Ítems Pendientes',
        'Aún faltan productos por marcar como listos en la estiba. Completa la lista antes de descontar inventario.',
      );
      return;
    }

    Alert.alert(
      'Completar Alistamiento FEFO',
      `¿Confirmas que la estiba del pedido ${selectedOrder.order_number} está lista? Se descontará stock FEFO real de MySQL y el pedido pasará a tránsito.`,
      [
        { text: 'Revisar estiba', style: 'cancel' },
        {
          text: 'Completar y Descontar',
          style: 'destructive',
          onPress: async () => {
            setCompleting(true);
            try {
              const overridesForOrder = batchOverrides[selectedOrder.id];
              const res = await warehouseService.completeOrderPicking(
                selectedOrder.id,
                overridesForOrder,
              );
              Alert.alert('¡Alistamiento Completado!', res.message, [
                {
                  text: 'Volver a Pedidos',
                  onPress: () => {
                    setSelectedOrder(null);
                    setLoading(true);
                    void loadOrders();
                  },
                },
              ]);
            } catch (err) {
              Alert.alert('Error al Descontar Inventario', getApiErrorMessage(err));
            } finally {
              setCompleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color="#38BDF8" size="large" />
        <Text style={styles.loadingText}>Cargando pedidos aprobados para alistamiento...</Text>
      </View>
    );
  }

  if (selectedOrder) {
    const totalItems = selectedOrder.items.length;
    const readyItemsCount = selectedOrder.items.filter(
      (it) => itemStatuses[it.order_item_id],
    ).length;
    const allItemsReady = totalItems > 0 && readyItemsCount === totalItems;
    const progressPercent = totalItems > 0 ? Math.round((readyItemsCount / totalItems) * 100) : 0;

    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => setSelectedOrder(null)} style={styles.backBtn}>
            <Ionicons color="#FFFFFF" name="arrow-back" size={24} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.headerCustomerTitle}>
              Cliente: {selectedOrder.customer_name}
            </Text>
            <Text style={styles.headerSub}>
              Pedido {selectedOrder.order_number} · Checklist FEFO
            </Text>
          </View>
          <View style={styles.badgePicking}>
            <Text style={styles.badgePickingText}>ALISTAMIENTO</Text>
          </View>
        </View>

        <View style={styles.orderMetaCard}>
          <View style={styles.metaRow}>
            <Ionicons color="#38BDF8" name="location-outline" size={16} />
            <Text numberOfLines={1} style={styles.metaText}>
              Destino: {selectedOrder.destination} ({selectedOrder.delivery_zone ?? 'Popayán'})
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons color="#10B981" name="car-outline" size={16} />
            <Text style={styles.metaText}>
              Conductor: {selectedOrder.driver_name} · {selectedOrder.vehicle}
            </Text>
          </View>
          <View style={styles.zeroScanNotice}>
            <Ionicons color="#34D399" name="flash" size={14} />
            <Text style={styles.zeroScanNoticeText}>
              Cero escáneres: Recoge el lote FEFO sugerido y marca [ ✔️ Listo ] por línea.
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>
              Progreso del pedido: {readyItemsCount} de {totalItems} ítems ({progressPercent}%)
            </Text>
            {allItemsReady ? (
              <View style={styles.readyBadge}>
                <Text style={styles.readyBadgeText}>TODO CARGADO</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%`, backgroundColor: allItemsReady ? '#10B981' : '#38BDF8' },
              ]}
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.checklistScroll} showsVerticalScrollIndicator={false}>
          {selectedOrder.items.map((item: ApprovedPickingItem) => {
            const isReady = !!itemStatuses[item.order_item_id];
            const activeBatch = resolveActiveBatch(selectedOrder.id, item);
            const isOverridden = Boolean(batchOverrides[selectedOrder.id]?.[item.order_item_id]);
            const physicalZone =
              activeBatch?.storage_zone || item.storage_zone || item.location || 'Bodega';

            return (
              <View
                key={item.order_item_id}
                style={[styles.checklistItemCard, isReady && styles.checklistItemReady]}
              >
                <View style={styles.itemInfoCol}>
                  <View style={styles.locationBadgeRow}>
                    <Ionicons color="#38BDF8" name="navigate" size={12} />
                    <Text style={styles.locationBadgeText}>Zona: {physicalZone}</Text>
                  </View>

                  <Text style={[styles.itemProductName, isReady && styles.itemProductNameReady]}>
                    {item.product_name}
                  </Text>

                  <View style={styles.itemSkuQtyRow}>
                    <Text style={styles.itemSkuText}>SKU: {item.sku || '—'}</Text>
                    <View style={styles.qtyBadge}>
                      <Text style={styles.qtyBadgeLabel}>Recoger:</Text>
                      <Text style={styles.qtyBadgeAmount}>
                        {item.quantity} {item.unit}
                      </Text>
                    </View>
                  </View>

                  {activeBatch ? (
                    <View style={[styles.fefoBatchBox, isOverridden && styles.fefoBatchBoxOverride]}>
                      <Ionicons
                        color={isOverridden ? '#FBBF24' : '#34D399'}
                        name={isOverridden ? 'swap-horizontal' : 'shield-checkmark'}
                        size={14}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.fefoBatchCode}>
                          {isOverridden ? 'Lote Manual: ' : 'Lote FEFO: '}
                          {activeBatch.batch_code}
                        </Text>
                        <Text style={styles.fefoBatchMeta}>
                          Vence: {activeBatch.expiration_date ?? 'N/A'} · Disp: {activeBatch.available_quantity} {item.unit}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.fefoBatchMissingBox}>
                      <Ionicons color="#EF4444" name="alert-circle" size={14} />
                      <Text style={styles.fefoBatchMissingText}>
                        Sin lote apto en bodega (verificar existencias)
                      </Text>
                    </View>
                  )}

                  {item.available_batches && item.available_batches.length > 1 ? (
                    <Pressable
                      onPress={() => setBatchPickerItem(item)}
                      style={styles.changeBatchLink}
                    >
                      <Ionicons color="#38BDF8" name="swap-horizontal" size={14} />
                      <Text style={styles.changeBatchLinkText}>
                        Cambiar lote ({item.available_batches.length} disponibles)
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  onPress={() => handleToggleItemReady(item.order_item_id)}
                  style={({ pressed }) => [
                    styles.readyBtn,
                    isReady && styles.readyBtnChecked,
                    pressed && { transform: [{ scale: 0.95 }] },
                  ]}
                >
                  <Ionicons
                    color={isReady ? '#04150F' : '#38BDF8'}
                    name={isReady ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={22}
                  />
                  <Text style={[styles.readyBtnText, isReady && styles.readyBtnTextChecked]}>
                    {isReady ? 'Listo' : '✔️ Listo'}
                  </Text>
                </Pressable>
              </View>
            );
          })}

          <Pressable
            disabled={completing}
            onPress={handleCompleteOrder}
            style={({ pressed }) => [
              styles.completeBtn,
              !allItemsReady && styles.completeBtnDisabled,
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
          >
            <Ionicons color="#04150F" name="cube" size={22} />
            <Text style={styles.completeBtnText}>
              {completing
                ? 'Descontando inventario FEFO...'
                : 'Finalizar Pedido y Descontar Inventario'}
            </Text>
          </Pressable>

          <View style={{ height: 40 }} />
        </ScrollView>

        <Modal
          animationType="slide"
          transparent
          visible={Boolean(batchPickerItem)}
          onRequestClose={() => setBatchPickerItem(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Seleccionar Lote de Excepción</Text>
                  <Text style={styles.modalSub}>{batchPickerItem?.product_name}</Text>
                </View>
                <Pressable onPress={() => setBatchPickerItem(null)} style={styles.modalCloseBtn}>
                  <Ionicons color="#CBD5E1" name="close" size={20} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={{ gap: 8 }}>
                {batchPickerItem?.available_batches.map((b, idx) => {
                  const currentId = resolveActiveBatch(selectedOrder.id, batchPickerItem)?.id;
                  const selected = currentId === b.id;

                  return (
                    <Pressable
                      key={b.id}
                      onPress={() =>
                        handleSelectBatchOverride(
                          selectedOrder.id,
                          batchPickerItem.order_item_id,
                          b.id,
                        )
                      }
                      style={[styles.batchOptionRow, selected && styles.batchOptionRowSelected]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={styles.batchOptionCode}>
                          {b.batch_code} {idx === 0 ? '(FEFO Recomendado)' : ''}
                        </Text>
                        <Text style={styles.batchOptionMeta}>
                          Zona: {b.storage_zone || 'General'} · Vence: {b.expiration_date ?? 'N/A'} · Stock: {b.available_quantity} {batchPickerItem.unit}
                        </Text>
                      </View>
                      {selected ? (
                        <Ionicons color="#10B981" name="checkmark-circle" size={22} />
                      ) : (
                        <Ionicons color="#64748B" name="ellipse-outline" size={22} />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color="#FFFFFF" name="arrow-back" size={24} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>📦 Alistamiento de Pedidos</Text>
          <Text style={styles.headerSub}>Despacho FEFO real · Checklist por Cliente</Text>
        </View>
        <View style={styles.badgeCount}>
          <Text style={styles.badgeCountText}>{orders.length} Pedidos</Text>
        </View>
      </View>

      <View style={styles.introBanner}>
        <Ionicons color="#38BDF8" name="file-tray-stacked" size={24} />
        <View style={{ flex: 1 }}>
          <Text style={styles.introBannerTitle}>Pedidos Asignados para Alistamiento</Text>
          <Text style={styles.introBannerSub}>
            Entra al pedido del cliente, recoge los lotes FEFO indicados y marca [ ✔️ Listo ].
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={['#38BDF8']}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor="#38BDF8"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons color="#EF4444" name="cloud-offline-outline" size={24} />
            <View style={{ flex: 1 }}>
              <Text style={styles.errorTitle}>No se pudieron cargar los pedidos</Text>
              <Text style={styles.errorSub}>{error}</Text>
            </View>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadOrders();
              }}
              style={styles.retryBtn}
            >
              <Text style={styles.retryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons color="#10B981" name="checkmark-done-circle-outline" size={48} />
            <Text style={styles.emptyTitle}>Sin pedidos pendientes por alistar</Text>
            <Text style={styles.emptySub}>
              Cuando el Supervisor Logístico asigne nuevos pedidos a ruta, aparecerán aquí automáticamente.
            </Text>
          </View>
        ) : (
          orders.map((order) => {
            const totalUnits = order.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);

            return (
              <Pressable
                key={order.id}
                onPress={() => handleSelectOrder(order)}
                style={({ pressed }) => [
                  styles.orderCard,
                  pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                ]}
              >
                <View style={styles.orderCardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderCustomerLabel}>
                      Cliente: <Text style={styles.orderCustomerHighlight}>{order.customer_name}</Text>
                    </Text>
                    <Text style={styles.orderCardNumber}>Pedido: {order.order_number}</Text>
                  </View>
                  <View style={styles.statusBadgePending}>
                    <Text style={styles.statusBadgePendingText}>POR ALISTAR</Text>
                  </View>
                </View>

                <View style={styles.orderCardMeta}>
                  <View style={styles.cardMetaRow}>
                    <Ionicons color="#94A3B8" name="location-outline" size={14} />
                    <Text numberOfLines={1} style={styles.cardMetaText}>
                      {order.destination} · Zona {order.delivery_zone ?? 'Centro'}
                    </Text>
                  </View>
                  <View style={styles.cardMetaRow}>
                    <Ionicons color="#10B981" name="car-outline" size={14} />
                    <Text style={styles.cardMetaText}>
                      Conductor: {order.driver_name} · {order.vehicle}
                    </Text>
                  </View>
                </View>

                <View style={styles.orderCardFooter}>
                  <Text style={styles.itemsSummaryText}>
                    📋 {order.items.length} productos ({totalUnits} unidades)
                  </Text>

                  <View style={styles.actionPill}>
                    <Text style={styles.actionPillText}>Abrir Checklist →</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
  },
  center: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0F172A',
  },
  backBtn: {
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: '#1E293B',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  headerCustomerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  headerSub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  zeroScanNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.sm,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  zeroScanNoticeText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  qtyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.md,
  },
  qtyBadgeLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  qtyBadgeAmount: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '900',
  },
  orderCustomerLabel: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  orderCustomerHighlight: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  badgeCount: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeCountText: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '800',
  },
  badgePicking: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgePickingText: {
    color: '#E0F2FE',
    fontSize: 11,
    fontWeight: '800',
  },
  introBanner: {
    backgroundColor: '#0F172A',
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    padding: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  introBannerTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  introBannerSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  scroll: {
    padding: spacing.md,
    gap: 12,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  errorTitle: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '800',
  },
  errorSub: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  retryBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyBox: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  emptySub: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  orderCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#1E293B',
    gap: 10,
    elevation: 3,
  },
  orderCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderCardNumber: {
    color: '#38BDF8',
    fontSize: 17,
    fontWeight: '900',
  },
  statusBadgePending: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#0284C7',
  },
  statusBadgePendingText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
  },
  orderCardMeta: {
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 8,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardMetaText: {
    color: '#94A3B8',
    fontSize: 12,
    flex: 1,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  itemsSummaryText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  actionPill: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  actionPillText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  orderMetaCard: {
    backgroundColor: '#0F172A',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: '#CBD5E1',
    fontSize: 12,
    flex: 1,
  },
  progressContainer: {
    backgroundColor: '#111827',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 6,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  readyBadge: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  readyBadgeText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  checklistScroll: {
    padding: spacing.md,
    gap: 12,
  },
  checklistItemCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: '#1E293B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checklistItemReady: {
    borderColor: '#059669',
    backgroundColor: '#022C22',
  },
  itemInfoCol: {
    flex: 1,
    gap: 6,
  },
  locationBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  locationBadgeText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
  },
  itemProductName: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '900',
  },
  itemProductNameReady: {
    color: '#A7F3D0',
  },
  itemSkuQtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemSkuText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  fefoBatchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  fefoBatchBoxOverride: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  fefoBatchCode: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '800',
  },
  fefoBatchMeta: {
    color: '#94A3B8',
    fontSize: 11,
  },
  fefoBatchMissingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  fefoBatchMissingText: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '700',
  },
  changeBatchLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  changeBatchLinkText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  readyBtn: {
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    elevation: 2,
  },
  readyBtnChecked: {
    backgroundColor: '#10B981',
    borderColor: '#34D399',
  },
  readyBtnText: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '900',
  },
  readyBtnTextChecked: {
    color: '#04150F',
  },
  completeBtn: {
    height: 56,
    backgroundColor: '#10B981',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
    elevation: 4,
  },
  completeBtnDisabled: {
    opacity: 0.5,
  },
  completeBtnText: {
    color: '#04150F',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.md,
    maxHeight: '75%',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '900',
  },
  modalSub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: radius.pill,
    backgroundColor: '#1E293B',
  },
  batchOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: radius.md,
    padding: 12,
  },
  batchOptionRowSelected: {
    borderColor: '#10B981',
    backgroundColor: '#022C22',
  },
  batchOptionCode: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  batchOptionMeta: {
    color: '#94A3B8',
    fontSize: 12,
  },
});
```

## 6. Componentes UI

### MicromasterMovil/src/components/AppButton.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, softShadow, spacing } from '@/constants/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AppIconName = ComponentProps<typeof Ionicons>['name'];

interface AppButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  icon?: AppIconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const backgrounds: Record<AppButtonVariant, string> = {
  primary: colors.primary,
  secondary: colors.surfaceAlt,
  ghost: 'transparent',
  danger: colors.dangerSoft,
};

const labels: Record<AppButtonVariant, string> = {
  primary: colors.onPrimary,
  secondary: colors.text,
  ghost: colors.primary,
  danger: colors.danger,
};

const borders: Record<AppButtonVariant, string> = {
  primary: colors.primary,
  secondary: colors.border,
  ghost: 'transparent',
  danger: colors.danger,
};

export function AppButton({
  title,
  variant = 'primary',
  loading = false,
  icon,
  fullWidth = true,
  disabled,
  style,
  ...rest
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant !== 'ghost' && styles.shadow,
        {
          backgroundColor: backgrounds[variant],
          borderColor: borders[variant],
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={labels[variant]} size="small" />
      ) : (
        <>
          {icon ? <Ionicons color={labels[variant]} name={icon} size={18} /> : null}
          <Text style={[styles.label, { color: labels[variant] }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  shadow: {
    ...softShadow,
    shadowColor: colors.primary,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
```

### MicromasterMovil/src/components/Card.tsx

```tsx
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, softShadow, spacing } from '@/constants/theme';

interface CardProps extends PropsWithChildren {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accent?: boolean;
  header?: ReactNode;
}

export function Card({ children, onPress, style, accent = false, header }: CardProps) {
  const content = (
    <View style={[styles.card, accent && styles.accent, style]}>
      {header ? <View style={styles.header}>{header}</View> : null}
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    ...softShadow,
  },
  accent: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  header: {
    marginBottom: spacing.sm,
  },
});
```

### MicromasterMovil/src/components/CustomNumpad.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

interface CustomNumpadProps {
  value: string;
  onChange: (val: string) => void;
  onConfirm?: (val: string) => void;
  onCancel?: () => void;
  allowDecimal?: boolean;
  confirmLabel?: string;
  confirmColor?: string;
  title?: string;
  subtitle?: string;
  unit?: string;
  maxDigits?: number;
}

export function CustomNumpad({
  value,
  onChange,
  onConfirm,
  onCancel,
  allowDecimal = true,
  confirmLabel = 'Confirmar',
  confirmColor = colors.primary,
  title,
  subtitle,
  unit,
  maxDigits = 8,
}: CustomNumpadProps) {
  const handleDigit = (digit: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
    }

    if (value.length >= maxDigits) return;

    if (digit === '.') {
      if (!allowDecimal) return;
      if (value.includes('.')) return;
      onChange(value ? `${value}.` : '0.');
      return;
    }

    if (value === '0') {
      onChange(digit);
    } else {
      onChange(`${value}${digit}`);
    }
  };

  const handleBackspace = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }

    if (!value || value.length <= 1) {
      onChange('');
    } else {
      onChange(value.slice(0, -1));
    }
  };

  const handleClear = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
    }
    onChange('');
  };

  const handleConfirmPress = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }
    if (onConfirm) {
      onConfirm(value || '0');
    }
  };

  const renderKey = (label: string, onPress: () => void, isSpecial = false) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.keyButton,
        isSpecial && styles.specialKey,
        pressed && styles.keyPressed,
      ]}
    >
      <Text style={[styles.keyText, isSpecial && styles.specialKeyText]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      )}

      <View style={styles.displayContainer}>
        <View style={styles.displayRow}>
          <Text style={styles.displayText}>{value || '0'}</Text>
          {unit ? <Text style={styles.unitText}>{unit}</Text> : null}
        </View>
        {value.length > 0 && (
          <Pressable onPress={handleClear} style={styles.clearBadge}>
            <Text style={styles.clearBadgeText}>Limpiar</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          {renderKey('1', () => handleDigit('1'))}
          {renderKey('2', () => handleDigit('2'))}
          {renderKey('3', () => handleDigit('3'))}
        </View>
        <View style={styles.row}>
          {renderKey('4', () => handleDigit('4'))}
          {renderKey('5', () => handleDigit('5'))}
          {renderKey('6', () => handleDigit('6'))}
        </View>
        <View style={styles.row}>
          {renderKey('7', () => handleDigit('7'))}
          {renderKey('8', () => handleDigit('8'))}
          {renderKey('9', () => handleDigit('9'))}
        </View>
        <View style={styles.row}>
          {allowDecimal ? (
            renderKey('.', () => handleDigit('.'), true)
          ) : (
            renderKey('C', handleClear, true)
          )}
          {renderKey('0', () => handleDigit('0'))}
          <Pressable
            onPress={handleBackspace}
            style={({ pressed }) => [styles.keyButton, styles.specialKey, pressed && styles.keyPressed]}
          >
            <Ionicons color="#CBD5E1" name="backspace-outline" size={28} />
          </Pressable>
        </View>
      </View>

      {(onConfirm || onCancel) && (
        <View style={styles.actionRow}>
          {onCancel ? (
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [styles.cancelBtn, pressed && styles.cancelPressed]}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
          ) : null}

          {onConfirm ? (
            <Pressable
              onPress={handleConfirmPress}
              style={({ pressed }) => [
                styles.confirmBtn,
                { backgroundColor: confirmColor },
                pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
              ]}
            >
              <Ionicons color="#04150F" name="checkmark-circle" size={26} />
              <Text style={styles.confirmBtnText}>{confirmLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#1E293B',
    width: '100%',
  },
  header: {
    marginBottom: spacing.xs,
    alignItems: 'center',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
    textAlign: 'center',
  },
  displayContainer: {
    backgroundColor: '#020617',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: '#334155',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
  },
  displayText: {
    color: '#38BDF8',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 1,
  },
  unitText: {
    color: '#94A3B8',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  clearBadge: {
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  clearBadgeText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    gap: 10,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  keyButton: {
    flex: 1,
    height: 60,
    backgroundColor: '#1E293B',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 2,
  },
  specialKey: {
    backgroundColor: '#0F172A',
    borderColor: '#334155',
  },
  keyPressed: {
    backgroundColor: '#38BDF8',
    transform: [{ scale: 0.96 }],
  },
  keyText: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '800',
  },
  specialKeyText: {
    color: '#94A3B8',
    fontSize: 24,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: spacing.md,
  },
  cancelBtn: {
    flex: 1,
    height: 56,
    backgroundColor: '#1E293B',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#475569',
  },
  cancelPressed: {
    opacity: 0.7,
  },
  cancelBtnText: {
    color: '#CBD5E1',
    fontSize: 16,
    fontWeight: '700',
  },
  confirmBtn: {
    flex: 2,
    height: 56,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 4,
  },
  confirmBtnText: {
    color: '#04150F',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
```

### MicromasterMovil/src/components/EmptyState.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import type { AppIconName } from '@/components/AppButton';
import { colors, spacing } from '@/constants/theme';

interface EmptyStateProps {
  icon?: AppIconName;
  title: string;
  message?: string;
}

export function EmptyState({ icon = 'file-tray-outline', title, message }: EmptyStateProps) {
  return (
    <View style={styles.box}>
      <Ionicons color={colors.textMuted} name={icon} size={30} />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  message: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
});
```

### MicromasterMovil/src/components/RoleGate.tsx

```tsx
import { Redirect } from 'expo-router';
import type { PropsWithChildren } from 'react';

import { canReadModule } from '@/constants/roles';
import { useSession } from '@/context/AuthContext';

interface RoleGateProps extends PropsWithChildren {
  module: string;
}

export function RoleGate({ module: moduleId, children }: RoleGateProps) {
  const { user, isLoading } = useSession();

  if (isLoading) return null;

  if (!user || !canReadModule(user, moduleId)) {
    return <Redirect href="/(tabs)" />;
  }

  return <>{children}</>;
}
```

### MicromasterMovil/src/components/Screen.tsx

```tsx
import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/constants/theme';

interface ScreenProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: Edge[];
  header?: ReactNode;
}

export function Screen({
  children,
  style,
  contentStyle,
  edges = ['top', 'bottom'],
  header,
}: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={[styles.safe, style]}>
      {header ? <View style={styles.header}>{header}</View> : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
});
```

### MicromasterMovil/src/components/ScreenHeader.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}

export function ScreenHeader({ title, subtitle, back = false, right }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={10}
          onPress={() => router.back()}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Ionicons color={colors.primary} name="chevron-back" size={22} />
        </Pressable>
      ) : null}
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPressed: {
    opacity: 0.7,
  },
  texts: {
    flex: 1,
    gap: 1,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
```

### MicromasterMovil/src/components/SignaturePadModal.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius, spacing } from '@/constants/theme';

interface SignaturePadModalProps {
  visible: boolean;
  clientName?: string | null;
  onClose: () => void;
  onSave: (signatureData: string) => void;
}

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function encodeBase64Utf8(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }

  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i] ?? 0;
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : undefined;
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : undefined;

    const c1 = b1 >> 2;
    const c2 = ((b1 & 0x03) << 4) | ((b2 ?? 0) >> 4);
    const c3 = b2 === undefined ? 64 : (((b2 & 0x0f) << 2) | ((b3 ?? 0) >> 6));
    const c4 = b3 === undefined ? 64 : (b3 & 0x3f);

    out += BASE64_CHARS[c1];
    out += BASE64_CHARS[c2];
    out += c3 === 64 ? '=' : BASE64_CHARS[c3];
    out += c4 === 64 ? '=' : BASE64_CHARS[c4];
  }
  return out;
}

export function SignaturePadModal({
  visible,
  clientName,
  onClose,
  onSave,
}: SignaturePadModalProps) {
  const [paths, setPaths] = useState<string[]>([]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const startPt = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          setPaths((prev) => [...prev, startPt]);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const movePt = ` L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          setPaths((prev) => {
            if (prev.length === 0) return [`M${locationX.toFixed(1)},${locationY.toFixed(1)}`];
            const next = [...prev];
            next[next.length - 1] = next[next.length - 1] + movePt;
            return next;
          });
        },
      }),
    [],
  );

  const handleClear = () => {
    setPaths([]);
  };

  const handleConfirm = () => {
    if (paths.length === 0) return;

    const pathElements = paths
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />`,
      )
      .join('');

    const svgDocument =
      `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="220" viewBox="0 0 360 220">` +
      `<rect width="100%" height="100%" fill="#FFFFFF" />` +
      pathElements +
      `</svg>`;

    const dataUri = `data:image/svg+xml;base64,${encodeBase64Utf8(svgDocument)}`;
    onSave(dataUri);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Firma Digital del Cliente</Text>
              <Text style={styles.subtitle}>
                {clientName ? `Receptor: ${clientName}` : 'Firma con el dedo en el recuadro'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons color={colors.textMuted} name="close" size={24} />
            </Pressable>
          </View>

          <View style={styles.canvasContainer} {...panResponder.panHandlers}>
            <Svg style={StyleSheet.absoluteFill}>
              {paths.map((d, index) => (
                <Path
                  key={index}
                  d={d}
                  fill="none"
                  stroke="#10B981"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3.5}
                />
              ))}
            </Svg>

            {paths.length === 0 ? (
              <View pointerEvents="none" style={styles.placeholderBox}>
                <Ionicons color="#475569" name="pencil-outline" size={32} />
                <Text style={styles.placeholderText}>
                  El cliente debe firmar aquí con el dedo
                </Text>
                <View style={styles.signatureLine} />
              </View>
            ) : (
              <View pointerEvents="none" style={styles.signatureWatermark}>
                <View style={styles.signatureLineActive} />
                <Text style={styles.signatureLineLabel}>Firma Digital MicroMaster</Text>
              </View>
            )}
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              disabled={paths.length === 0}
              onPress={handleClear}
              style={[
                styles.clearButton,
                paths.length === 0 && styles.buttonDisabled,
              ]}
            >
              <Ionicons
                color={paths.length === 0 ? colors.textMuted : colors.danger}
                name="trash-outline"
                size={18}
              />
              <Text
                style={[
                  styles.clearButtonText,
                  paths.length === 0 && styles.textDisabled,
                ]}
              >
                Limpiar
              </Text>
            </Pressable>

            <Pressable
              disabled={paths.length === 0}
              onPress={handleConfirm}
              style={[
                styles.confirmButton,
                paths.length === 0 && styles.buttonDisabled,
              ]}
            >
              <Ionicons
                color={paths.length === 0 ? colors.textMuted : colors.onPrimary}
                name="checkmark-circle"
                size={20}
              />
              <Text
                style={[
                  styles.confirmButtonText,
                  paths.length === 0 && styles.textDisabled,
                ]}
              >
                Guardar Firma
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  canvasContainer: {
    height: 220,
    backgroundColor: '#070C15',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: '#334155',
    borderStyle: 'dashed',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderBox: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  placeholderText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  signatureLine: {
    width: 220,
    height: 1,
    backgroundColor: '#334155',
    marginTop: spacing.md,
  },
  signatureWatermark: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    right: 20,
  },
  signatureLineActive: {
    height: 1,
    backgroundColor: '#1E293B',
    marginBottom: 4,
  },
  signatureLineLabel: {
    color: '#475569',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  clearButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  clearButtonText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  confirmButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  confirmButtonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  buttonDisabled: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  textDisabled: {
    color: '#64748B',
  },
});
```

### MicromasterMovil/src/components/SosModal.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import { offlineService } from '@/services/offline.service';

interface SosModalProps {
  visible: boolean;
  onClose: () => void;
}

type EmergencyType = 'Falla Mecánica' | 'Accidente' | 'Vía Bloqueada';

const EMERGENCIES: { type: EmergencyType; label: string; icon: 'build' | 'warning' | 'car'; desc: string }[] = [
  {
    type: 'Falla Mecánica',
    label: 'Falla Mecánica',
    icon: 'build',
    desc: 'Motor, llanta pinchada o avería eléctrica',
  },
  {
    type: 'Accidente',
    label: 'Accidente',
    icon: 'car',
    desc: 'Colisión o emergencia en la vía',
  },
  {
    type: 'Vía Bloqueada',
    label: 'Vía Bloqueada',
    icon: 'warning',
    desc: 'Derrumbe, manifestación o paso cerrado',
  },
];

export function SosModal({ visible, onClose }: SosModalProps) {
  const [sending, setSending] = useState(false);
  const [sentType, setSentType] = useState<EmergencyType | null>(null);

  const handleSelect = async (emergency: EmergencyType) => {
    setSending(true);
    setSentType(emergency);

    let coords: { latitude: number; longitude: number } | null = null;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        coords = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
      }
    } catch {
    }

    try {
      await offlineService.sendSos(emergency, coords);
    } catch {
    } finally {
      setSending(false);
    }
  };

  const handleDone = () => {
    setSentType(null);
    onClose();
  };

  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons color="#FFFFFF" name="alert" size={28} />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>S.O.S. Pánico Logístico</Text>
              <Text style={styles.subtitle}>
                Dispara alerta con tu posición GPS al supervisor
              </Text>
            </View>
          </View>

          {sentType ? (
            <View style={styles.sentBox}>
              <View style={styles.checkCircle}>
                <Ionicons color={colors.success} name="checkmark" size={36} />
              </View>
              <Text style={styles.sentTitle}>¡Alerta Registrada!</Text>
              <Text style={styles.sentText}>
                Se ha enviado reporte por: <Text style={styles.bold}>{sentType}</Text>
              </Text>
              <Text style={styles.offlineNote}>
                Si estás en un sótano o sin señal, la alerta está guardada en tu teléfono y se transmitirá automáticamente apenas detecte red.
              </Text>
              <Pressable onPress={handleDone} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Entendido</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.prompt}>
                Selecciona la situación para alertar a la base:
              </Text>

              <View style={styles.optionsList}>
                {EMERGENCIES.map((item) => (
                  <Pressable
                    key={item.type}
                    disabled={sending}
                    onPress={() => handleSelect(item.type)}
                    style={({ pressed }) => [
                      styles.optionCard,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <View style={styles.optionIconBox}>
                      <Ionicons color="#EF4444" name={item.icon} size={26} />
                    </View>
                    <View style={styles.optionInfo}>
                      <Text style={styles.optionLabel}>{item.label}</Text>
                      <Text style={styles.optionDesc}>{item.desc}</Text>
                    </View>
                    <Ionicons color={colors.textMuted} name="chevron-forward" size={22} />
                  </Pressable>
                ))}
              </View>

              {sending ? (
                <View style={styles.sendingRow}>
                  <ActivityIndicator color="#EF4444" size="small" />
                  <Text style={styles.sendingText}>Obteniendo GPS y transmitiendo…</Text>
                </View>
              ) : null}

              <Pressable
                disabled={sending}
                onPress={onClose}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancelar / Falsa alarma</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl + 10,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EF4444',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
  },
  prompt: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  optionsList: {
    gap: spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 2,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  optionPressed: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#EF4444',
    transform: [{ scale: 0.98 }],
  },
  optionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionInfo: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  optionDesc: {
    color: colors.textMuted,
    fontSize: 12,
  },
  sendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  sendingText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  cancelText: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
  sentBox: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 2,
    borderColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  sentTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  sentText: {
    color: colors.text,
    fontSize: 15,
    textAlign: 'center',
  },
  bold: {
    color: colors.primary,
    fontWeight: '800',
  },
  offlineNote: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginVertical: spacing.sm,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
```

### MicromasterMovil/src/components/SplashScreenController.tsx

```tsx
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { useSession } from '@/context/AuthContext';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export function SplashScreenController() {
  const { isLoading } = useSession();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [isLoading]);

  return null;
}
```

### MicromasterMovil/src/components/StatusPill.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export type PillTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneColors: Record<PillTone, string> = {
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  info: colors.info,
  neutral: colors.textMuted,
};

interface StatusPillProps {
  label: string;
  tone?: PillTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
}

export function StatusPill({ label, tone = 'neutral', icon, style }: StatusPillProps) {
  const color = toneColors[tone];

  return (
    <View style={[styles.pill, { backgroundColor: `${color}22`, borderColor: `${color}55` }, style]}>
      {icon ? <Ionicons color={color} name={icon} size={12} /> : null}
      <Text style={[styles.text, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});
```

### MicromasterMovil/src/components/TextField.tsx

```tsx
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import type { AppIconName } from '@/components/AppButton';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  icon?: AppIconName;
  error?: string | null;
  secure?: boolean;
  keyboardType?: KeyboardTypeOptions;
}

export function TextField({ label, icon, error, secure = false, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
        ]}
      >
        {icon ? (
          <Ionicons
            color={focused ? colors.primary : colors.textMuted}
            name={icon}
            size={18}
          />
        ) : null}
        <TextInput
          autoCapitalize="none"
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          style={styles.input}
          onBlur={() => setFocused(false)}
          onFocus={() => setFocused(true)}
          {...rest}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            hitSlop={10}
            onPress={() => setHidden((value) => !value)}
          >
            <Ionicons color={colors.textMuted} name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs + 2,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 54,
  },
  fieldFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAlt,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: spacing.sm + 2,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginLeft: spacing.xs,
  },
});
```

## 7. Utilidades

### MicromasterMovil/src/utils/errors.ts

```typescript
import { isApiFailure } from '@/services/api';

export function getApiErrorMessage(error: unknown): string {
  if (isApiFailure(error)) {
    if (error.status === 422 && Object.keys(error.errors).length > 0) {
      return Object.values(error.errors)[0]?.[0] ?? error.message;
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

export function getApiValidationErrors(error: unknown): Record<string, string> {
  if (!isApiFailure(error)) return {};
  return Object.fromEntries(
    Object.entries(error.errors).map(([field, messages]) => [field, messages[0] ?? '']),
  );
}
```

### MicromasterMovil/src/utils/format.ts

```typescript
export function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number(value.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatNumber(value: number | string | null | undefined, decimals = 0): string {
  const amount = toNumber(value ?? 0);
  const fixed = Math.abs(amount).toFixed(decimals);
  const [wholePart, decimalPart] = fixed.split('.');
  const grouped = (wholePart ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = amount < 0 ? '-' : '';
  return decimalPart ? `${sign}${grouped},${decimalPart}` : `${sign}${grouped}`;
}

export function formatMoney(value: number | string | null | undefined): string {
  const amount = Math.round(toNumber(value ?? 0));
  return `${amount < 0 ? '-' : ''}$${formatNumber(Math.abs(amount))}`;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatTime(date: Date = new Date()): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function daysText(days?: number | null): string {
  if (typeof days !== 'number' || Number.isNaN(days)) return 'Sin fecha';
  if (days < 0) return `Vencido hace ${Math.abs(days)} d`;
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence mañana';
  return `Vence en ${days} d`;
}

export function statusTone(status?: string | null): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  switch (status) {
    case 'optimal':
    case 'completed':
    case 'delivered':
    case 'RESOLVED':
    case 'confirmed':
      return 'success';
    case 'warning':
    case 'pending':
    case 'assigned':
    case 'OPEN':
      return 'warning';
    case 'critical':
    case 'cancelled':
      return 'danger';
    case 'in_progress':
    case 'in_transit':
      return 'info';
    default:
      return 'neutral';
  }
}
```

### MicromasterMovil/src/utils/payload.ts

```typescript
import type { LoginResponse, User } from '@/types/models';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

export function pickToken(data: unknown): string | null {
  if (!isRecord(data)) return null;
  const nested = isRecord(data.data) ? data.data : null;
  const token =
    data.token ??
    data.access_token ??
    data.accessToken ??
    nested?.token ??
    nested?.access_token ??
    nested?.accessToken;
  return typeof token === 'string' ? token : null;
}

export function pickUser(data: unknown): User | null {
  if (!isRecord(data)) return null;
  const nested = isRecord(data.data) ? data.data : null;
  const candidate =
    (isRecord(data.user) ? data.user : null) ??
    (nested && isRecord(nested.user) ? nested.user : null) ??
    nested ??
    data;

  if (!isRecord(candidate)) return null;
  if (candidate.id === undefined && candidate.email === undefined) return null;
  return candidate as unknown as User;
}

export function pickCollection(data: unknown, key: string): unknown[] {
  if (Array.isArray(data)) return data;
  if (!isRecord(data)) return [];
  const nested = isRecord(data.data) ? data.data : null;
  const target = (Array.isArray(nested) ? nested : null) ?? nested?.[key] ?? data[key];
  if (Array.isArray(target)) return target;
  if (isRecord(target)) {
    const inner = target.data ?? target[key];
    if (Array.isArray(inner)) return inner;
  }
  return [];
}

export function pickObject(data: unknown, ...keys: string[]): Record<string, unknown> | null {
  if (!isRecord(data)) return null;
  let cursor: unknown = data;
  for (const key of [...keys, 'data', 'summary']) {
    if (isRecord(cursor) && isRecord(cursor[key])) {
      cursor = cursor[key];
    }
  }
  return isRecord(cursor) ? cursor : null;
}

export type { LoginResponse };
```

