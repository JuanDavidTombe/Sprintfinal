import React from 'react';
import {
  Search,
  ShoppingBag,
  CheckCircle2,
  X,
  Phone,
  Building2,
  MapPin,
  CreditCard,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { formatCOP } from '../utils/format';

export default function HeaderBar({
  company,
  lookupInput,
  onLookupInputChange,
  onLookupSubmit,
  lookupLoading,
  lookupMessage,
  foundClient,
  onClearClient,
  cartCount,
  cartTotal,
  onOpenOrder,
}) {
  return (
    <header className="no-print">
      <div className="header-petroleum text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2.25L20.25 7V17L12 21.75L3.75 17V7L12 2.25Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 21.75V12M12 12L20.25 7M12 12L3.75 7"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.82"
                />
                <circle cx="12" cy="12" r="2.3" fill="#92277B" stroke="#FFFFFF" strokeWidth="1" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">
                  MicroMaster · Embutidos B2B (Popayán)
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-plum-600 text-white border border-white/15 shrink-0">
                  Canal Mayorista
                </span>
              </div>
              <p className="text-xs text-white/75 truncate mt-0.5">
                {company?.address || 'Parque Industrial Norte, Bodega 4, Popayán, Cauca'} · Cadena de frío 0°C a 4°C
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenOrder}
            className="btn-press flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-plum-200 shrink-0" />
            <div className="text-left leading-tight">
              <span className="block text-[10px] uppercase tracking-wider text-white/75 font-semibold">
                Pedido Actual
              </span>
              <span className="block text-xs sm:text-sm font-extrabold num-clean">
                {formatCOP(cartTotal)}
              </span>
            </div>
            <span className="ml-1 px-2 py-0.5 rounded-full bg-plum-600 text-white text-xs font-extrabold num-clean">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      <div className="bg-surface border-b border-borderWarm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onLookupSubmit();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 max-w-2xl"
            >
              <label htmlFor="b2b-client-search" className="text-[11px] font-bold uppercase tracking-wider text-ink-700 shrink-0">
                Identificación de Cliente:
              </label>
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="b2b-client-search"
                  type="text"
                  value={lookupInput}
                  onChange={(e) => onLookupInputChange(e.target.value)}
                  placeholder="Ingresa NIT (ej. 900.881.201-4) o WhatsApp (ej. 3146129087)"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-borderWarm bg-white/80 text-xs sm:text-sm text-ink-900 placeholder:text-ink-500 focus:outline-none focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading || lookupInput.trim().length < 3}
                className="btn-press px-4 py-2 rounded-lg bg-plum-600 hover:bg-plum-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                {lookupLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Buscando...</span>
                  </>
                ) : (
                  <span>Buscar Cliente</span>
                )}
              </button>
            </form>

            {foundClient ? (
              <div className="flex flex-wrap items-center gap-2.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                      {foundClient.business_name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                      <MapPin className="w-3 h-3" />
                      Zona {foundClient.delivery_zone}
                    </span>
                    {foundClient.phone_whatsapp && (
                      <span className="inline-flex items-center gap-1 text-emerald-800 num-clean">
                        <Phone className="w-3 h-3" />
                        {foundClient.phone_whatsapp}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap mt-0.5 text-[11px] text-emerald-800 num-clean font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <CreditCard className="w-3 h-3" />
                      {foundClient.credit_limit > 0
                        ? `Cupo disponible: ${formatCOP(foundClient.available_credit)} (${foundClient.credit_days || 30} días)`
                        : 'Sin cupo de crédito B2B · Pago al contado / transferencia'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClearClient}
                  title="Cambiar o registrar otro cliente"
                  className="ml-auto px-2 py-1 rounded-md border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <X className="w-3 h-3" />
                  <span>Cambiar</span>
                </button>
              </div>
            ) : lookupMessage ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{lookupMessage}</span>
              </div>
            ) : (
              <p className="text-[11px] text-ink-500">
                ¿Eres cliente nuevo? Agrega tus embutidos y registra tus datos en el resumen del pedido.
              </p>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
