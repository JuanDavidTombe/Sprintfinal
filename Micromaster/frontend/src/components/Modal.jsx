import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import AppIcon from './AppIcon';

export default function Modal({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/55 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-mm-surface rounded-2xl shadow-xl ${maxWidth} w-full my-6 max-h-[88vh] flex flex-col overflow-hidden border border-mm-border animate-slide-up`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 border-b border-mm-border shrink-0 bg-mm-surface gap-3">
          <h3 className="text-base sm:text-lg font-extrabold text-mm-text tracking-tight truncate min-w-0">{title}</h3>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 shrink-0 rounded-lg bg-mm-bg hover:bg-mm-surface-hover border border-mm-border active:scale-90 flex items-center justify-center text-mm-text-muted hover:text-mm-text btn-press transition-colors"
            title="Cerrar modal (Esc)"
            aria-label="Cerrar modal"
          >
            <AppIcon name="x-lg" size={15} strokeWidth={2} />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 overscroll-contain min-w-0">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-t border-mm-border flex flex-wrap items-center justify-end gap-2 sm:gap-2.5 shrink-0 bg-mm-bg">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
