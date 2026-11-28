import React, { useCallback, useEffect, useRef, useState } from 'react';
import AppIcon from './AppIcon';
import { profile as profileApi, auth } from '../services/api';
import {
  MIN_BRIGHTNESS,
  MAX_BRIGHTNESS,
  brightnessToMixPct,
  getStoredBrightness,
  applyBrightness,
  subscribeBrightness,
} from '../utils/brightness';

const TABS = [
  { id: 'personal', label: 'Personal y Contacto', icon: 'pin-angle' },
  { id: 'laboral', label: 'Laboral y Operación', icon: 'buildings' },
  { id: 'seguridad', label: 'Seguridad y Accesos', icon: 'shield-lock' },
  { id: 'preferencias', label: 'Preferencias', icon: 'gear' },
];

const ROLE_BADGE = {
  ADMINISTRADOR: 'bg-mm-dark-surface text-white',
  SUPERVISOR_LOGISTICO: 'bg-mm-primary-soft text-mm-primary',
  SUPERVISOR_PRODUCCION: 'bg-amber-50 text-amber-800',
  CONTADOR: 'bg-sky-50 text-sky-700',
  OPERARIO_BODEGA: 'bg-emerald-50 text-emerald-700',
  TRANSPORTISTA: 'bg-slate-100 text-mm-text-secondary',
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
      className="w-full flex items-center justify-between gap-4 p-3.5 rounded-xl bg-mm-bg border border-mm-border hover:bg-slate-100/70 transition-colors text-left"
    >
      <span className="min-w-0 flex items-start gap-3">
        <AppIcon name={icon} size={16} className="text-mm-dark-surface mt-0.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-xs font-bold text-mm-text">{label}</span>
          {desc && <span className="block text-[10px] text-mm-text-muted leading-tight mt-0.5">{desc}</span>}
        </span>
      </span>
      <span className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${checked ? 'bg-mm-primary' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-mm-surface shadow transition-all ${checked ? 'left-[1.375rem]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, hint, disabled }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted mb-1 block">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm outline-none transition-colors ${
          disabled
            ? 'bg-slate-100 border-mm-border text-mm-text-muted cursor-not-allowed'
            : 'bg-mm-surface border-mm-border text-mm-text focus:border-mm-primary focus:ring-2 focus:ring-mm-primary/20'
        }`}
      />
      {hint && <p className="text-[10px] text-mm-text-muted mt-1">{hint}</p>}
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
  const [brightness, setBrightness] = useState(getStoredBrightness);

  useEffect(() => subscribeBrightness(setBrightness), []);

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
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-3">
      <div className="bg-mm-surface rounded-2xl border border-mm-border shadow-xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-slide-up">
        <div className="flex items-start justify-between gap-4 p-4 md:p-5 border-b border-mm-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-mm-primary-soft border border-mm-primary-border flex items-center justify-center overflow-hidden">
              {photoPreview ? (
                <img src={photoPreview} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-extrabold text-mm-primary">
                  {p.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base md:text-lg font-bold text-mm-text truncate">Mi Perfil</h2>
              <p className="text-[11px] text-mm-text-muted truncate">
                {p.name} {p.employee_code ? `· ${p.employee_code}` : ''}
              </p>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[9px] font-bold ${ROLE_BADGE[p.role] || 'bg-slate-100 text-mm-text-secondary'}`}>
                {p.role_label}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 shrink-0 rounded-lg bg-mm-bg hover:bg-slate-100 border border-mm-border flex items-center justify-center text-mm-text-muted"
          >
            <AppIcon name="x-lg" size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="px-3 md:px-5 pt-3 shrink-0 border-b border-mm-border bg-mm-bg">
          <div className="flex gap-1.5 overflow-x-auto pb-2.5 -mx-1 px-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setError(''); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors ${
                  tab === t.id ? 'bg-mm-primary text-white' : 'bg-mm-surface border border-mm-border text-mm-text-secondary hover:text-mm-text'
                }`}
              >
                <AppIcon name={t.icon} size={13} aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(toast || error) && (
          <div className="px-4 md:px-5 pt-3 shrink-0">
            {toast && <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold animate-fade-in">{toast}</div>}
            {error && <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">{error}</div>}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
          {loading ? (
            <p className="text-xs text-mm-text-muted text-center py-10">Cargando perfil…</p>
          ) : tab === 'personal' ? (
            <div className="space-y-5">
              <section className="bg-mm-bg border border-mm-border rounded-xl p-4">
                <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted mb-3">Fotografía de Perfil</h3>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="w-16 h-16 shrink-0 rounded-xl bg-mm-dark-surface flex items-center justify-center overflow-hidden">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Vista previa" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-extrabold text-white">{p.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} />
                    <button
                      onClick={() => fileRef.current?.click()}
                      disabled={saving}
                      className="px-3.5 py-2 rounded-lg bg-mm-primary text-white text-[11px] font-bold hover:bg-mm-primary-hover disabled:opacity-40 flex items-center gap-1.5"
                    >
                      <AppIcon name="camera" size={13} aria-hidden="true" /> {photoPreview ? 'Actualizar foto' : 'Cargar foto'}
                    </button>
                    {photoPreview && (
                      <button
                        onClick={removePhoto}
                        disabled={saving}
                        className="px-3.5 py-2 rounded-lg bg-mm-surface border border-mm-border text-[11px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[10px] text-mm-text-muted mt-3">JPG, PNG o WEBP · máximo 2 MB.</p>
              </section>

              <form onSubmit={savePersonal} className="space-y-4">
                <div>
                  <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted mb-3">Campos de Identificación</h3>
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
                  <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted mb-3">Contacto Directo</h3>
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
                  className="px-5 py-2.5 rounded-lg bg-mm-primary text-white text-xs font-bold hover:bg-mm-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5"
                >
                  {saving ? 'Guardando…' : <><AppIcon name="floppy" size={13} aria-hidden="true" /> Guardar Información</>}
                </button>
              </form>
            </div>
          ) : tab === 'laboral' ? (
            <div className="space-y-4">
              <div className="bg-mm-dark-surface text-white rounded-xl p-5 border border-mm-sidebar-mid">
                <h3 className="text-[10px] uppercase tracking-[0.16em] text-mm-primary-border mb-3 font-bold">Rol Asignado</h3>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold truncate">{p.role_label}</p>
                    <p className="text-[10px] text-white/60 font-mono mt-0.5">{p.role}</p>
                  </div>
                  <span className="shrink-0 text-[9px] bg-mm-primary text-white px-2 py-1 rounded-md font-bold uppercase">
                    Solo lectura
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {(p.role_permissions?.modules || []).map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-md bg-white/10 text-white/80 text-[9px] font-mono">{m}</span>
                  ))}
                </div>
                <p className="text-[10px] text-white/55 mt-3 leading-snug flex items-center gap-1.5">
                  <AppIcon name="lock-fill" size={11} aria-hidden="true" /> El rol lo asigna el administrador en Gestión de Usuarios & Roles. No puede modificarse desde el perfil.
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
                  <div key={f.label} className="bg-mm-bg border border-mm-border rounded-xl p-3.5">
                    <div className="flex items-center gap-2 mb-1">
                      <AppIcon name={f.icon} size={13} className="text-mm-primary" aria-hidden="true" />
                      <span className="text-[9px] uppercase tracking-[0.14em] text-mm-text-muted font-bold">{f.label}</span>
                    </div>
                    <p className="text-sm font-semibold text-mm-text break-words">{f.value || '—'}</p>
                  </div>
                ))}
              </div>

              <div className="bg-mm-bg border border-mm-border rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-mm-text-muted font-bold">Último acceso</p>
                  <p className="text-sm num-clean font-semibold text-mm-text mt-0.5">{formatDateTime(p.last_login_at)}</p>
                </div>
                <span className={`shrink-0 px-2 py-1 rounded-md text-[9px] font-bold flex items-center gap-1 ${p.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  <AppIcon name={p.is_active ? 'check-circle-fill' : 'slash-circle'} size={11} aria-hidden="true" />
                  {p.is_active ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </div>
            </div>
          ) : tab === 'seguridad' ? (
            <div className="space-y-5">
              <form onSubmit={savePassword} className="bg-mm-bg border border-mm-border rounded-xl p-4 space-y-3.5">
                <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted">Cambio de Contraseña</h3>
                <Field label="Contraseña Actual" type="password" value={passwords.current_password} onChange={(v) => setPasswords({ ...passwords, current_password: v })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Nueva Contraseña" type="password" value={passwords.password} onChange={(v) => setPasswords({ ...passwords, password: v })} />
                  <Field label="Confirmar Contraseña" type="password" value={passwords.password_confirmation} onChange={(v) => setPasswords({ ...passwords, password_confirmation: v })} />
                </div>
                <p className="text-[10px] text-mm-text-muted">Mínimo 10 caracteres (incluyendo mayúscula, minúscula y número). Al cambiarla se cerrarán las demás sesiones.</p>
                <button
                  type="submit"
                  disabled={saving || !passwords.current_password || passwords.password.length < 10 || !passwords.password_confirmation}
                  className="px-4 py-2 rounded-lg bg-mm-primary text-white text-[11px] font-bold hover:bg-mm-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5"
                >
                  <AppIcon name="key" size={13} aria-hidden="true" /> Actualizar Contraseña
                </button>
              </form>

              <div className="bg-mm-bg border border-mm-border rounded-xl p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted">Sesiones Activas</h3>
                  <span className="text-[10px] text-mm-text-muted font-bold num-clean">{sessions.length} abierta(s)</span>
                </div>

                <div className="space-y-2">
                  {sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 bg-mm-surface border border-mm-border rounded-lg px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-mm-text truncate">{s.device}</p>
                        <p className="text-[10px] text-mm-text-muted flex items-center gap-1">
                          {s.is_current ? (
                            <>
                              <AppIcon name="check-circle-fill" size={11} className="text-emerald-600" aria-hidden="true" /> Esta sesión
                            </>
                          ) : (
                            `Último uso: ${formatDateTime(s.last_used_at)}`
                          )}
                        </p>
                      </div>
                      {s.is_current ? (
                        <span className="shrink-0 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[9px] font-bold text-emerald-700 uppercase">Actual</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => revokeSingleSession(s.id)}
                          disabled={saving}
                          className="shrink-0 px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[10px] font-bold text-rose-700 disabled:opacity-40 transition-colors"
                        >
                          Cerrar sesión
                        </button>
                      )}
                    </div>
                  ))}
                  {sessions.length === 0 && <p className="text-[11px] text-mm-text-muted text-center py-3">Sin sesiones registradas</p>}
                </div>

                <button
                  onClick={closeAllSessions}
                  disabled={saving || externalSessions.length === 0}
                  className="mt-3 w-full px-4 py-2 rounded-lg bg-mm-surface border border-rose-200 text-rose-600 text-[11px] font-bold hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {externalSessions.length === 0
                    ? 'No hay sesiones externas'
                    : `Cerrar todas las sesiones externas (${externalSessions.length})`}
                </button>

                <button
                  onClick={logout}
                  disabled={saving}
                  className="mt-2 w-full px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <AppIcon name="power" size={13} aria-hidden="true" />
                  Cerrar sesión en este equipo
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-mm-text-muted mb-1.5 block font-bold">Idioma del Sistema</label>
                  <select
                    value={prefs.locale}
                    onChange={(e) => setPrefs({ ...prefs, locale: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border bg-mm-surface text-sm outline-none focus:border-mm-primary"
                  >
                    <option value="es">Español</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.14em] text-mm-text-muted mb-1.5 block font-bold">Tema Visual</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { v: 'light', label: 'Modo Claro', icon: 'sun' },
                      { v: 'dark', label: 'Modo Oscuro', icon: 'moon-stars' },
                    ].map((t) => (
                      <button
                        key={t.v}
                        onClick={() => setPrefs({ ...prefs, theme: t.v })}
                        className={`px-3 py-2 rounded-lg border text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 ${
                          prefs.theme === t.v
                            ? 'bg-mm-primary text-white border-mm-primary'
                            : 'bg-mm-surface border-mm-border text-mm-text-secondary hover:bg-mm-bg'
                        }`}
                      >
                        <AppIcon name={t.icon} size={13} aria-hidden="true" />
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-mm-border bg-mm-bg space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AppIcon name="sun" size={13} className="text-mm-primary shrink-0" aria-hidden="true" />
                    <label
                      htmlFor="mm-profile-brightness"
                      className="text-[10px] uppercase tracking-[0.14em] text-mm-text-muted font-bold"
                    >
                      Intensidad de Brillo (Fondos Claros)
                    </label>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {prefs.theme === 'dark' && (
                      <span className="text-[10px] text-mm-text-muted">Solo aplica en Modo Claro</span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-mm-primary-soft border border-mm-primary-border text-mm-primary text-[11px] num-clean font-bold">
                      {brightness}%
                    </span>
                  </div>
                </div>

                <input
                  id="mm-profile-brightness"
                  type="range"
                  min={MIN_BRIGHTNESS}
                  max={MAX_BRIGHTNESS}
                  step={1}
                  value={brightness}
                  onChange={(e) => setBrightness(applyBrightness(e.target.value))}
                  style={{ '--slider-pct': `${brightnessToMixPct(brightness)}%` }}
                  aria-label="Intensidad de brillo de los fondos claros"
                  className="mm-brightness-slider w-full cursor-pointer"
                />

                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { v: 45, label: 'Suave (45%)' },
                    { v: 70, label: 'Balanceado (70%)' },
                    { v: 100, label: 'Blanco (100%)' },
                  ].map((preset) => (
                    <button
                      key={preset.v}
                      type="button"
                      onClick={() => setBrightness(applyBrightness(preset.v))}
                      className={`px-2.5 py-1 rounded-md border text-[11px] num-clean font-semibold transition-colors ${
                        brightness === preset.v
                          ? 'bg-mm-primary text-white border-mm-primary'
                          : 'bg-mm-surface border-mm-border text-mm-text-secondary hover:bg-mm-surface-hover'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] uppercase tracking-[0.16em] font-bold text-mm-text-muted mb-3">Configuración de Notificaciones</h3>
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
                className="px-5 py-2.5 rounded-lg bg-mm-primary text-white text-xs font-bold hover:bg-mm-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5"
              >
                {saving ? 'Guardando…' : <><AppIcon name="floppy" size={13} aria-hidden="true" /> Guardar Preferencias</>}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 p-4 md:p-5 border-t border-mm-border bg-mm-bg shrink-0">
          <span className="text-[10px] text-mm-text-muted hidden sm:block">
            Sesión autenticada por Laravel Sanctum
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg text-xs font-bold bg-mm-dark-surface text-white hover:bg-mm-sidebar-top transition-colors"
            >
              Cerrar Ventana
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}