import React from 'react';
import { Link } from 'react-router-dom';
import AppIcon, { MicroMasterLogo } from '../components/AppIcon';

export default function PendingApproval() {
  return (
    <div className="min-h-dvh bg-mm-bg technical-grid flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-lg text-center animate-fade-in">
        <div className="bg-mm-surface rounded-2xl border border-mm-border p-6 sm:p-7 shadow-sm">
          <div className="inline-flex justify-center mb-3">
            <MicroMasterLogo size={52} />
          </div>

          <h1 className="text-lg sm:text-xl font-extrabold text-mm-text flex items-center justify-center gap-2">
            <AppIcon name="hourglass-split" size={18} className="text-amber-500" />
            <span>Solicitud de Alta Operativa Registrada</span>
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-mm-text-secondary leading-relaxed">
            Tus datos fueron recibidos en la <strong className="text-mm-text">Administración de MicroMaster</strong>. Por seguridad de planta y cadena de frío, el Administrador debe validar y activar tu rol antes del primer ingreso.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[11px] num-clean font-bold uppercase tracking-wider text-amber-900">
              ESTADO: PENDIENTE DE AUTORIZACIÓN RBAC
            </span>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-mm-bg border border-mm-border text-left text-xs text-mm-text-secondary space-y-1">
            <p className="font-bold text-mm-text">¿Qué sucede ahora?</p>
            <p>1. El Administrador verá una alerta inmediata en su panel de Usuarios & Permisos.</p>
            <p>2. Al aprobar tu perfil, podrás iniciar sesión con tu correo y contraseña en Web y App Móvil.</p>
          </div>

          <Link
            to="/login"
            className="mt-5 inline-flex items-center justify-center gap-2 w-full bg-mm-primary hover:bg-mm-primary-hover text-white py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider btn-press transition-colors"
          >
            <AppIcon name="arrow-left" size={15} />
            <span>Volver al Inicio de Sesión</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
