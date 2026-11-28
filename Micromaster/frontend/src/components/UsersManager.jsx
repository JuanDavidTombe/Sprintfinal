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
  ADMINISTRADOR: 'bg-mm-dark-surface text-white border-mm-dark-surface',
  SUPERVISOR_LOGISTICO: 'bg-mm-primary-soft text-mm-primary border-mm-primary-border',
  SUPERVISOR_PRODUCCION: 'bg-amber-50 text-amber-800 border-amber-200',
  CONTADOR: 'bg-sky-50 text-sky-700 border-sky-200',
  OPERARIO_BODEGA: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  TRANSPORTISTA: 'bg-slate-100 text-mm-text-secondary border-slate-200',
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
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">Gestión de Usuarios & Roles</h1>
          <p className="text-xs text-mm-text-muted mt-0.5">Personal registrado y matriz de permisos RBAC</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded-lg bg-mm-primary text-white text-xs font-extrabold hover:bg-mm-primary-hover transition-colors flex items-center gap-1.5 shrink-0 btn-press"
        >
          <AppIcon name="person-plus" size={15} />
          Registrar Nuevo Usuario
        </button>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-fade-in">
          {toast}
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {data.pending > 0 && tab !== 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-mm-text flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
              <AppIcon name="person-fill-exclamation" size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-mm-text text-sm">
                  {data.pending === 1 ? '1 Solicitud de Registro Esperando Autorización' : `${data.pending} Solicitudes de Registro Esperando Autorización`}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                  ACCIÓN REQUERIDA
                </span>
              </div>
              <p className="text-xs text-mm-text-secondary mt-0.5">
                Hay nuevo personal recién registrado (como supervisores, bodega o conductores) esperando tu aprobación para poder entrar al sistema.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTab('pending')}
            className="px-4 py-2 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white text-xs font-bold transition-colors shrink-0 flex items-center gap-2 justify-center btn-press"
          >
            <AppIcon name="check2-circle" size={14} />
            Ver y Autorizar Solicitudes ({data.pending}) →
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 p-1.5 bg-mm-surface border border-mm-border rounded-xl w-full md:w-auto md:self-start">
        <button
          onClick={() => setTab('staff')}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
            tab === 'staff'
              ? 'bg-mm-primary text-white'
              : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          Personal Registrado
        </button>
        <button
          onClick={() => setTab('pending')}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 ${
            tab === 'pending'
              ? 'bg-mm-primary text-white'
              : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          Solicitudes Pendientes
          {data.pending > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] num-clean font-bold ${
                tab === 'pending' ? 'bg-mm-surface text-mm-primary' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {data.pending}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('rbac')}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
            tab === 'rbac'
              ? 'bg-mm-primary text-white'
              : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          <AppIcon name="shield-lock" size={13} />
          Matriz RBAC
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
            tab === 'audit'
              ? 'bg-mm-primary text-white'
              : 'text-mm-text-secondary hover:bg-mm-bg'
          }`}
        >
          <AppIcon name="journal-text" size={13} />
          Auditoría del Sistema
        </button>
      </div>

      {tab === 'pending' ? (
        <PendingUsersPanel onChanged={load} />
      ) : tab === 'rbac' ? (
        <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-mm-text">Matriz de Roles, Canales & Capacidades Granulares</h2>
              <p className="text-xs text-mm-text-muted">4 roles Web corporativos + 2 roles exclusivos de App Móvil (bloqueados en login Web).</p>
            </div>
            <TechBadge label="RBAC 2.5.0" color="plum" />
          </div>
          {rbacLoading ? (
            <p className="text-xs text-mm-text-muted py-8 text-center">Cargando matriz RBAC…</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {rbacRoles.map((r) => (
                <div key={r.value} className="rounded-xl border border-mm-border bg-mm-bg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${ROLE_BADGE[r.value] || 'bg-slate-100 text-mm-text-secondary border-slate-200'}`}>
                        {r.label}
                      </span>
                      <p className="text-[11px] font-mono text-mm-text-muted mt-1">{r.value}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      r.channel === 'mobile_only' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-mm-dark-surface text-white'
                    }`}>
                      {r.channel === 'mobile_only' ? 'Solo Móvil (Expo)' : 'Consola Web'}
                    </span>
                  </div>
                  <p className="text-xs text-mm-text-secondary">{r.description}</p>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold mb-1">Módulos Habilitados</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(r.modules || []).length > 0 ? r.modules.map((m) => (
                        <span key={m} className="px-2 py-0.5 rounded bg-mm-surface border border-mm-border text-[10px] font-mono text-mm-text-secondary">{m}</span>
                      )) : <span className="text-[10px] text-mm-text-muted">Sin módulos web</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-mm-text-muted font-bold mb-1">Capacidades (Gates / WriteGuard)</p>
                    <div className="flex flex-wrap gap-1">
                      {(r.abilities || []).slice(0, 14).map((ab) => (
                        <span key={ab} className="px-1.5 py-0.5 rounded bg-mm-primary-soft border border-mm-primary-border text-mm-primary text-[10px] font-mono font-semibold">{ab}</span>
                      ))}
                      {(r.abilities || []).length > 14 && (
                        <span className="px-1.5 py-0.5 rounded bg-mm-surface-hover text-mm-text-secondary text-[10px] num-clean font-medium">+{r.abilities.length - 14} más</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : tab === 'audit' ? (
        <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
          <div className="p-4 border-b border-mm-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-mm-text">Auditoría Inmutable del Sistema</h2>
              <p className="text-xs text-mm-text-muted num-clean font-medium">{auditMeta.total || 0} eventos críticos registrados en MySQL</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={auditFilters.search}
                onChange={(e) => setAuditFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
                placeholder="Buscar usuario, acción o modelo…"
                className="px-3 py-1.5 rounded-lg border border-mm-border text-xs bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
              />
              <select
                value={auditFilters.action}
                onChange={(e) => {
                  const next = { ...auditFilters, action: e.target.value, page: 1 };
                  setAuditFilters(next);
                  loadAudit(next);
                }}
                className="px-3 py-1.5 rounded-lg border border-mm-border text-xs bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
              >
                <option value="">Todas las acciones</option>
                {auditActions.map((act) => (
                  <option key={act} value={act}>{act}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => loadAudit()}
                className="px-3.5 py-1.5 rounded-lg bg-mm-primary text-white text-xs font-bold hover:bg-mm-primary-hover"
              >
                Filtrar
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-mm-bg border-b border-mm-border text-left text-[10px] uppercase tracking-wider text-mm-text-muted">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Entidad</th>
                  <th className="px-4 py-3">Detalle / IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mm-border/80">
                {auditLoading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-mm-text-muted">Cargando bitácora…</td></tr>
                ) : auditLogs.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-mm-text-muted">Sin registros para este filtro.</td></tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-mm-bg">
                      <td className="px-4 py-3 num-clean text-[11px] text-mm-text-muted whitespace-nowrap">{formatDate(log.created_at)}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-mm-text">{log.user?.name || 'Sistema'}</p>
                        <p className="text-[10px] text-mm-text-muted">{log.user?.role || 'INTERNAL'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-mm-dark-surface text-white font-mono text-[10px] font-bold">{log.action}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-mm-text-secondary">
                        {log.model_type}{log.model_id ? ` #${log.model_id}` : ''}
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        {log.new_values && (
                          <p className="text-[10px] font-mono text-mm-text-secondary truncate" title={JSON.stringify(log.new_values)}>
                            {JSON.stringify(log.new_values)}
                          </p>
                        )}
                        <p className="text-[10px] text-mm-text-muted font-mono">IP: {log.ip_address || '—'}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {auditMeta.pages > 1 && (
            <div className="p-3 border-t border-mm-border flex items-center justify-between text-xs text-mm-text-muted">
              <span className="num-clean font-medium">Página {auditMeta.current_page} de {auditMeta.pages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={auditMeta.current_page <= 1}
                  onClick={() => {
                    const next = { ...auditFilters, page: auditMeta.current_page - 1 };
                    setAuditFilters(next);
                    loadAudit(next);
                  }}
                  className="px-3 py-1 rounded-lg border border-mm-border disabled:opacity-40"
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
                  className="px-3 py-1 rounded-lg border border-mm-border disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="bg-mm-surface border border-mm-border rounded-xl overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-mm-border">
            <div className="p-3.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-mm-text-muted">Total Personal</span>
              <p className="text-xl font-bold num-clean text-mm-text mt-1">{data.total}</p>
              <span className="text-[11px] text-mm-text-muted">Usuarios registrados</span>
            </div>
            <div className="p-3.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-mm-text-muted">Activos</span>
              <p className="text-xl font-bold num-clean text-emerald-700 mt-1">{data.active}</p>
              <span className="text-[11px] text-mm-text-muted">Con acceso vigente</span>
            </div>
            <div className="p-3.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-mm-text-muted">Por Aprobar</span>
              <p className={`text-xl font-bold num-clean mt-1 ${data.pending > 0 ? 'text-mm-primary' : 'text-mm-text'}`}>{data.pending}</p>
              <span className="text-[11px] text-mm-text-muted">{data.pending > 0 ? '¡Requieren autorización!' : 'Sin solicitudes'}</span>
            </div>
            <div className="p-3.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-mm-text-muted">Inactivos</span>
              <p className="text-xl font-bold num-clean text-mm-text-secondary mt-1">{data.inactive}</p>
              <span className="text-[11px] text-mm-text-muted">Acceso bloqueado</span>
            </div>
          </div>

          <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-3 p-4 border-b border-mm-border">
              <h2 className="text-xs uppercase tracking-[0.14em] font-bold text-mm-text-secondary">Tabla de Personal</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: `Todos (${data.users.length})` },
                  { key: 'active', label: `Activos (${data.active})` },
                  ...(data.pending > 0 ? [{ key: 'pending', label: `Pendientes (${data.pending})` }] : []),
                  { key: 'inactive', label: `Inactivos (${data.inactive})` },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                      filter === f.key
                        ? 'bg-mm-primary text-white'
                        : 'bg-mm-bg text-mm-text-secondary border border-mm-border hover:text-mm-text'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:hidden divide-y divide-mm-border">
              {loading && <p className="p-6 text-center text-xs text-mm-text-muted">Cargando personal…</p>}
              {!loading && visible.length === 0 && (
                <p className="p-6 text-center text-xs text-mm-text-muted">Sin usuarios para este filtro</p>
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
                  <tr className="bg-mm-bg border-b border-mm-border">
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Nombre</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Correo</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Rol Asignado</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Estado</th>
                    <th className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mm-border/80">
                  {loading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-mm-text-muted">Cargando personal…</td>
                    </tr>
                  )}
                  {!loading && visible.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-mm-text-muted">Sin usuarios para este filtro</td>
                    </tr>
                  )}
                  {visible.map((u) => {
                    const isPending = u.status === 'PENDING';

                    return (
                      <tr key={u.id} className={`transition-colors ${isPending ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-mm-bg'}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isPending ? 'bg-amber-100 text-amber-900' : 'bg-mm-primary-soft border border-mm-primary-border text-mm-primary'
                            }`}>
                              {u.name?.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-mm-text truncate">{u.name}</p>
                              {u.id === currentUser?.id && (
                                <p className="text-[10px] text-mm-primary font-bold uppercase tracking-wider">Tú</p>
                              )}
                              {isPending && (
                                <p className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">Solicitud Pendiente</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-mm-text-muted truncate">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${ROLE_BADGE[u.role] || 'bg-slate-100 text-mm-text-secondary border-slate-200'}`}>
                            {u.role_label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              PENDIENTE
                            </span>
                          ) : (
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700'
                                : u.is_active
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-mm-text-muted'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                u.status === 'REJECTED' ? 'bg-rose-500' : u.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                              }`} />
                              {u.status === 'REJECTED' ? 'RECHAZADO' : u.is_active ? 'ACTIVO' : 'INACTIVO'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            {isPending ? (
                              <button
                                onClick={() => setTab('pending')}
                                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white flex items-center gap-1.5 transition-colors"
                              >
                                <AppIcon name="check2-circle" size={14} />
                                Autorizar
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => openEdit(u)}
                                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-mm-border text-mm-text-secondary hover:bg-mm-surface hover:border-mm-primary hover:text-mm-primary transition-colors"
                                >
                                  Editar
                                </button>
                                <button
                                  onClick={() => toggleStatus(u)}
                                  disabled={u.id === currentUser?.id}
                                  title={u.id === currentUser?.id ? 'No puedes desactivar tu propia cuenta' : ''}
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                                    u.is_active
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                  }`}
                                >
                                  {u.is_active ? 'Inactivar' : 'Reactivar'}
                                </button>
                                {u.id !== currentUser?.id && u.is_active && (
                                  <button
                                    onClick={() => openEmergencyRevoke(u)}
                                    title="Switch de Emergencia: desactiva usuario y revoca todos sus tokens al instante"
                                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-rose-700 text-white hover:bg-rose-800 transition-colors"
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
                  className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
                >
                  Cancelar
                </button>
                <button
                  onClick={submit}
                  disabled={saving || !form.name || !form.email || (!editing && !form.password)}
                  className="px-4 py-2 rounded-lg text-sm bg-mm-primary text-white font-bold hover:bg-mm-primary-hover disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {saving ? 'Guardando…' : editing ? 'Guardar Cambios' : 'Registrar Usuario'}
                </button>
              </>
            }
          >
            <form onSubmit={submit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Nombre Completo</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                    placeholder="Ej: Juan Perez"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Correo</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                    placeholder="usuario@micromaster.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">
                  {editing ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                  placeholder={editing ? 'Dejar vacío para mantener' : 'Mínimo 10 caracteres (mayúscula, minúscula y número)'}
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Rol Asignado</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                >
                  {data.roles.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                {selectedRole && (
                  <div className="mt-2 flex items-start gap-2 text-[11px] text-mm-text-muted">
                    <TechBadge label={`${selectedRole.modules.length} módulos`} color="plum" size="sm" />
                    <span className="pt-0.5">
                      Acceso: {selectedRole.modules.length ? selectedRole.modules.join(', ') : 'sin módulos completos'}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Teléfono</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                    placeholder="+57 300 000 0000"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Vehículo (conductores)</label>
                  <input
                    type="text"
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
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
                  className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmEmergencyRevoke}
                  disabled={revoking}
                  className="px-4 py-2 rounded-lg text-sm bg-rose-700 text-white font-bold hover:bg-rose-800 disabled:opacity-40"
                >
                  {revoking ? 'Revocando sesiones…' : 'Suspender y Revocar Tokens'}
                </button>
              </>
            }
          >
            <div className="space-y-3 text-sm text-mm-text-secondary">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                Esta acción desactiva inmediatamente la cuenta de <strong>{revokeTarget?.name}</strong> ({revokeTarget?.email}) y destruye el 100% de sus tokens activos (Web y App Móvil).
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Motivo para Auditoría (Opcional)</label>
                <input
                  type="text"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Ej: Robo de teléfono corporativo / desvinculación inmediata"
                  className="w-full px-4 py-2.5 rounded-lg border border-mm-border text-sm outline-none focus:ring-2 focus:ring-rose-500"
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
          isPending ? 'bg-amber-100 text-amber-900' : 'bg-mm-primary-soft border border-mm-primary-border text-mm-primary'
        }`}>
          {u.name?.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-mm-text truncate">
            {u.name} {isSelf && <span className="text-[10px] text-mm-primary uppercase">· Tú</span>}
          </p>
          <p className="text-[11px] text-mm-text-muted truncate">{u.email}</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${ROLE_BADGE[u.role] || 'bg-slate-100 text-mm-text-secondary border-slate-200'}`}>
              {u.role_label}
            </span>
            {isPending ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                PENDIENTE
              </span>
            ) : (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                u.status === 'REJECTED'
                  ? 'bg-rose-50 text-rose-700'
                  : u.is_active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-mm-text-muted'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  u.status === 'REJECTED' ? 'bg-rose-500' : u.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                }`} />
                {u.status === 'REJECTED' ? 'RECHAZADO' : u.is_active ? 'ACTIVO' : 'INACTIVO'}
              </span>
            )}
          </div>
          <p className="text-[10px] text-mm-text-muted mt-1.5 num-clean">Último acceso: {formatDate(u.last_login_at)}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {isPending ? (
              <button
                onClick={onAuthorize}
                className="flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white flex items-center justify-center gap-1.5"
              >
                <AppIcon name="check2-circle" size={14} />
                Autorizar Acceso
              </button>
            ) : (
              <>
                <button
                  onClick={onEdit}
                  className="flex-1 px-3 py-2 rounded-lg text-[11px] font-bold border border-mm-border text-mm-text-secondary hover:border-mm-primary"
                >
                  Editar
                </button>
                <button
                  onClick={onToggle}
                  disabled={isSelf}
                  className={`flex-1 px-3 py-2 rounded-lg text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed ${
                    u.is_active
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {u.is_active ? 'Inactivar' : 'Reactivar'}
                </button>
                {!isSelf && u.is_active && (
                  <button
                    onClick={onEmergencyRevoke}
                    className="w-full px-3 py-2 rounded-lg text-[11px] font-bold bg-rose-700 text-white"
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
