import React, { useCallback, useEffect, useState } from 'react';
import AppIcon from './AppIcon';
import { admin } from '../services/api';
import Modal from './Modal';
import { REGISTRABLE_ROLES } from '../constants/roles';

const ROLE_BADGE = {
  ADMINISTRADOR: 'bg-mm-dark-surface text-white border-mm-dark-surface',
  SUPERVISOR_LOGISTICO: 'bg-mm-primary-soft text-mm-primary border-mm-primary-border',
  SUPERVISOR_PRODUCCION: 'bg-amber-50 text-amber-800 border-amber-200',
  CONTADOR: 'bg-sky-50 text-sky-800 border-sky-200',
  OPERARIO_BODEGA: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  TRANSPORTISTA: 'bg-slate-100 text-mm-text-secondary border-slate-200',
};

const FIELD =
  'w-full px-3.5 py-2.5 rounded-lg border border-mm-border bg-mm-surface text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none';
const LABEL = 'text-xs uppercase tracking-wider text-mm-text-muted mb-1 block';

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
    <div className="space-y-4 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text flex items-center gap-2 flex-wrap">
            Solicitudes Pendientes
            {total > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs num-clean font-bold align-middle">
                {total}
              </span>
            )}
          </h1>
          <p className="text-xs text-mm-text-muted mt-0.5">
            Cuentas pendientes de validación y habilitación operativa por el Administrador
          </p>
        </div>
        <button
          onClick={load}
          className="px-4 py-2 rounded-lg bg-mm-primary text-white text-xs font-extrabold hover:bg-mm-primary-hover transition-colors flex items-center gap-1.5 btn-press"
        >
          <AppIcon name="arrow-clockwise" size={14} aria-hidden="true" /> Actualizar
        </button>
      </div>

      {toast && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-fade-in">
          {toast}
        </div>
      )}

      {error && !target && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-xs text-mm-text-muted bg-mm-surface rounded-xl border border-mm-border">
          Cargando solicitudes…
        </div>
      ) : rows.length === 0 ? (
        <div className="p-10 text-center bg-mm-surface rounded-xl border border-mm-border">
          <AppIcon name="check-circle-fill" size={28} className="text-emerald-500 mb-2" aria-hidden="true" />
          <p className="text-sm font-bold text-mm-text">No hay solicitudes pendientes</p>
          <p className="text-xs text-mm-text-muted mt-1">
            No existen cuentas pendientes de aprobación administrativa.
          </p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {rows.map((u) => (
              <div key={u.id} className="p-4 bg-mm-surface rounded-xl border border-mm-border">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-mm-primary-soft border border-mm-primary-border text-mm-primary flex items-center justify-center text-xs font-bold shrink-0">
                    {u.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-mm-text truncate">{u.name}</p>
                    <p className="text-[11px] text-mm-text-muted truncate">{u.email}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <dt className="text-mm-text-muted uppercase tracking-wider text-[9px]">Documento</dt>
                    <dd className="text-mm-text-secondary font-semibold num-clean">{u.identity_document || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-mm-text-muted uppercase tracking-wider text-[9px]">Teléfono</dt>
                    <dd className="text-mm-text-secondary font-semibold num-clean">{u.phone || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-mm-text-muted uppercase tracking-wider text-[9px]">Rol solicitado</dt>
                    <dd className="truncate">{u.requested_role_label || u.role_label}</dd>
                  </div>
                  <div>
                    <dt className="text-mm-text-muted uppercase tracking-wider text-[9px]">Solicitado</dt>
                    <dd className="text-mm-text-secondary font-semibold num-clean">{formatDate(u.created_at)}</dd>
                  </div>
                </dl>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => openApprove(u)}
                    className="flex-1 px-3 py-2 rounded-lg text-[11px] font-bold bg-mm-primary text-white hover:bg-mm-primary-hover flex items-center justify-center gap-1"
                  >
                    <AppIcon name="check-lg" size={13} aria-hidden="true" /> Aprobar
                  </button>
                  <button
                    onClick={() => openReject(u)}
                    className="flex-1 px-3 py-2 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center gap-1"
                  >
                    <AppIcon name="x-lg" size={13} aria-hidden="true" /> Rechazar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-mm-bg border-b border-mm-border">
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Nombre</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Correo</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Documento</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Rol Solicitado</th>
                    <th className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Fecha Solicitud</th>
                    <th className="px-4 py-3 text-right text-[10px] uppercase tracking-[0.14em] text-mm-text-muted">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mm-border/80">
                  {rows.map((u) => (
                    <tr key={u.id} className="hover:bg-mm-bg transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-mm-primary-soft border border-mm-primary-border text-mm-primary flex items-center justify-center text-xs font-bold shrink-0">
                            {u.name?.charAt(0)}
                          </div>
                          <p className="text-sm font-semibold text-mm-text truncate">{u.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-mm-text-muted truncate">{u.email}</td>
                      <td className="px-4 py-3 text-xs num-clean font-medium text-mm-text-secondary">{u.identity_document || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${ROLE_BADGE[u.requested_role || u.role] || 'bg-slate-100 text-mm-text-secondary border-slate-200'}`}>
                          {u.requested_role_label || u.role_label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] num-clean text-mm-text-muted">{formatDate(u.created_at)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openApprove(u)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-mm-primary text-white hover:bg-mm-primary-hover transition-colors btn-press flex items-center gap-1"
                          >
                            <AppIcon name="check-lg" size={12} aria-hidden="true" /> Aprobar
                          </button>
                          <button
                            onClick={() => openReject(u)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors btn-press flex items-center gap-1"
                          >
                            <AppIcon name="x-lg" size={12} aria-hidden="true" /> Rechazar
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
              className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
            >
              Cancelar
            </button>
            <button
              onClick={confirm}
              disabled={saving}
              className={`px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed ${
                target?.mode === 'approve'
                  ? 'bg-mm-primary text-white hover:bg-mm-primary-hover'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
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
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {error}
            </div>
          )}

          {target && (
            <div className="p-3 rounded-lg bg-mm-bg border border-mm-border text-xs text-mm-text-secondary space-y-1">
              <p><span className="text-mm-text-muted">Correo:</span> {target.user.email}</p>
              <p><span className="text-mm-text-muted">Documento:</span> {target.user.identity_document || '—'}</p>
              <p><span className="text-mm-text-muted">Teléfono:</span> {target.user.phone || '—'}</p>
              <p><span className="text-mm-text-muted">Rol solicitado:</span> {target.user.requested_role_label || target.user.role_label}</p>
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
                <p className="mt-1.5 text-[11px] text-mm-text-muted">
                  Puedes asignar un rol distinto al solicitado; queda registrado como rol oficial.
                </p>
              </div>
              <p className="text-[11px] text-mm-text-muted">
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
              <p className="text-[11px] text-mm-text-muted">
                La solicitud queda como <strong>RECHAZADA</strong> y el usuario no podrá iniciar sesión.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}