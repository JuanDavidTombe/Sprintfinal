import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import UserProfileModal from './UserProfileModal';
import AiCopilotDrawer from './AiCopilotDrawer';
import AppIcon from './AppIcon';
import {
  MIN_BRIGHTNESS,
  MAX_BRIGHTNESS,
  DEFAULT_BRIGHTNESS,
  brightnessToMixPct,
  getStoredBrightness,
  applyBrightness,
  subscribeBrightness,
} from '../utils/brightness';

const ROUTE_TITLES = {
  '/': { section: 'Inicio', title: 'Resumen Operativo de Planta & Cadena de Frío', badge: 'PLANTA ACTIVA' },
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
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [brightness, setBrightness] = useState(getStoredBrightness);
  const location = useLocation();
  const roleLabel = user?.role_label || 'Usuario';
  const currentMeta = ROUTE_TITLES[location.pathname] || ROUTE_TITLES['/'];

  useEffect(() => subscribeBrightness(setBrightness), []);

  useEffect(() => {
    if (!profileOpen) return;
    const onKey = (e) => e.key === 'Escape' && setProfileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [profileOpen]);

  return (
    <>
      <header className="bg-mm-surface text-mm-text px-3 md:px-5 py-2.5 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-40 border-b border-mm-border pt-safe">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onClick={onMenuToggle}
            className="lg:hidden shrink-0 w-9 h-9 -ml-0.5 flex items-center justify-center rounded-lg bg-mm-bg hover:bg-mm-surface-hover border border-mm-border active:scale-95 btn-press text-mm-text-secondary transition-colors"
            title="Abrir Menú Lateral"
            aria-label="Abrir menú"
          >
            <AppIcon name="list" size={18} />
          </button>

          <div className="min-w-0 flex items-center gap-2.5 flex-1">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-mm-primary-soft border border-mm-primary-border text-mm-primary text-[10px] num-clean font-bold tracking-wider shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-mm-primary" />
              {currentMeta.badge}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-mm-primary font-bold leading-none">
                <span className="truncate">{currentMeta.section}</span>
              </div>
              <p className="text-xs md:text-sm font-extrabold text-mm-text truncate leading-tight mt-0.5">
                {currentMeta.title}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            title="Controla la intensidad de los fondos blancos/claros (clic en % para restablecer a 70%)"
            className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-mm-bg border border-mm-border shrink-0 dark:opacity-50"
          >
            <AppIcon name="sun" size={13} className="text-mm-primary shrink-0" aria-hidden="true" />
            <input
              type="range"
              min={MIN_BRIGHTNESS}
              max={MAX_BRIGHTNESS}
              step={1}
              value={brightness}
              onChange={(e) => setBrightness(applyBrightness(e.target.value))}
              style={{ '--slider-pct': `${brightnessToMixPct(brightness)}%` }}
              aria-label="Control de brillo de los fondos claros"
              className="mm-brightness-slider w-20 lg:w-24 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setBrightness(applyBrightness(DEFAULT_BRIGHTNESS))}
              title="Restablecer brillo a 70%"
              className="text-[11px] num-clean font-bold text-mm-text-secondary hover:text-mm-primary w-8 text-right select-none cursor-pointer"
            >
              {brightness}%
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600/15 border border-emerald-600/30 text-[11px] num-clean font-semibold text-emerald-800 dark:text-emerald-300 shrink-0">
            <AppIcon name="shield-check" size={13} className="text-emerald-700 dark:text-emerald-400" />
            <span>FEFO Activo</span>
          </div>

          <span
            title="Rol oficial asignado en la matriz RBAC"
            className="hidden sm:inline-block text-[11px] bg-mm-bg border border-mm-border text-mm-text-secondary px-2.5 py-1 rounded-lg num-clean font-semibold truncate max-w-[10rem] md:max-w-[13rem] select-none"
          >
            {roleLabel}
          </span>

          <button
            type="button"
            onClick={() => setCopilotOpen(true)}
            title="Abrir Copiloto Operativo Multi-Agente"
            aria-label="Abrir Copiloto Operativo Multi-Agente"
            className="btn-press flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 bg-plum-600 hover:bg-plum-700 text-white text-[11px] font-extrabold border border-plum-500/40 shrink-0"
          >
            <AppIcon name="sparkles" size={13} className="text-plum-100" />
            <span className="hidden sm:inline">Copiloto IA</span>
          </button>

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Ver mi perfil"
            aria-label="Abrir mi perfil de usuario"
            className="group flex items-center gap-2 rounded-lg pl-1.5 pr-1.5 md:pr-2.5 py-1 bg-mm-bg hover:bg-mm-surface-hover active:scale-95 btn-press border border-mm-border transition-colors max-w-[14rem]"
          >
            <span className="w-7 h-7 shrink-0 bg-mm-sidebar-top border border-mm-primary/40 text-white rounded-md flex items-center justify-center text-xs num-clean font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <span className="hidden md:block text-left min-w-0">
              <span className="block text-[11px] font-bold text-mm-text truncate leading-tight">
                {user?.name || 'Usuario'}
              </span>
              <span className="block text-[9px] text-mm-primary font-semibold uppercase tracking-wider truncate leading-tight">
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

      <AiCopilotDrawer
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        user={user}
      />
    </>
  );
}
