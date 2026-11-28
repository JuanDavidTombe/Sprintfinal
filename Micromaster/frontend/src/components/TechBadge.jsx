import React from 'react';

export default function TechBadge({ label, color = 'plum', size = 'md' }) {
  const colorMap = {
    plum: 'bg-mm-primary-soft text-mm-primary border-mm-primary-border',
    lime: 'bg-mm-primary-soft text-mm-primary border-mm-primary-border',
    terracotta: 'bg-amber-50 text-amber-800 border-amber-200',
    slate: 'bg-mm-dark-surface/10 text-mm-dark-surface border-mm-dark-surface/20',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cream: 'bg-mm-bg text-mm-text-secondary border-mm-border',
  };

  const sizeMap = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-0.5',
    lg: 'text-sm px-3.5 py-1',
  };

  return (
    <span className={`inline-flex items-center rounded-md border font-bold tracking-wide whitespace-nowrap ${colorMap[color] || colorMap.plum} ${sizeMap[size] || sizeMap.md}`}>
      {label}
    </span>
  );
}
