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
    <div className="min-h-dvh bg-mm-bg technical-grid flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-mm-surface rounded-2xl border border-mm-border shadow-lg overflow-hidden animate-fade-in">
        <div className="lg:col-span-5 bg-mm-dark-surface text-white p-5 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5 min-w-0">
                <MicroMasterLogo size={40} />
                <div className="min-w-0">
                  <h1 className="text-lg font-black tracking-tight leading-none text-white truncate">
                    MICROMASTER
                  </h1>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65 block mt-0.5 truncate">
                    Popayán · Food ERP
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/20 text-white text-[10px] num-clean font-bold shrink-0">
                BPM · INVIMA
              </span>
            </div>

            <div className="mt-6 space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug text-white">
                Control de Planta Alimenticia, Lotes FEFO y Distribución B2B.
              </h2>
              <p className="text-xs text-white/75 leading-relaxed">
                Trazabilidad desde el muelle de recepción (ASN/Factura), escandallo de recetas industriales y control de mermas hasta la entrega refrigerada con liquidación de caja.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-white/[0.08] border border-white/15">
                <div className="flex items-center gap-1.5 text-white text-xs font-bold">
                  <AppIcon name="scale" size={14} className="text-mm-primary-border" />
                  <span>WIP · Balance</span>
                </div>
                <p className="text-[10px] text-white/70 mt-0.5">Trazabilidad MP → PT y control de rendimientos</p>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.08] border border-white/15">
                <div className="flex items-center gap-1.5 text-white text-xs num-clean font-bold">
                  <AppIcon name="qr-code-scan" size={14} className="text-mm-primary-border" />
                  <span>100% FEFO</span>
                </div>
                <p className="text-[10px] text-white/70 mt-0.5">Rotación estricta por vencimiento</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-[10px] num-clean font-medium text-white/60">
            <span>POPAYÁN, CAUCA · COP</span>
            <span>v2.5.0</span>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between bg-mm-surface">
          <div>
            <div className="mb-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-mm-primary block mb-1">
                ACCESO OPERATIVO
              </span>
              <h2 className="text-lg font-extrabold text-mm-text">Ingreso de Personal Autorizado</h2>
              <p className="text-xs text-mm-text-muted">Autenticación por rol operativo RBAC</p>
            </div>

            {error && (
              <div className="mb-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-medium text-rose-700 flex items-center gap-2">
                <AppIcon name="exclamation-octagon-fill" size={15} className="text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs font-medium text-amber-900 flex items-center gap-2">
                <AppIcon name="hourglass-split" size={15} className="text-amber-600 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">
                  Correo Corporativo
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border bg-mm-bg focus:bg-mm-surface text-sm text-mm-text focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none transition-colors"
                  placeholder="operador@micromaster.com"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">
                  Contraseña de Turno
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border bg-mm-bg focus:bg-mm-surface text-sm text-mm-text focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-mm-primary hover:bg-mm-primary-hover disabled:opacity-40 text-white py-3 rounded-lg font-extrabold text-xs uppercase tracking-wider btn-press transition-colors flex items-center justify-center gap-2"
              >
                <AppIcon name="box-arrow-in-right" size={15} />
                {loading ? 'VERIFICANDO CREDENCIALES...' : 'INGRESAR A PLANTA'}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-mm-border text-[11px] text-mm-text-muted flex items-center justify-between gap-2 flex-wrap">
            <span>Acceso restringido a personal de planta</span>
            <span className="font-medium text-mm-text-muted">Plataforma Web ERP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
