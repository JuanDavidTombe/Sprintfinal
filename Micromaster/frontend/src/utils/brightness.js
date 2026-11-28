export const BRIGHTNESS_STORAGE_KEY = 'micromaster_brightness';
export const MIN_BRIGHTNESS = 30;
export const MAX_BRIGHTNESS = 100;
export const DEFAULT_BRIGHTNESS = 70;

const BRIGHTNESS_EVENT = 'mm-brightness-change';

/**
 * Restringe un valor numérico al rango permitido de brillo [30, 100].
 */
export function clampBrightness(val) {
  if (val === null || val === undefined || val === '') {
    return DEFAULT_BRIGHTNESS;
  }
  const num = Math.round(Number(val));
  if (Number.isNaN(num)) {
    return DEFAULT_BRIGHTNESS;
  }
  return Math.min(MAX_BRIGHTNESS, Math.max(MIN_BRIGHTNESS, num));
}

/**
 * Convierte el nivel de brillo [30..100] al porcentaje de mezcla CSS [0..100].
 */
export function brightnessToMixPct(val) {
  const clamped = clampBrightness(val);
  return ((clamped - MIN_BRIGHTNESS) / (MAX_BRIGHTNESS - MIN_BRIGHTNESS)) * 100;
}

/**
 * Lee el nivel de brillo persistido en localStorage o retorna el valor por defecto.
 */
export function getStoredBrightness() {
  try {
    return clampBrightness(localStorage.getItem(BRIGHTNESS_STORAGE_KEY));
  } catch {
    return DEFAULT_BRIGHTNESS;
  }
}

/**
 * Aplica la variable CSS --mm-bright-mix en :root y opcionalmente persiste y notifica cambios.
 */
export function applyBrightness(val, { persist = true, notify = true } = {}) {
  const clamped = clampBrightness(val);
  const mixPct = brightnessToMixPct(clamped);

  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--mm-bright-mix', `${mixPct.toFixed(2)}%`);
  }

  if (persist) {
    try {
      localStorage.setItem(BRIGHTNESS_STORAGE_KEY, String(clamped));
    } catch {
      // Ignora bloqueos de almacenamiento en navegación privada
    }
  }

  if (notify && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BRIGHTNESS_EVENT, { detail: clamped }));
  }

  return clamped;
}

/**
 * Inicializa la variable CSS al arrancar la aplicación con el valor almacenado.
 */
export function initBrightness() {
  return applyBrightness(getStoredBrightness(), { persist: false, notify: false });
}

/**
 * Suscribe un callback a cambios locales y entre pestañas del nivel de brillo.
 */
export function subscribeBrightness(callback) {
  if (typeof window === 'undefined') return () => {};

  const onLocalChange = (e) => {
    callback(clampBrightness(e.detail));
  };

  const onStorageChange = (e) => {
    if (e.key !== BRIGHTNESS_STORAGE_KEY) return;
    const next = applyBrightness(e.newValue, { persist: false, notify: false });
    callback(next);
  };

  window.addEventListener(BRIGHTNESS_EVENT, onLocalChange);
  window.addEventListener('storage', onStorageChange);

  return () => {
    window.removeEventListener(BRIGHTNESS_EVENT, onLocalChange);
    window.removeEventListener('storage', onStorageChange);
  };
}
