import React from 'react';
import AppIcon from './AppIcon';

export default function FreshCard({ title, value, subtitle, actionLabel, icon, color = 'plum', className = '', onClick }) {
  const colorMap = {
    plum: {
      surface: 'bg-mm-surface border-mm-border hover:border-mm-border-hover',
      accentBar: 'bg-mm-primary',
      valueText: 'text-mm-text',
      badgeBg: 'bg-mm-primary-soft border-mm-primary-border text-mm-primary',
    },
    lime: {
      surface: 'bg-mm-surface border-mm-border hover:border-mm-border-hover',
      accentBar: 'bg-mm-primary',
      valueText: 'text-mm-text',
      badgeBg: 'bg-mm-primary-soft border-mm-primary-border text-mm-primary',
    },
    terracotta: {
      surface: 'bg-mm-surface border-rose-200 hover:border-rose-300',
      accentBar: 'bg-[#DC2626]',
      valueText: 'text-rose-700',
      badgeBg: 'bg-rose-50 border-rose-200 text-rose-700',
    },
    slate: {
      surface: 'bg-mm-dark-surface border-mm-sidebar-mid hover:border-mm-sidebar-bot',
      accentBar: 'bg-mm-primary-light',
      valueText: 'text-white',
      badgeBg: 'bg-white/10 border-white/15 text-white',
    },
    cream: {
      surface: 'bg-mm-surface border-mm-border hover:border-mm-border-hover',
      accentBar: 'bg-slate-400',
      valueText: 'text-mm-text',
      badgeBg: 'bg-mm-bg border-mm-border text-mm-text-secondary',
    },
  };

  const c = colorMap[color] || colorMap.plum;
  const isClickable = Boolean(onClick);
  const isDark = color === 'slate';

  return (
    <div
      onClick={onClick}
      onKeyDown={isClickable ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick(e) : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={`${c.surface} border rounded-xl p-3.5 card-hover flex flex-col justify-between select-none relative overflow-hidden transition-colors ${
        isClickable ? 'cursor-pointer active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-mm-primary/30' : ''
      } ${className}`}
    >
      <span className={`absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full ${c.accentBar}`} />

      <div className="pl-2 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1.5 min-w-0">
          <p
            className={`text-[10px] md:text-[11px] uppercase tracking-[0.11em] font-bold truncate min-w-0 ${
              isDark ? 'text-white/70' : 'text-mm-text-muted'
            }`}
            title={title}
          >
            {title}
          </p>
          {icon && (
            <span className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${c.badgeBg}`}>
              <AppIcon name={icon} size={13} strokeWidth={2} />
            </span>
          )}
        </div>

        <p
          className={`text-lg sm:text-xl font-bold break-words leading-tight tracking-tight num-clean ${c.valueText}`}
          title={String(value)}
        >
          {value}
        </p>

        <div className="flex items-center justify-between gap-2 mt-1.5 min-w-0">
          {subtitle && (
            <p
              className={`text-[11px] font-medium truncate min-w-0 ${
                isDark ? 'text-white/65' : 'text-mm-text-muted'
              }`}
              title={subtitle}
            >
              {subtitle}
            </p>
          )}
          {actionLabel && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-mm-primary text-white shrink-0">
              {actionLabel}
              <AppIcon name="arrow-right" size={10} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
