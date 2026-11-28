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
    <div className="flex h-dvh bg-mm-bg overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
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
        <main ref={mainRef} className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain p-3 sm:p-4 lg:p-5 bg-mm-bg transition-colors">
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
      <div className="min-h-dvh bg-mm-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-mm-primary/20 border-t-mm-primary rounded-full animate-spin" />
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
