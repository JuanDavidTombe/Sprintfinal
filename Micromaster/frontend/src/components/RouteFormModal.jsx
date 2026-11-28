import React, { useEffect, useMemo, useState } from 'react';
import Modal from './Modal';
import DriverAvatar from './DriverAvatar';
import { formatCOP } from '../utils/currencyFormatter';

const DEFAULT_ORIGIN = { label: 'Planta Principal - Medellín', lat: '6.24420000', lng: '-75.58120000' };
const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];

export default function RouteFormModal({ isOpen, onClose, orders = [], drivers = [], onSubmit, creating }) {
  const [driverId, setDriverId] = useState('');
  const [deliveryZone, setDeliveryZone] = useState('Centro');
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [selected, setSelected] = useState([]);
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
  const [showOrigin, setShowOrigin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDriverId('');
      setDeliveryZone('Centro');
      setSelected([]);
      setOrigin(DEFAULT_ORIGIN);
      setShowOrigin(false);
      setError('');
      setDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    }
  }, [isOpen]);

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const chosen = useMemo(() => orders.filter((o) => selected.includes(o.id)), [orders, selected]);
  const chosenDrivers = drivers.find((d) => String(d.id) === String(driverId));

  const destination = useMemo(() => {
    const uniq = [...new Set(chosen.map((o) => o.destination))];
    if (!uniq.length) return '—';
    if (uniq.length <= 2) return uniq.join(' · ');
    return `${uniq[0]} · +${uniq.length - 1} paradas`;
  }, [chosen]);

  const canSubmit = driverId && date && selected.length > 0 && !creating;

  const submit = async () => {
    setError('');
    try {
      await onSubmit({
        driver_id: Number(driverId),
        delivery_zone: deliveryZone,
        scheduled_date: date,
        order_ids: selected,
        origin_label: origin.label || undefined,
        origin_lat: origin.lat ? Number(origin.lat) : undefined,
        origin_lng: origin.lng ? Number(origin.lng) : undefined,
      });
      onClose();
    } catch (e) {
      const data = e?.response?.data;
      if (data?.message) {
        setError(data.message);
      } else if (data?.errors) {
        setError(Object.values(data.errors).flat().join(' · '));
      } else {
        setError('No fue posible crear la ruta');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nueva ruta de entrega"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm border border-mm-border hover:bg-mm-bg"
          >
            Cancelar
          </button>
          <button
            onClick={submit}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm bg-mm-primary text-white font-bold hover:bg-mm-primary-hover disabled:opacity-40 disabled:cursor-not-allowed btn-press"
          >
            {creating ? 'Creando…' : 'Crear y asignar ruta'}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">
              Conductor (rol Transportista)
            </label>
            <select
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            >
              <option value="">Seleccione un conductor…</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.vehicle || 'sin vehículo'}
                </option>
              ))}
            </select>
            {chosenDrivers && (
              <div className="flex items-center gap-3 mt-2 p-2 rounded-lg bg-mm-bg border border-mm-border">
                <DriverAvatar driver={chosenDrivers} size="sm" showSignal={false} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-mm-text truncate">{chosenDrivers.name}</p>
                  <p className="text-[11px] text-mm-text-muted truncate num-clean">{chosenDrivers.phone}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Fecha programada</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            />
            <label className="text-xs uppercase tracking-wider text-mm-text-muted mt-3 mb-1 block">Zona de Entrega</label>
            <select
              value={deliveryZone}
              onChange={(e) => setDeliveryZone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mm-border text-sm bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <p className="text-[11px] text-mm-text-muted mt-2">
              Código autogenerado: <span className="font-mono text-mm-text-secondary">RTE-00N</span>
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs uppercase tracking-wider text-mm-text-muted">
              Pedidos sin ruta ({selected.length} seleccionados)
            </label>
            <button
              type="button"
              onClick={() => setSelected(selected.length === orders.length ? [] : orders.map((o) => o.id))}
              className="text-[11px] font-bold text-mm-primary hover:underline"
            >
              {selected.length === orders.length ? 'Limpiar' : 'Seleccionar todos'}
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto rounded-lg border border-mm-border divide-y divide-mm-border">
            {orders.length === 0 && (
              <p className="p-4 text-xs text-mm-text-muted">No hay pedidos pendientes disponibles.</p>
            )}
            {orders.map((o) => {
              const on = selected.includes(o.id);
              return (
                <label
                  key={o.id}
                  className={`flex items-start gap-3 p-3 cursor-pointer transition-colors ${
                    on ? 'bg-mm-primary-soft' : 'hover:bg-mm-bg'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(o.id)}
                    className="mt-1 accent-mm-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-mm-text truncate">{o.client_name}</span>
                      <span className="text-[11px] num-clean font-semibold text-mm-text-muted shrink-0">#{o.id}</span>
                    </span>
                    <span className="block text-[11px] text-mm-text-muted truncate">{o.destination}</span>
                    <span className="block text-[11px] num-clean font-semibold text-mm-text-secondary">{formatCOP(o.amount, true)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-mm-bg border border-mm-border p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-mm-text-muted mb-1">Vista previa</p>
          <p className="text-sm font-bold text-mm-text">{destination}</p>
          <p className="text-[11px] text-mm-text-muted">
            {selected.length} parada{selected.length === 1 ? '' : 's'} · {chosenDrivers ? chosenDrivers.name : 'sin conductor'} · {date}
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowOrigin((v) => !v)}
            className="text-[11px] font-bold uppercase tracking-wider text-mm-text-muted hover:text-mm-text"
          >
            {showOrigin ? '− Ocultar origen' : '+ Cambiar origen (depósito)'}
          </button>
          {showOrigin && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              <input
                value={origin.label}
                onChange={(e) => setOrigin({ ...origin, label: e.target.value })}
                placeholder="Etiqueta"
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
              <input
                value={origin.lat}
                onChange={(e) => setOrigin({ ...origin, lat: e.target.value })}
                placeholder="Latitud"
                className="px-3 py-2 rounded-lg border border-mm-border text-sm num-clean focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
              <input
                value={origin.lng}
                onChange={(e) => setOrigin({ ...origin, lng: e.target.value })}
                placeholder="Longitud"
                className="px-3 py-2 rounded-lg border border-mm-border text-sm num-clean focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600">
            {error}
          </div>
        )}
      </div>
    </Modal>
  );
}
