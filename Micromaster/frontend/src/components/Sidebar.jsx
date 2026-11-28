import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SIDEBAR_MENU } from '../constants/sidebarMenu';
import { admin, delivery } from '../services/api';
import { hasModuleAccess } from '../constants/roles';
import AppIcon, { MicroMasterLogo } from './AppIcon';
import {
  MIN_BRIGHTNESS,
  MAX_BRIGHTNESS,
  DEFAULT_BRIGHTNESS,
  brightnessToMixPct,
  getStoredBrightness,
  applyBrightness,
  subscribeBrightness,
} from '../utils/brightness';

export default function Sidebar({ user, sidebarOpen, onToggle, onLogout }) {
  const role = user?.role || 'ADMINISTRADOR';
  const menu = SIDEBAR_MENU[role] || [];
  const location = useLocation();

  const sectionFor = (pathname) =>
    menu.find((s) => s.items.some((it) => it.to === pathname));

  const activeSection = sectionFor(location.pathname);
  const [openId, setOpenId] = useState(activeSection?.id || (menu.length > 0 ? menu[0].id : null));
  const [pendingUsersCount, setPendingUsersCount] = useState(0);
  const [openAlertsCount, setOpenAlertsCount] = useState(0);
  const [brightness, setBrightness] = useState(getStoredBrightness);

  const canSeeLogisticsAlerts = hasModuleAccess(role, 'orders_delivery');

  useEffect(() => subscribeBrightness(setBrightness), []);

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
    if (canSeeLogisticsAlerts) {
      delivery.getIncidents()
        .then((res) => {
          setOpenAlertsCount(res.data?.summary?.open ?? 0);
        })
        .catch(() => {});
    }
  }, [role, canSeeLogisticsAlerts, location.pathname]);

  if (menu.length === 0) return null;

  const toggle = (id) => setOpenId((cur) => (cur === id ? null : id));

  const isActive = (item) => item.to === location.pathname;

  return (
    <aside
      className={`fixed left-0 top-0 h-dvh w-[268px] max-w-[85vw] md:w-64 md:max-w-none sidebar-petroleum text-mm-text z-50 flex flex-col border-r border-mm-border transition-transform duration-200 will-change-transform pt-safe pb-safe ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0 lg:shadow-none'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-mm-border shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <MicroMasterLogo size={36} />
          <div className="min-w-0">
            <span className="text-sm font-black tracking-tight text-mm-text block leading-none truncate">
              MICROMASTER
            </span>
            <span className="text-[10px] num-clean uppercase tracking-[0.14em] text-mm-text-muted block mt-0.5 truncate">
              Popayán · Planta B2B
            </span>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="lg:hidden shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-mm-surface-hover text-mm-text-secondary active:bg-mm-border/50 btn-press transition-colors"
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
            <div key={section.id} className="border-b border-mm-border pb-1.5 last:border-b-0">
              <button
                type="button"
                onClick={() => toggle(section.id)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left hover:bg-mm-surface-hover transition-colors"
              >
                <span className="num-clean font-semibold text-[10px] text-mm-text-muted shrink-0">{section.num}</span>
                <span className="flex-1 min-w-0 text-[10px] font-bold uppercase tracking-[0.14em] text-mm-text-secondary flex items-center gap-1.5">
                  <span className="truncate">{section.label}</span>
                  {sectionHasPending && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] num-clean font-bold bg-mm-primary text-white shrink-0">
                      {pendingUsersCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-mm-text-muted transition-transform duration-150 shrink-0 ${
                    open ? 'rotate-90 text-mm-primary' : ''
                  }`}
                >
                  <AppIcon name="chevron-right" size={13} strokeWidth={2.2} />
                </span>
              </button>

              {open && (
                <div className="mt-1 space-y-0.5 animate-fade-in">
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
                        className={`group relative flex items-start gap-2.5 pl-3 pr-2.5 py-2 rounded-lg btn-press transition-colors ${
                          active
                            ? 'bg-mm-primary border border-mm-primary-light text-white shadow-sm'
                            : 'text-mm-text-secondary hover:bg-mm-surface-hover hover:text-mm-text border border-transparent'
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-mm-primary-light" />
                        )}
                        <span className={`mt-0.5 shrink-0 ${active ? 'text-white' : 'text-mm-text-muted group-hover:text-mm-primary'}`}>
                          <AppIcon name={item.icon} size={15} strokeWidth={active ? 2.15 : 1.75} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-1.5">
                            <span className={`block text-[11px] font-bold tracking-[0.02em] leading-tight truncate ${active ? 'text-white' : 'text-mm-text'}`}>
                              {item.label}
                            </span>
                            {itemIsPendingTarget && (
                              <span className={`px-1.5 py-0.5 rounded-full text-[9px] num-clean font-bold shrink-0 ${active ? 'bg-white text-mm-primary' : 'bg-mm-primary text-white'}`}>
                                {pendingUsersCount}
                              </span>
                            )}
                          </span>
                          <span
                            className={`block text-[10px] leading-tight mt-0.5 truncate ${
                              active ? 'text-white/85 font-medium' : 'text-mm-text-muted group-hover:text-mm-text-secondary'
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

      <div className="p-2.5 border-t border-mm-border shrink-0 space-y-2">
        {canSeeLogisticsAlerts ? (
          <Link
            to="/delivery/incidencias"
            onClick={() => {
              if (window.innerWidth < 1024) onToggle();
            }}
            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/20 dark:bg-rose-950/50 dark:hover:bg-rose-950/80 border border-rose-500/30 dark:border-rose-800/60 text-rose-900 dark:text-rose-200 transition-colors btn-press"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <AppIcon name="exclamation-octagon-fill" size={14} className="text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="text-[11px] font-bold tracking-wide truncate">
                S.O.S. & Alertas Ruta
              </span>
            </span>
            {openAlertsCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] num-clean font-bold shrink-0">
                {openAlertsCount}
              </span>
            ) : (
              <AppIcon name="chevron-right" size={12} className="text-rose-500 dark:text-rose-300 shrink-0" />
            )}
          </Link>
        ) : (
          <Link
            to="/stock/trazabilidad"
            onClick={() => {
              if (window.innerWidth < 1024) onToggle();
            }}
            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/20 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 border border-amber-500/35 dark:border-amber-800/60 text-amber-950 dark:text-amber-200 transition-colors btn-press"
          >
            <span className="flex items-center gap-2 min-w-0">
              <AppIcon name="exclamation-triangle-fill" size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="text-[11px] font-bold tracking-wide truncate">
                Alertas & Recall INVIMA
              </span>
            </span>
            <AppIcon name="chevron-right" size={12} className="text-amber-600/80 dark:text-amber-300 shrink-0" />
          </Link>
        )}

        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-mm-bg border border-mm-border">
          <div className="w-8 h-8 rounded-md bg-mm-primary border border-mm-primary-light/40 flex items-center justify-center text-xs num-clean font-bold text-white shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-mm-text truncate leading-tight">
              {user?.name || 'Usuario'}
            </p>
            <p className="text-[9px] font-semibold text-mm-text-muted uppercase tracking-wider truncate leading-tight mt-0.5">
              {user?.role_label}
            </p>
          </div>
          <button
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-md hover:bg-rose-500/15 hover:text-rose-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-300 text-mm-text-muted btn-press transition-colors"
          >
            <AppIcon name="power" size={14} />
          </button>
        </div>

        <div className="md:hidden flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-mm-bg border border-mm-border dark:opacity-50">
          <AppIcon name="sun" size={13} className="text-mm-primary shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-mm-text-secondary shrink-0">
            Brillo
          </span>
          <input
            type="range"
            min={MIN_BRIGHTNESS}
            max={MAX_BRIGHTNESS}
            step={1}
            value={brightness}
            onChange={(e) => setBrightness(applyBrightness(e.target.value))}
            style={{ '--slider-pct': `${brightnessToMixPct(brightness)}%` }}
            aria-label="Control de brillo móvil"
            className="mm-brightness-slider flex-1 min-w-0 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setBrightness(applyBrightness(DEFAULT_BRIGHTNESS))}
            title="Restablecer brillo a 70%"
            className="text-[10px] num-clean font-bold text-mm-text-secondary hover:text-mm-primary w-7 text-right shrink-0 cursor-pointer"
          >
            {brightness}%
          </button>
        </div>

        <div className="flex items-center justify-between px-1 text-[9px] num-clean font-medium text-mm-text-muted uppercase tracking-widest">
          <span>INVIMA BPM · FEFO</span>
          <span>v2.5.0</span>
        </div>
      </div>
    </aside>
  );
}
