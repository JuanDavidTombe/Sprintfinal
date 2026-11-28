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
    <div className="space-y-4 md:space-y-5 animate-fade-in">
      <div className="bg-mm-surface rounded-xl border border-mm-border p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text">Configuración del Sistema</h1>
          <p className="text-xs text-mm-text-muted mt-0.5">Perfil B2B de la empresa y parámetros de operación en Popayán, Cauca</p>
        </div>
        <TechBadge label="MICROMASTER B2B" color="plum" />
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

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 bg-mm-surface rounded-xl border border-mm-border p-5 md:p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-primary mb-5 flex items-center gap-2">
            <AppIcon name="building" size={14} aria-hidden="true" /> Perfil B2B de la Empresa
          </h2>

          {loading ? (
            <p className="text-xs text-mm-text-muted py-8 text-center">Cargando perfil…</p>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELDS.map((f) => (
                  <div key={f.key}>
                    <label className="text-xs font-bold uppercase tracking-wider text-mm-text-muted mb-1 block">
                      {f.label} {f.required && <span className="text-rose-500">*</span>}
                    </label>
                    <input
                      type={f.type}
                      value={form[f.key]}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                    />
                    {f.hint && <p className="text-[10px] text-mm-text-muted mt-1">{f.hint}</p>}
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-mm-text-muted mb-1 block">
                  Dirección de Bodega Central <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.warehouse_address}
                  onChange={(e) => setForm({ ...form, warehouse_address: e.target.value })}
                  placeholder="Zona Industrial Norte, Bodega Central, Popayán"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                />
                <p className="text-[10px] text-mm-text-muted mt-1">
                  Dirección física de la planta procesadora y bodega central (despacho por zonas).
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-mm-primary text-white text-xs font-extrabold hover:bg-mm-primary-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 btn-press"
                >
                  {saving ? 'Guardando…' : <><AppIcon name="floppy-fill" size={14} aria-hidden="true" /> Guardar Cambios</>}
                </button>
                <button
                  type="button"
                  onClick={load}
                  className="px-5 py-2.5 rounded-lg bg-mm-surface border border-mm-border text-xs font-bold text-mm-text-secondary hover:bg-mm-bg transition-colors"
                >
                  Descartar Cambios
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-mm-dark-surface text-white rounded-xl p-5 border border-mm-sidebar-mid">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-primary-border mb-4">Ficha de la Empresa</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/60 shrink-0">Nombre</span>
                <span className="text-sm font-bold text-right truncate">{form.company_name || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/60 shrink-0">NIT</span>
                <span className="text-sm num-clean font-medium text-right truncate">{form.tax_id || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/60 shrink-0">Teléfono</span>
                <span className="text-sm num-clean font-medium text-right truncate">{form.phone || '—'}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                <span className="text-[11px] text-white/60 shrink-0">Correo</span>
                <span className="text-sm text-right truncate">{form.email || '—'}</span>
              </div>
              <div>
                <span className="text-[11px] text-white/60">Bodega Central</span>
                <p className="text-sm mt-1 leading-snug">{form.warehouse_address || '—'}</p>
              </div>
            </div>
          </div>

          {system && (
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-mm-text-muted mb-3">Parámetros del Sistema</h3>
              <div className="divide-y divide-mm-border">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-mm-text-muted">Versión Plataforma</span>
                  <span className="text-xs font-bold num-clean text-mm-text">{system.version || '2.5.0'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-mm-text-muted">Entorno</span>
                  <span className="text-xs font-bold text-mm-text uppercase">{system.environment || 'production'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-mm-text-muted">Zona Horaria</span>
                  <span className="text-xs font-bold text-mm-text">{system.timezone || 'America/Bogota'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[10px] uppercase tracking-wider text-mm-text-muted">Moneda</span>
                  <span className="text-xs font-bold num-clean text-mm-text">{system.currency || 'COP'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}