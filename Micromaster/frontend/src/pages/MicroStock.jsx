import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { stock, suppliers as suppliersApi } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import DynamicTable from '../components/DynamicTable';
import InventoryMasterDetailGrid from '../components/InventoryMasterDetailGrid';
import { formatHumanDate } from '../utils/dateFormatter';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';
import { hasReadAccess, hasModuleAccess, can } from '../constants/roles';
import { ModuleError } from '../components/ErrorBoundary';

const VARIABLE_WEIGHT_HINTS = ['pollo', 'carne', 'cerdo', 'pescado', 'filete', 'granel', 'carne de res', 'lomo', 'pechuga', 'costilla'];

function isVariableWeightIngredient(ing) {
  if (!ing) return false;
  if (ing.is_variable_weight === true || ing.is_variable_weight === 1) return true;
  const n = String(ing.name || '').toLowerCase();
  if (/\bres\b/.test(n)) return true;
  return VARIABLE_WEIGHT_HINTS.some((k) => n.includes(k));
}

function isoDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function movementTypeLabel(type) {
  if (type === 'entrada') return 'Entrada';
  if (type === 'merma') return 'Merma';
  if (type === 'salida') return 'Salida';
  return type || '-';
}

function exportMovementsExcel(rows) {
  const headers = ['Fecha', 'Tipo', 'Lote', 'Insumo', 'Cantidad', 'Unidad', 'Zona', 'Proveedor', 'Referencia', 'Notas'];
  const lines = [
    headers,
    ...rows.map((row) => [
      String(row.occurred_at || '').slice(0, 19).replace('T', ' '),
      movementTypeLabel(row.type),
      row.batch_code || '',
      row.ingredient || '',
      row.quantity ?? '',
      row.unit || '',
      row.storage_zone || '',
      row.supplier_name || '',
      row.reference || '',
      row.notes || '',
    ]),
  ];
  const csv = `\uFEFF${lines.map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')).join('\n')}`;
  const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reportes_bodega_${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

const ZONES = ['A-01', 'A-02', 'B-01', 'C-01', 'Refrigerado', 'Congelado'];

function defaultExpirationFor(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('pollo') || n.includes('carne') || n.includes('pescado') || n.includes('cerdo')) {
    return isoDateOffset(7);
  }
  if (n.includes('leche') || n.includes('queso') || n.includes('lact')) {
    return isoDateOffset(15);
  }
  if (n.includes('verdura') || n.includes('tomate') || n.includes('cebolla') || n.includes('piment')) {
    return isoDateOffset(12);
  }
  return isoDateOffset(90);
}

const QUALITY_CHECKS = [
  { key: 'packaging', label: 'Empaque íntegro, limpio y sin roturas ni derrames' },
  { key: 'labeling', label: 'Etiquetado con código de lote y fecha de vencimiento legible' },
  { key: 'sanitary_registry', label: 'Registro sanitario INVIMA vigente y documentación/factura legal' },
];

function QrPreview({ value, size = 136 }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    const text = String(value || 'SIN-CODIGO');
    QRCode.toDataURL(text, { width: size, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-mm-bg rounded-xl border border-mm-border flex items-center justify-center text-[10px] text-mm-text-muted font-semibold"
      >
        QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`Código QR ${value || ''}`}
      width={size}
      height={size}
      className="bg-mm-surface rounded-xl border border-slate-200 p-1"
    />
  );
}

export default function MicroStock({ user }) {
  // Control de vistas: identifica que subvista de inventario mostrar segun la ruta activa en el navegador
  const location = useLocation();
  const view = location.pathname === '/stock/lotes'
    ? 'lotes'
    : location.pathname === '/stock/entradas'
      ? 'entradas'
      : location.pathname === '/stock/alertas'
        ? 'reportes'
        : 'resumen';

  const role = user?.role || 'ADMINISTRADOR';
  const canView = hasReadAccess(role, 'inventory_stock');
  const canWrite = hasModuleAccess(role, 'inventory_stock') && can(role, 'create');

  const [batches, setBatches] = useState([]);
  const [summary, setSummary] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterQuarantine, setFilterQuarantine] = useState(false);
  const [search, setSearch] = useState('');

  const [blockTarget, setBlockTarget] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [labelTarget, setLabelTarget] = useState(null);
  const [labelQrSvg, setLabelQrSvg] = useState('');

  const [suppliersList, setSuppliersList] = useState([]);
  const [tareStandards, setTareStandards] = useState([]);

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [poLoading, setPoLoading] = useState(false);
  const [poSearch, setPoSearch] = useState('');
  const [poFilterStatus, setPoFilterStatus] = useState('all');
  const [selectedPo, setSelectedPo] = useState(null);
  const [receptionZone, setReceptionZone] = useState('A-01');
  const [receptionChecklist, setReceptionChecklist] = useState({
    packaging: true,
    labeling: true,
    sanitary_registry: true,
  });
  const [receptionItems, setReceptionItems] = useState([]);
  const [receptionSubmitting, setReceptionSubmitting] = useState(false);
  const [receptionResult, setReceptionResult] = useState(null);

  const [newPoOpen, setNewPoOpen] = useState(false);
  const [newPoSupplierId, setNewPoSupplierId] = useState('');
  const [newPoExpectedDate, setNewPoExpectedDate] = useState(() => isoDateOffset(0));
  const [newPoInvoiceNumber, setNewPoInvoiceNumber] = useState('');
  const [newPoNotes, setNewPoNotes] = useState('');
  const [newPoInvoiceFile, setNewPoInvoiceFile] = useState(null);
  const [newPoItems, setNewPoItems] = useState([{ ingredient_id: '', expected_quantity: '' }]);
  const [newPoSubmitting, setNewPoSubmitting] = useState(false);

  const [quickSupOpen, setQuickSupOpen] = useState(false);
  const [quickSupName, setQuickSupName] = useState('');
  const [quickSupTaxId, setQuickSupTaxId] = useState('');
  const [quickSupPhone, setQuickSupPhone] = useState('');
  const [quickSupRegistry, setQuickSupRegistry] = useState('');
  const [quickSupSubmitting, setQuickSupSubmitting] = useState(false);

  const [invoiceModalPo, setInvoiceModalPo] = useState(null);
  const [invoiceUploadFile, setInvoiceUploadFile] = useState(null);
  const [invoiceUploadNumber, setInvoiceUploadNumber] = useState('');
  const [invoiceUploading, setInvoiceUploading] = useState(false);
  const [invoiceOpeningId, setInvoiceOpeningId] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [movements, setMovements] = useState([]);
  const [reportFrom, setReportFrom] = useState(() => isoDateOffset(-120));
  const [reportTo, setReportTo] = useState(() => isoDateOffset(0));
  const [reportType, setReportType] = useState('all');

  const defaultTareKg = useMemo(() => Number(tareStandards[0]?.weight_kg ?? 1.8), [tareStandards]);

  // Llenado de CRUDs (index - Listar): consulta por Axios las rutas de resumen de inventario, lotes FEFO, movimientos y ordenes de compra, guardando el JSON en cada estado
  const fetchInventorySummary = () => {
    setInventoryLoading(true);
    stock.getInventorySummary()
      .then((res) => {
        setInventoryItems(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []);
        if (res.data?.summary) setSummary(res.data.summary);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setInventoryLoading(false));
  };

  const fetchBatches = () => {
    stock.getBatches({
      status: filterStatus === 'all' ? undefined : filterStatus,
      quarantined: filterQuarantine ? 'true' : undefined,
      search: search || undefined,
    })
      .then((res) => {
        setBatches(Array.isArray(res.data?.batches) ? res.data.batches : []);
        setSummary(res.data?.summary || null);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const refreshSummary = () => {
    stock.getBatches()
      .then((res) => {
        setSummary(res.data?.summary || null);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const fetchMovements = () => {
    stock.getMovements({
      from: reportFrom || undefined,
      to: reportTo || undefined,
      type: reportType === 'all' ? 'all' : reportType,
    })
      .then((res) => {
        setMovements(Array.isArray(res.data?.movements) ? res.data.movements : []);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  };

  const fetchPurchaseOrders = () => {
    setPoLoading(true);
    stock.getPurchaseOrders()
      .then((res) => {
        const list = Array.isArray(res.data?.purchase_orders) ? res.data.purchase_orders : [];
        setPurchaseOrders(list);
        setSelectedPo((cur) => (cur ? list.find((p) => p.id === cur.id) || cur : null));
      })
      .catch((err) => {
        console.error('Error al cargar órdenes de compra:', err);
      })
      .finally(() => setPoLoading(false));
  };

  const fetchSuppliers = () => {
    suppliersApi.index({ only_active: 1 })
      .then((res) => {
        setSuppliersList(Array.isArray(res.data?.suppliers) ? res.data.suppliers : []);
      })
      .catch(() => {});
  };

  const fetchTareStandards = () => {
    stock.getTareStandards()
      .then((res) => {
        setTareStandards(Array.isArray(res.data?.tare_standards) ? res.data.tare_standards : []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!canView) return;
    fetchInventorySummary();
    stock.getIngredientStock()
      .then((res) => setIngredients(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []))
      .catch(() => setLoadError(true));
    refreshSummary();
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchTareStandards();
  }, [canView]);

  useEffect(() => {
    if (!canView) return;
    fetchBatches();
  }, [canView, filterStatus, filterQuarantine, search]);

  useEffect(() => {
    if (!canView || view !== 'reportes') return;
    fetchMovements();
  }, [canView, view, reportFrom, reportTo, reportType]);

  useEffect(() => {
    if (!canView || view !== 'entradas') return;
    fetchPurchaseOrders();
    fetchSuppliers();
    fetchTareStandards();
  }, [canView, view]);

  useEffect(() => {
    if (!labelTarget) {
      setLabelQrSvg('');
      return;
    }
    const text = String(labelTarget.qr_code_hash || labelTarget.batch_code || '');
    QRCode.toString(text, { type: 'svg', width: 120, margin: 1, errorCorrectionLevel: 'M' })
      .then((svg) => setLabelQrSvg(svg))
      .catch(() => setLabelQrSvg(''));
  }, [labelTarget]);

  const handleSelectPo = (po) => {
    setSelectedPo(po);
    const hasRefrigerated = (po.items || []).some((it) => {
      const n = (it.ingredient_name || '').toLowerCase();
      return n.includes('pollo') || n.includes('carne') || n.includes('pescado');
    });
    setReceptionZone(hasRefrigerated ? 'Refrigerado' : 'A-01');
    setReceptionChecklist({
      packaging: true,
      labeling: true,
      sanitary_registry: true,
    });
    const tareInit = defaultTareKg;
    const defaultStdId = tareStandards[0]?.id ? String(tareStandards[0].id) : 'manual';
    setReceptionItems(
      (po.items || []).map((it) => {
        const isVarWeight = it.is_variable_weight || isVariableWeightIngredient({ name: it.ingredient_name });
        return {
          id: it.id,
          ingredient_id: it.ingredient_id,
          ingredient_name: it.ingredient_name,
          unit: it.unit,
          cost_per_unit: it.cost_per_unit,
          expected_quantity: it.expected_quantity,
          received_quantity: String(it.expected_quantity),
          is_variable_weight: isVarWeight,
          tare_standard_id: isVarWeight ? defaultStdId : 'manual',
          gross_weight: isVarWeight ? String((it.expected_quantity + tareInit).toFixed(2)) : '',
          tare_weight: isVarWeight ? String(tareInit.toFixed(2)) : '',
          expiration_date: defaultExpirationFor(it.ingredient_name),
          batch_code: '',
          supplier_batch_code: '',
        };
      })
    );
    setReceptionResult(null);
    setFeedback(null);
  };

  const updateReceptionItem = (idx, field, val) => {
    setReceptionItems((prev) => {
      const next = [...prev];
      const item = { ...next[idx], [field]: val };

      if (field === 'tare_standard_id') {
        if (val !== 'manual') {
          const found = tareStandards.find((t) => String(t.id) === String(val));
          if (found) {
            item.tare_weight = String(Number(found.weight_kg).toFixed(2));
            const g = parseFloat(item.gross_weight) || 0;
            const net = Math.max(0, g - Number(found.weight_kg));
            if (item.gross_weight) {
              item.received_quantity = net > 0 ? String(net.toFixed(2)) : '0';
            }
          }
        }
      } else if (field === 'gross_weight' || field === 'tare_weight') {
        if (field === 'tare_weight') {
          item.tare_standard_id = 'manual';
        }
        const g = parseFloat(field === 'gross_weight' ? val : item.gross_weight) || 0;
        const t = parseFloat(field === 'tare_weight' ? val : item.tare_weight) || 0;
        const net = Math.max(0, g - t);
        item.received_quantity = net > 0 ? String(net.toFixed(2)) : '0';
      }

      next[idx] = item;
      return next;
    });
  };

  const setItemExact = (idx) => {
    setReceptionItems((prev) => {
      const next = [...prev];
      const it = next[idx];
      const currentTare = parseFloat(it.tare_weight);
      const tareVal = !Number.isNaN(currentTare) && currentTare > 0 ? currentTare : defaultTareKg;
      next[idx] = {
        ...it,
        received_quantity: String(it.expected_quantity),
        gross_weight: it.is_variable_weight ? String((it.expected_quantity + tareVal).toFixed(2)) : '',
        tare_weight: it.is_variable_weight ? String(tareVal.toFixed(2)) : '',
      };
      return next;
    });
  };

  const setAllItemsExact = () => {
    setReceptionItems((prev) =>
      prev.map((it) => {
        const currentTare = parseFloat(it.tare_weight);
        const tareVal = !Number.isNaN(currentTare) && currentTare > 0 ? currentTare : defaultTareKg;
        return {
          ...it,
          received_quantity: String(it.expected_quantity),
          gross_weight: it.is_variable_weight ? String((it.expected_quantity + tareVal).toFixed(2)) : '',
          tare_weight: it.is_variable_weight ? String(tareVal.toFixed(2)) : '',
        };
      })
    );
  };

  const receptionCalculations = useMemo(() => {
    let totalExpectedValue = 0;
    let totalReceivedValue = 0;
    let totalLossValue = 0;
    let totalShortageCount = 0;
    let totalSurplusCount = 0;

    const itemsSummary = receptionItems.map((it) => {
      const expected = parseFloat(it.expected_quantity) || 0;
      const received = parseFloat(it.received_quantity) || 0;
      const cost = parseFloat(it.cost_per_unit) || 0;
      const diff = Math.round((received - expected) * 10000) / 10000;
      const expectedVal = Math.round(expected * cost);
      const receivedVal = Math.round(received * cost);
      const diffVal = Math.round(diff * cost);

      totalExpectedValue += expectedVal;
      totalReceivedValue += receivedVal;

      if (diff < 0) {
        totalLossValue += Math.abs(diffVal);
        totalShortageCount++;
      } else if (diff > 0) {
        totalSurplusCount++;
      }

      return {
        ...it,
        expected,
        received,
        diff,
        expectedVal,
        receivedVal,
        diffVal,
      };
    });

    return {
      itemsSummary,
      totalExpectedValue,
      totalReceivedValue,
      totalLossValue,
      totalShortageCount,
      totalSurplusCount,
      isPerfectMatch: totalShortageCount === 0 && totalSurplusCount === 0,
    };
  }, [receptionItems]);

  const handleCreateQuickSupplier = async () => {
    if (!quickSupName.trim()) {
      setFeedback({ type: 'error', message: 'Ingresa el nombre del proveedor.' });
      return;
    }
    setQuickSupSubmitting(true);
    try {
      const res = await suppliersApi.store({
        name: quickSupName.trim(),
        tax_id: quickSupTaxId.trim() || null,
        phone: quickSupPhone.trim() || null,
        sanitary_registry: quickSupRegistry.trim() || null,
      });
      const created = res.data?.supplier;
      if (created) {
        setSuppliersList((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        setNewPoSupplierId(String(created.id));
      }
      setQuickSupOpen(false);
      setQuickSupName('');
      setQuickSupTaxId('');
      setQuickSupPhone('');
      setQuickSupRegistry('');
      setFeedback({ type: 'success', message: res.data?.message || 'Proveedor registrado y seleccionado.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'No se pudo crear el proveedor.' });
    } finally {
      setQuickSupSubmitting(false);
    }
  };

  const handleCreatePurchaseOrder = async (e) => {
    e?.preventDefault?.();
    if (!newPoSupplierId) {
      setFeedback({ type: 'error', message: 'Selecciona o crea un proveedor para la Orden de Compra.' });
      return;
    }
    const validItems = newPoItems
      .filter((it) => it.ingredient_id && parseFloat(it.expected_quantity) > 0)
      .map((it) => ({
        ingredient_id: Number(it.ingredient_id),
        expected_quantity: parseFloat(it.expected_quantity),
      }));

    if (validItems.length === 0) {
      setFeedback({ type: 'error', message: 'Agrega al menos un insumo con cantidad mayor a cero.' });
      return;
    }

    setNewPoSubmitting(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('supplier_id', newPoSupplierId);
      fd.append('expected_date', newPoExpectedDate || isoDateOffset(0));
      if (newPoInvoiceNumber.trim()) fd.append('invoice_number', newPoInvoiceNumber.trim());
      if (newPoNotes.trim()) fd.append('notes', newPoNotes.trim());
      if (newPoInvoiceFile) fd.append('invoice_file', newPoInvoiceFile);
      fd.append('items', JSON.stringify(validItems));

      const res = await stock.createPurchaseOrder(fd);
      setNewPoOpen(false);
      setNewPoSupplierId('');
      setNewPoInvoiceNumber('');
      setNewPoNotes('');
      setNewPoInvoiceFile(null);
      setNewPoItems([{ ingredient_id: '', expected_quantity: '' }]);
      setFeedback({ type: 'success', message: res.data?.message || 'Orden de Compra creada.' });
      fetchPurchaseOrders();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Error al crear la Orden de Compra.' });
    } finally {
      setNewPoSubmitting(false);
    }
  };

  const handleViewInvoice = async (po) => {
    if (!po?.has_invoice) return;
    setInvoiceOpeningId(po.id);
    try {
      const res = await stock.getPurchaseOrderInvoice(po.id);
      const blob = res.data;
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setFeedback({ type: 'error', message: 'No se pudo cargar la factura adjunta.' });
    } finally {
      setInvoiceOpeningId(null);
    }
  };

  const handleUploadInvoiceSubmit = async (e) => {
    e?.preventDefault?.();
    if (!invoiceModalPo || !invoiceUploadFile) return;
    setInvoiceUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('invoice_file', invoiceUploadFile);
      if (invoiceUploadNumber.trim()) {
        fd.append('invoice_number', invoiceUploadNumber.trim());
      }
      const res = await stock.uploadPurchaseOrderInvoice(invoiceModalPo.id, fd);
      setInvoiceModalPo(null);
      setInvoiceUploadFile(null);
      setInvoiceUploadNumber('');
      setFeedback({ type: 'success', message: res.data?.message || 'Factura cargada correctamente.' });
      fetchPurchaseOrders();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Error al subir el archivo de factura.' });
    } finally {
      setInvoiceUploading(false);
    }
  };

  const handleSubmitReception = async () => {
    if (!selectedPo) return;

    const allChecked = QUALITY_CHECKS.every((c) => receptionChecklist[c.key]);
    if (!allChecked) {
      setFeedback({ type: 'error', message: 'Todos los controles del checklist sanitario BPM deben ser verificados.' });
      return;
    }

    if (!receptionZone) {
      setFeedback({ type: 'error', message: 'Selecciona la zona de bodega de destino.' });
      return;
    }

    for (const it of receptionItems) {
      const r = parseFloat(it.received_quantity);
      if (isNaN(r) || r < 0) {
        setFeedback({ type: 'error', message: `Cantidad física inválida para el insumo ${it.ingredient_name}.` });
        return;
      }
      if (!it.expiration_date) {
        setFeedback({ type: 'error', message: `Fecha de vencimiento requerida para ${it.ingredient_name}.` });
        return;
      }
    }

    setReceptionSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        purchase_order_code: selectedPo.code,
        storage_zone: receptionZone,
        quality_checklist: receptionChecklist,
        items: receptionItems.map((it) => ({
          ingredient_id: it.ingredient_id,
          expected_quantity: it.expected_quantity,
          received_quantity: parseFloat(it.received_quantity) || 0,
          expiration_date: it.expiration_date,
          gross_weight: it.gross_weight ? parseFloat(it.gross_weight) : null,
          tare_weight: it.tare_weight ? parseFloat(it.tare_weight) : null,
          batch_code: it.batch_code?.trim() || null,
          supplier_batch_code: it.supplier_batch_code?.trim() || null,
        })),
      };

      const res = await stock.receptionMatch(payload);
      setReceptionResult(res.data);
      setFeedback({
        type: 'success',
        message: `¡Recepción completada! Se registraron ${res.data.batches_created_count} lotes en bodega para la orden ${selectedPo.code}.`,
      });
      fetchBatches();
      fetchInventorySummary();
      fetchPurchaseOrders();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Error al procesar la recepción por excepción.';
      setFeedback({ type: 'error', message: errMsg });
    } finally {
      setReceptionSubmitting(false);
    }
  };

  const confirmBlock = async () => {
    if (!blockTarget) return;
    const blocking = !blockTarget.is_quarantined;
    if (blocking && !blockReason.trim()) {
      setFeedback({ type: 'error', message: 'Indica el motivo de la cuarentena.' });
      return;
    }
    try {
      await stock.blockBatch(blockTarget.id, { is_quarantined: blocking, quarantine_reason: blockReason });
      setBlockTarget(null);
      setBlockReason('');
      setFeedback(null);
      fetchBatches();
      fetchInventorySummary();
    } catch (e) {
      setFeedback({ type: 'error', message: e.response?.data?.message || 'No se pudo actualizar el lote.' });
    }
  };

  const runPrint = async () => {
    if (!labelTarget) return;
    const codeVal = String(labelTarget.qr_code_hash || labelTarget.batch_code || '');
    const svgHtml = labelQrSvg || await QRCode.toString(codeVal, { type: 'svg', width: 120, margin: 1, errorCorrectionLevel: 'M' }).catch(() => '');
    const w = window.open('', '_blank', 'width=420,height=600');
    if (!w) return;
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" /><title>Etiqueta ${labelTarget.batch_code}</title><style>body{font-family:system-ui,sans-serif;margin:0;padding:24px;color:#0f172a}.card{border:2px solid #0f172a;border-radius:16px;padding:16px}.row{display:flex;align-items:center;gap:16px}.code{font-family:monospace;font-weight:700}.muted{color:#64748b;font-size:12px;text-transform:uppercase;letter-spacing:.12em}hr{border:none;border-top:1px solid #cbd5e1;margin:12px 0}</style></head><body><div class="card"><div class="row">${svgHtml}<div><p class="muted">Lote</p><p class="code">${labelTarget.batch_code}</p><p class="muted">Insumo</p><p>${labelTarget.ingredient?.name || '-'}</p></div></div><hr /><p class="muted">Vence</p><p>${formatHumanDate(labelTarget.expiration_date)}</p><p class="muted">Proveedor</p><p>${labelTarget.supplier_name || '-'}</p><p class="muted">Zona</p><p>${labelTarget.storage_zone || '-'}</p><p class="muted">Código QR</p><p class="code" style="font-size:11px">${codeVal}</p></div></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const filteredPurchaseOrders = useMemo(() => {
    return (purchaseOrders || []).filter((po) => {
      const matchSearch =
        !poSearch.trim() ||
        po.code?.toLowerCase().includes(poSearch.toLowerCase()) ||
        po.supplier_name?.toLowerCase().includes(poSearch.toLowerCase()) ||
        po.invoice_number?.toLowerCase().includes(poSearch.toLowerCase());
      const matchStatus =
        poFilterStatus === 'all'
          ? true
          : poFilterStatus === 'pending'
            ? po.status === 'pending' || po.status === 'partial'
            : po.status === poFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [purchaseOrders, poSearch, poFilterStatus]);

  if (loadError) {
    return (
      <ModuleError
        onReload={() => {
          setLoadError(false);
          fetchBatches();
          refreshSummary();
          if (view === 'reportes') fetchMovements();
          stock.getIngredientStock()
            .then((res) => setIngredients(Array.isArray(res.data?.ingredients) ? res.data.ingredients : []))
            .catch(() => setLoadError(true));
        }}
      />
    );
  }

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center p-8 bg-mm-surface rounded-2xl border border-mm-border max-w-md mx-4">
          <div className="mb-4 text-mm-dark-surface"><AppIcon name="lock-fill" size={48} /></div>
          <h2 className="text-xl font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-2">No tienes permisos para acceder a Inventario & Stock</p>
          <p className="text-xs text-mm-text-muted mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  const totalAlerts = (summary?.warning ?? 0) + (summary?.critical ?? 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-mm-text tracking-tight">
            {view === 'reportes'
              ? 'Reportes de Bodega'
              : view === 'entradas'
                ? 'Entradas de Proveedores'
                : 'Inventario & Stock'}
          </h1>
          <p className="text-xs sm:text-sm text-mm-text-muted">
            {view === 'reportes'
              ? 'Auditoría plana de movimientos de bodega: entradas, mermas y salidas'
              : view === 'entradas'
                ? 'Recepción por Excepción: cruce automático contra ASN / Órdenes de Compra y liquidación de mermas en muelle'
                : 'Control consolidado de insumos y desglose de lotes físicos FEFO en bodega'}
          </p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={canWrite ? 'CONTROL DE STOCK BODEGA' : 'SOLO LECTURA'} color={canWrite ? 'plum' : 'slate'} />
        </div>
      </div>

      {feedback?.type === 'error' && (
        <div className="rounded-xl px-4 py-3 text-sm bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
          <AppIcon name="exclamation-octagon" className="shrink-0" aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      )}
      {feedback?.type === 'success' && (
        <div className="rounded-xl px-4 py-3 text-sm bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2">
          <AppIcon name="check2-circle" className="text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      )}

      {view === 'resumen' && (
        <div className="space-y-4 md:space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FreshCard
              title="Zonas y Stock por Unidad"
              value={`${summary?.available_batches ?? 0} lotes`}
              subtitle={
                (summary?.unit_breakdown || []).length > 0
                  ? `${summary?.active_zones_count ?? 0} zonas · ${summary.unit_breakdown.map((u) => `${u.quantity} ${u.unit}`).join(' · ')}`
                  : `${summary?.active_zones_count ?? 0} zonas activas`
              }
              icon="box-seam"
              color="slate"
            />
            <FreshCard title="Valor Total Inventario" value={formatCOP(summary?.total_inventory_value || 0)} subtitle="Capital activo en bodega (COP)" icon="cash-coin" color="plum" />
            <FreshCard title="Lotes en Riesgo" value={totalAlerts} subtitle={`${summary?.critical ?? 0} vencidos · ${summary?.warning ?? 0} por vencer`} icon="exclamation-triangle" color="terracotta" />
            <FreshCard title="Quiebre & Reposición" value={(summary?.rupture?.length ?? 0) + (summary?.low_stock?.length ?? 0)} subtitle={`${summary?.rupture?.length ?? 0} quiebres · ${summary?.low_stock?.length ?? 0} bajos`} icon="slash-circle" color="slate" />
          </div>

          <InventoryMasterDetailGrid
            items={inventoryItems}
            loading={inventoryLoading}
            onPrintLabel={(batch) => setLabelTarget(batch)}
            onQuarantineToggle={(batch) => {
              setBlockTarget(batch);
              setBlockReason('');
            }}
            canWrite={canWrite}
            defaultExpandAll={false}
          />

          <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-bold text-mm-text">Stock por Zona y Unidad de Medida</h3>
                <p className="text-[11px] text-mm-text-muted">Desglose independiente sin mezclar kilogramos, litros ni unidades de empaque.</p>
              </div>
              <span className="text-xs font-semibold text-mm-text-muted tabular-nums">
                Antigüedad media {summary?.avg_age_days ?? 0} días · Frescura {summary?.freshness_index ?? 0}%
              </span>
            </div>
            {(summary?.unit_breakdown || []).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {summary.unit_breakdown.map((u) => (
                  <span key={u.unit} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mm-dark-surface text-white text-xs num-clean font-semibold">
                    {u.quantity} {u.unit}
                    <span className="text-white/60 font-sans font-normal">({u.batches} lotes)</span>
                  </span>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
              {(summary?.zones || []).map((z) => (
                <div key={z.zone} className="bg-mm-bg rounded-xl border border-mm-border p-3">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted font-semibold">Zona {z.zone}</p>
                  <p className="text-sm font-bold text-mm-text mt-1 tabular-nums">
                    {(z.units || []).length > 0
                      ? z.units.map((u) => `${u.quantity} ${u.unit}`).join(' · ')
                      : 'Sin saldo'}
                  </p>
                  <p className="text-[11px] text-mm-text-muted mt-0.5 tabular-nums">{z.batches} lotes activos</p>
                </div>
              ))}
              {(!summary?.zones || summary.zones.length === 0) && (
                <p className="text-sm text-mm-text-muted col-span-full">Sin zonas con stock registrado.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <h3 className="font-bold text-mm-text mb-3">Insumos Más Usados</h3>
              <div className="space-y-2">
                {(summary?.top_ingredients || []).map((ing) => (
                  <div key={ing.name} className="flex items-center justify-between gap-3 bg-mm-bg rounded-xl border border-mm-border/70 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-mm-text truncate">{ing.name}</p>
                      <p className="text-[11px] text-mm-text-muted tabular-nums">{ing.usage_count} recetas</p>
                    </div>
                    <span className="text-sm font-bold text-mm-text shrink-0 tabular-nums">{ing.demand} {ing.unit}</span>
                  </div>
                ))}
                {(!summary?.top_ingredients || summary.top_ingredients.length === 0) && (
                  <p className="text-sm text-mm-text-muted">Sin recetas asociadas.</p>
                )}
              </div>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border p-5">
              <h3 className="font-bold text-mm-text mb-3">Alertas de Quiebre & Reposición</h3>
              <div className="space-y-2">
                {[...(summary?.rupture || []), ...(summary?.low_stock || [])].map((ing) => (
                  <div key={ing.id} className="flex items-center justify-between gap-3 bg-mm-bg rounded-xl border border-mm-border/70 px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <StatusBadge status={ing.status} />
                      <span className="text-sm font-semibold text-mm-text truncate">{ing.name}</span>
                    </div>
                    <span className="text-sm text-mm-text-secondary shrink-0 tabular-nums">{ing.available} / mín {ing.min_stock} {ing.unit}</span>
                  </div>
                ))}
                {(summary?.rupture?.length ?? 0) + (summary?.low_stock?.length ?? 0) === 0 && (
                  <p className="text-sm text-mm-text-muted">Sin alertas de reposición.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FreshCard title="Índice de Rotación" value={`${summary?.rotation_index ?? 0}%`} subtitle="Consumo sobre stock recibido" icon="arrow-repeat" color="slate" />
            <FreshCard title="Índice de Frescura" value={`${summary?.freshness_index ?? 0}%`} subtitle="Lotes óptimos sobre total" icon="shield-check" color="plum" />
            <FreshCard title="Lotes en Cuarentena" value={summary?.quarantined ?? 0} subtitle="Bloqueados por calidad" icon="shield-exclamation" color="terracotta" />
          </div>
        </div>
      )}

      {view === 'entradas' && !selectedPo && (
        <div className="space-y-4 md:space-y-5">
          <div className="bg-mm-dark-surface rounded-2xl p-5 md:p-6 text-white border border-mm-sidebar-mid">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold border border-white/10">
                  <AppIcon name="box-arrow-in-down" /> Recepción por Excepción (ASN / OC)
                </div>
                <h2 className="text-xl md:text-2xl font-bold">Muelle de Recepción de Mercancía</h2>
                <p className="text-xs md:text-sm text-slate-200/85 max-w-2xl">
                  Cruce automático contra la Orden de Compra precargada. Selecciona la orden que ingresa al muelle; el sistema despliega el manifiesto esperado y el operario únicamente registra el conteo físico real y controla mermas.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {canWrite && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setNewPoOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white flex items-center gap-1.5 transition-colors cursor-pointer btn-press"
                  >
                    <AppIcon name="plus-lg" size={14} />
                    Nueva Orden de Compra / Subir Factura
                  </button>
                )}
                <button
                  type="button"
                  onClick={fetchPurchaseOrders}
                  disabled={poLoading}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AppIcon name="arrow-repeat" size={14} className={poLoading ? 'animate-spin' : ''} />
                  Actualizar Manifiestos
                </button>
              </div>
            </div>
          </div>

          <div className="bg-mm-surface rounded-xl border border-mm-border p-3 md:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md min-w-0">
              <AppIcon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mm-text-muted text-xs" />
              <input
                type="text"
                value={poSearch}
                onChange={(e) => setPoSearch(e.target.value)}
                placeholder="Buscar por código (OC-...) o nombre de proveedor..."
                className="w-full pl-9 pr-4 py-2 text-xs md:text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1 bg-mm-bg border border-mm-border p-1 rounded-lg self-start sm:self-auto text-xs">
              {[
                { id: 'all', label: 'Todas' },
                { id: 'pending', label: 'Pendientes / Muelle' },
                { id: 'received', label: 'Recibidas' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPoFilterStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                    poFilterStatus === tab.id
                      ? 'bg-mm-primary text-white'
                      : 'text-mm-text-secondary hover:text-mm-text'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {poLoading && purchaseOrders.length === 0 ? (
            <div className="text-center py-12 text-mm-text-muted">
              <AppIcon name="arrow-repeat" className="animate-spin text-3xl mb-2 block" />
              Cargando manifiestos de órdenes de compra...
            </div>
          ) : filteredPurchaseOrders.length === 0 ? (
            <div className="bg-mm-surface rounded-xl border border-mm-border p-8 text-center text-mm-text-muted">
              <AppIcon name="inbox" className="text-4xl text-slate-300 mb-2 block" />
              <p className="font-semibold text-mm-text-secondary">No se encontraron órdenes de compra esperadas.</p>
              <p className="text-xs text-mm-text-muted mt-1">Verifica los filtros aplicados o sincroniza los manifiestos de proveedores.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPurchaseOrders.map((po) => {
                const isCompleted = po.status === 'received';
                const isPartial = po.status === 'partial';
                return (
                  <div
                    key={po.id}
                    className={`bg-mm-surface rounded-xl border transition-all p-5 flex flex-col justify-between card-hover ${
                      isCompleted ? 'border-emerald-200 bg-emerald-50/20' : 'border-mm-border hover:border-mm-primary/40'
                    }`}
                  >
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-mm-bg text-mm-text border border-mm-border">
                          {po.code}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : isPartial
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-mm-primary/10 text-mm-primary border border-mm-primary/25'
                          }`}
                        >
                          {isCompleted ? 'Recibido' : isPartial ? 'Parcial' : 'Esperado'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-mm-text text-base truncate">{po.supplier_name}</h3>
                        <p className="text-xs text-mm-text-muted flex items-center gap-1.5 mt-0.5">
                          <AppIcon name="calendar3" />
                          Fecha esperada: <strong className="text-mm-text-secondary tabular-nums">{po.expected_date_human || po.expected_date}</strong>
                        </p>
                        {po.invoice_number && (
                          <p className="text-[11px] font-mono text-mm-text-secondary mt-1 flex items-center gap-1">
                            <AppIcon name="receipt" size={12} className="text-mm-text-muted" />
                            Factura: <strong>{po.invoice_number}</strong>
                          </p>
                        )}
                      </div>

                      <div className="bg-mm-bg rounded-xl p-3 border border-mm-border/80 space-y-1.5">
                        <p className="text-[10px] uppercase font-bold tracking-wider text-mm-text-muted">
                          Manifiesto ASN ({po.items?.length || 0} insumos)
                        </p>
                        <div className="space-y-1">
                          {(po.items || []).slice(0, 3).map((it) => (
                            <div key={it.id} className="flex justify-between gap-2 text-xs text-mm-text-secondary">
                              <span className="truncate">{it.ingredient_name}</span>
                              <span className="font-semibold text-mm-text whitespace-nowrap tabular-nums">
                                {it.expected_quantity} {it.unit}
                              </span>
                            </div>
                          ))}
                          {(po.items?.length || 0) > 3 && (
                            <p className="text-[10px] text-mm-text-muted italic text-right">+ {(po.items.length - 3)} más...</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {po.has_invoice && (
                          <button
                            type="button"
                            onClick={() => handleViewInvoice(po)}
                            disabled={invoiceOpeningId === po.id}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <AppIcon name="file-earmark-text" size={12} />
                            {invoiceOpeningId === po.id ? 'Abriendo...' : 'Ver Factura'}
                          </button>
                        )}
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => {
                              setInvoiceModalPo(po);
                              setInvoiceUploadNumber(po.invoice_number || '');
                              setInvoiceUploadFile(null);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-mm-bg hover:bg-slate-100 text-mm-text-secondary border border-mm-border flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <AppIcon name="receipt" size={12} />
                            {po.has_invoice ? 'Cambiar Factura' : 'Subir Factura'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-mm-border flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-mm-text-muted">Valor Esperado</p>
                        <p className="text-sm font-bold text-mm-text tabular-nums">{formatCOP(po.total_expected_value || 0)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectPo(po)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer btn-press ${
                          isCompleted
                            ? 'bg-mm-surface border border-mm-border text-mm-text-secondary hover:bg-mm-bg'
                            : 'bg-mm-primary hover:bg-mm-primary-hover text-white'
                        }`}
                      >
                        <AppIcon name="truck" className="text-xs" />
                        {isCompleted ? 'Reabrir / Revisar' : 'Descargar en Muelle'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {view === 'entradas' && selectedPo && (
        <div className="space-y-4 md:space-y-5">
          <div className="bg-mm-surface rounded-xl border border-mm-border p-4 md:p-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => { setSelectedPo(null); setFeedback(null); }}
                  className="w-9 h-9 rounded-lg bg-mm-bg border border-mm-border hover:bg-slate-100 text-mm-text-secondary flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  title="Volver a lista de órdenes"
                >
                  <AppIcon name="arrow-left" className="text-sm" />
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded-md bg-mm-dark-surface text-white">
                      {selectedPo.code}
                    </span>
                    <h2 className="text-lg md:text-xl font-bold text-mm-text truncate">
                      {selectedPo.supplier_name}
                    </h2>
                    {selectedPo.invoice_number && (
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-mm-bg border border-mm-border text-mm-text-secondary">
                        Factura: {selectedPo.invoice_number}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-mm-text-muted mt-0.5 tabular-nums">
                    Cruce por Excepción ASN · Arribo programado: <strong>{selectedPo.expected_date_human || selectedPo.expected_date}</strong> · {receptionItems.length} insumos esperados
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end md:self-auto shrink-0">
                {selectedPo.has_invoice && (
                  <button
                    type="button"
                    onClick={() => handleViewInvoice(selectedPo)}
                    disabled={invoiceOpeningId === selectedPo.id}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <AppIcon name="file-earmark-text" size={14} />
                    {invoiceOpeningId === selectedPo.id ? 'Abriendo...' : 'Ver Factura'}
                  </button>
                )}
                {canWrite && (
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceModalPo(selectedPo);
                      setInvoiceUploadNumber(selectedPo.invoice_number || '');
                      setInvoiceUploadFile(null);
                    }}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold bg-mm-surface hover:bg-mm-bg text-mm-text-secondary border border-mm-border flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <AppIcon name="receipt" size={14} />
                    {selectedPo.has_invoice ? 'Cambiar Factura' : 'Subir Factura'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={setAllItemsExact}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold bg-mm-primary/10 hover:bg-mm-primary/15 text-mm-primary border border-mm-primary/25 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AppIcon name="check2-all" className="text-sm text-mm-primary" />
                  Marcar Todos 100% Conformes
                </button>
              </div>
            </div>
          </div>

          <div className="bg-mm-surface rounded-xl border border-mm-border overflow-hidden">
            <div className="px-5 py-4 border-b border-mm-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-mm-text text-sm md:text-base flex items-center gap-2">
                  <AppIcon name="clipboard2-check" className="text-mm-primary" />
                  Conteo Físico Real en Muelle vs Manifiesto ASN
                </h3>
                <p className="text-xs text-mm-text-muted">
                  Digita la cantidad real recibida o el pesaje neto (Bruto − Tara). Las diferencias y mermas se calculan en vivo.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm">
                <thead className="bg-mm-bg text-[10px] uppercase font-bold tracking-wider text-mm-text-muted border-b border-mm-border">
                  <tr>
                    <th className="py-3 px-4">Insumo</th>
                    <th className="py-3 px-4">Esperado (ASN)</th>
                    <th className="py-3 px-4">Costo Unitario</th>
                    <th className="py-3 px-4 min-w-[240px]">Conteo Físico Real</th>
                    <th className="py-3 px-4">Vencimiento</th>
                    <th className="py-3 px-4 min-w-[150px]">Lote Sugerido</th>
                    <th className="py-3 px-4">Desvío / Merma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mm-border/70">
                  {receptionCalculations.itemsSummary.map((item, idx) => {
                    const isVarWeight = item.is_variable_weight;
                    const hasDiff = item.diff !== 0;
                    const isLoss = item.diff < 0;

                    return (
                      <tr key={item.id} className="hover:bg-mm-bg/60 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-mm-text">{item.ingredient_name}</p>
                          <span className="text-[10px] text-mm-text-muted">Unidad: {item.unit}</span>
                          {isVarWeight && (
                            <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                              <AppIcon name="speedometer2" /> Cárnico / Balanza
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 num-clean font-semibold text-mm-text-secondary">
                          {item.expected} {item.unit}
                          <span className="block text-[11px] text-mm-text-muted">
                            {formatCOP(item.expectedVal)}
                          </span>
                        </td>
                        <td className="py-3 px-4 num-clean text-mm-text-secondary">
                          {formatCOP(item.cost_per_unit)}
                        </td>
                        <td className="py-3 px-4">
                          {isVarWeight ? (
                            <div className="space-y-1.5 bg-mm-bg p-2.5 rounded-lg border border-mm-border">
                              <div>
                                <label className="text-[10px] uppercase font-bold text-mm-text-muted block mb-0.5">Estándar de Tara</label>
                                <select
                                  value={item.tare_standard_id || 'manual'}
                                  onChange={(e) => updateReceptionItem(idx, 'tare_standard_id', e.target.value)}
                                  className="w-full px-2 py-1 text-[11px] rounded-lg border border-mm-border bg-mm-surface font-medium text-mm-text-secondary focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                                >
                                  {tareStandards.map((ts) => (
                                    <option key={ts.id} value={String(ts.id)}>
                                      {ts.name} ({Number(ts.weight_kg).toFixed(3)} kg)
                                    </option>
                                  ))}
                                  <option value="manual">Tara manual / personalizada</option>
                                </select>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-mm-text-muted block mb-0.5">Peso Bruto</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.gross_weight || ''}
                                    onChange={(e) => updateReceptionItem(idx, 'gross_weight', e.target.value)}
                                    placeholder="0.00"
                                    className="w-full px-2.5 py-1 text-xs rounded-lg border border-mm-border bg-mm-surface num-clean font-semibold focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-mm-text-muted block mb-0.5">Tara (kg)</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.tare_weight || ''}
                                    onChange={(e) => updateReceptionItem(idx, 'tare_weight', e.target.value)}
                                    placeholder="0.00"
                                    className="w-full px-2.5 py-1 text-xs rounded-lg border border-mm-border bg-mm-surface num-clean font-semibold focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-xs pt-1 border-t border-mm-border">
                                <span className="text-[10px] text-mm-text-muted font-medium">Peso Neto Ingresado:</span>
                                <span className="num-clean font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                  {item.received} {item.unit}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.received_quantity}
                                onChange={(e) => updateReceptionItem(idx, 'received_quantity', e.target.value)}
                                className="w-28 px-3 py-1.5 text-xs rounded-lg border border-mm-border bg-mm-surface num-clean font-bold text-mm-text focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                              />
                              <span className="text-xs text-mm-text-muted">{item.unit}</span>
                              <button
                                type="button"
                                onClick={() => setItemExact(idx)}
                                title="Restablecer al 100% esperado"
                                className="px-2 py-1 rounded-md text-[10px] font-bold bg-mm-bg border border-mm-border hover:bg-mm-surface-hover text-mm-text-secondary transition-colors cursor-pointer"
                              >
                                = 100%
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="date"
                            value={item.expiration_date}
                            onChange={(e) => updateReceptionItem(idx, 'expiration_date', e.target.value)}
                            className="px-2.5 py-1.5 text-xs rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                          />
                        </td>
                        <td className="py-3 px-4 space-y-1.5">
                          <input
                            type="text"
                            value={item.batch_code}
                            onChange={(e) => updateReceptionItem(idx, 'batch_code', e.target.value)}
                            placeholder={`LOT-${selectedPo.code}-${item.ingredient_id}`}
                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                          />
                          <input
                            type="text"
                            value={item.supplier_batch_code || ''}
                            onChange={(e) => updateReceptionItem(idx, 'supplier_batch_code', e.target.value)}
                            placeholder="Lote Proveedor (opcional)"
                            className="w-full px-2.5 py-1 text-[11px] font-mono rounded-lg border border-mm-border bg-mm-bg focus:bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                          />
                        </td>
                        <td className="py-3 px-4">
                          {!hasDiff ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-xl">
                              <AppIcon name="check-circle-fill" className="text-emerald-600"  /> Conforme ($0)
                            </span>
                          ) : isLoss ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg">
                                <AppIcon name="exclamation-triangle-fill" className="text-rose-500"  />
                                Merma: {item.diff} {item.unit}
                              </span>
                              <span className="block text-[10px] num-clean font-bold text-rose-600">
                                - {formatCOP(Math.abs(item.diffVal))}
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-lg">
                                <AppIcon name="arrow-up-circle-fill" className="text-sky-500"  />
                                Sobrante: +{item.diff} {item.unit}
                              </span>
                              <span className="block text-[10px] num-clean font-bold text-sky-700">
                                + {formatCOP(item.diffVal)}
                              </span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-3">
              <label className="text-xs uppercase font-bold tracking-wider text-mm-text-secondary flex items-center gap-1.5">
                <AppIcon name="geo-alt-fill" className="text-mm-primary text-sm" />
                Zona de Almacenamiento
              </label>
              <select
                value={receptionZone}
                onChange={(e) => setReceptionZone(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none font-semibold text-mm-text"
              >
                {ZONES.map((zone) => (
                  <option key={zone} value={zone}>Zona {zone}</option>
                ))}
              </select>
              <p className="text-xs text-mm-text-muted">
                Ubicación física designada para el ingreso de los lotes generados.
              </p>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs uppercase font-bold tracking-wider text-mm-text-secondary flex items-center gap-1.5">
                  <AppIcon name="shield-check" className="text-emerald-600 text-sm" />
                  Control Sanitario (BPM)
                </label>
                <button
                  type="button"
                  onClick={() => setReceptionChecklist({ packaging: true, labeling: true, sanitary_registry: true })}
                  className="text-[11px] font-bold text-mm-primary hover:text-mm-primary-hover cursor-pointer"
                >
                  Aprobar Todo
                </button>
              </div>
              <div className="space-y-1.5">
                {QUALITY_CHECKS.map((check) => (
                  <label key={check.key} className="flex items-start gap-2 text-xs text-mm-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!receptionChecklist[check.key]}
                      onChange={(e) => setReceptionChecklist((prev) => ({ ...prev, [check.key]: e.target.checked }))}
                      className="w-4 h-4 mt-0.5 accent-mm-primary rounded shrink-0"
                    />
                    <span>{check.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-mm-dark-surface rounded-2xl p-5 md:p-6 text-white border border-mm-sidebar-mid">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/60">Valor Esperado ASN</p>
                  <p className="text-lg md:text-xl font-bold num-clean">{formatCOP(receptionCalculations.totalExpectedValue)}</p>
                  <p className="text-[11px] text-white/55">{receptionCalculations.itemsSummary.length} insumos contratados</p>
                </div>
                <div className="pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[10px] uppercase tracking-wider text-white/60">Valor Físico en Muelle</p>
                  <p className="text-lg md:text-xl font-bold num-clean text-emerald-300">{formatCOP(receptionCalculations.totalReceivedValue)}</p>
                  <p className="text-[11px] text-white/55">Liquidación real pesada</p>
                </div>
                <div className="pt-2 sm:pt-0 sm:pl-4">
                  <p className="text-[10px] uppercase tracking-wider text-white/60">Desvío / Merma Neta</p>
                  <p className={`text-lg md:text-xl font-bold num-clean ${receptionCalculations.totalLossValue > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {receptionCalculations.totalLossValue > 0 ? `- ${formatCOP(receptionCalculations.totalLossValue)}` : '$0 COP'}
                  </p>
                  <p className="text-[11px] text-white/55">
                    {receptionCalculations.totalLossValue > 0 ? 'Pérdida registrada por merma' : 'Entrega 100% conforme'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-stretch lg:self-auto justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPo(null)}
                  className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReception}
                  disabled={receptionSubmitting}
                  className="px-6 py-3 rounded-lg text-xs md:text-sm font-bold bg-mm-primary hover:bg-mm-primary-hover text-white flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {receptionSubmitting ? (
                    <>
                      <AppIcon name="arrow-repeat" className="animate-spin" />
                      Registrando Lotes en Bodega...
                    </>
                  ) : (
                    <>
                      <AppIcon name="box-arrow-in-down" />
                      Confirmar Recepción por Excepción
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <Modal
            isOpen={!!receptionResult}
            onClose={() => { setReceptionResult(null); setSelectedPo(null); }}
            title="Liquidación de Muelle - Recepción Completada"
            footer={
              <button
                type="button"
                onClick={() => { setReceptionResult(null); setSelectedPo(null); }}
                className="px-5 py-2.5 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white transition-all cursor-pointer"
              >
                Finalizar y Volver a Órdenes
              </button>
            }
          >
            {receptionResult && (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-950">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <AppIcon name="check-circle-fill" className="text-emerald-600 text-lg shrink-0" />
                    <span>{receptionResult.message}</span>
                  </div>
                  <p className="text-xs text-emerald-800 mt-1 tabular-nums">
                    Estado de la Orden: <strong>{receptionResult.status === 'received' ? 'Recibida / Cerrada' : 'Parcial (con mermas)'}</strong> · Lotes creados: <strong>{receptionResult.batches_created_count}</strong>
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-mm-text-muted mb-2">Desglose de Desvíos & Mermas</h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {(receptionResult.deviations || []).map((dev, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 bg-mm-bg border border-mm-border rounded-lg p-2.5 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold text-mm-text truncate">{dev.ingredient}</p>
                          <p className="text-mm-text-muted num-clean text-[11px]">
                            Lote: <span className="font-mono font-semibold text-mm-text-secondary">{dev.batch_code || 'N/A'}</span> · Esperado: {dev.expected} {dev.unit} · Recibido: {dev.received} {dev.unit}
                          </p>
                        </div>
                        <div className="text-right shrink-0 num-clean">
                          {dev.difference === 0 ? (
                            <span className="text-emerald-700 font-bold">100% Conforme</span>
                          ) : dev.difference < 0 ? (
                            <span className="text-rose-600 font-bold">
                              Merma: {dev.difference} {dev.unit} ({formatCOP(Math.abs(dev.difference_value))})
                            </span>
                          ) : (
                            <span className="text-sky-700 font-bold">
                              +{dev.difference} {dev.unit} (+{formatCOP(dev.difference_value)})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {receptionResult.total_loss_value > 0 && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center justify-between gap-2 text-xs text-rose-800">
                    <span className="font-bold">Total Pérdida por Mermas Físicas:</span>
                    <span className="num-clean font-bold text-sm text-rose-700">
                      {formatCOP(receptionResult.total_loss_value)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </Modal>
        </div>
      )}

      {view === 'reportes' && (
        <div className="space-y-4">
          <div className="bg-mm-surface rounded-xl border border-mm-border p-4 md:p-5">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Desde</label>
                <input
                  type="date"
                  value={reportFrom}
                  onChange={(e) => setReportFrom(e.target.value)}
                  className="px-4 py-2 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Hasta</label>
                <input
                  type="date"
                  value={reportTo}
                  onChange={(e) => setReportTo(e.target.value)}
                  className="px-4 py-2 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Tipo de movimiento</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="px-4 py-2 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none min-w-[180px]"
                >
                  <option value="all">Todos</option>
                  <option value="entradas">Entradas</option>
                  <option value="mermas">Mermas</option>
                  <option value="salidas">Salidas</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => exportMovementsExcel(movements)}
                className="ml-auto inline-flex items-center gap-2 bg-mm-primary hover:bg-mm-primary-hover text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer btn-press"
              >
                <AppIcon name="file-earmark-excel" aria-hidden="true" />
                Exportar a Excel
              </button>
            </div>
          </div>

          <DynamicTable
            columns={[
              { key: 'occurred_at', label: 'Fecha' },
              { key: 'type', label: 'Tipo' },
              { key: 'batch_code', label: 'Lote' },
              { key: 'ingredient', label: 'Insumo' },
              { key: 'quantity', label: 'Cantidad' },
              { key: 'reference', label: 'Referencia' },
              { key: 'notes', label: 'Notas' },
            ]}
            data={movements}
            renderRow={(row) => (
              <>
                <td className="px-4 py-3 text-sm text-mm-text-secondary tabular-nums">{formatHumanDate(row.occurred_at) || String(row.occurred_at || '').slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] font-bold px-2 py-1 rounded-md border ${
                    row.type === 'entrada' ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : row.type === 'merma' ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : 'bg-mm-bg border-mm-border text-mm-text-secondary'
                  }`}>
                    {movementTypeLabel(row.type)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-mono font-semibold text-mm-text">{row.batch_code}</td>
                <td className="px-4 py-3 text-sm text-mm-text-secondary">{row.ingredient}</td>
                <td className="px-4 py-3 text-sm font-semibold text-mm-text tabular-nums">{row.quantity} {row.unit}</td>
                <td className="px-4 py-3 text-sm text-mm-text-secondary">{row.reference || '—'}</td>
                <td className="px-4 py-3 text-sm text-mm-text-muted">{row.notes || '—'}</td>
              </>
            )}
          />

          {movements.length === 0 && (
            <p className="text-sm text-mm-text-muted text-center py-6">No hay movimientos en el rango seleccionado.</p>
          )}
        </div>
      )}

      <Modal
        isOpen={!!blockTarget}
        onClose={() => { setBlockTarget(null); setBlockReason(''); }}
        title={blockTarget?.is_quarantined ? 'Liberar Lote Aislado' : 'Dar de Baja Lote (Registro de Merma)'}
        footer={
          <>
            <button onClick={() => { setBlockTarget(null); setBlockReason(''); }} className="px-4 py-2 rounded-lg text-sm border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary transition-all cursor-pointer">
              Cancelar
            </button>
            <button onClick={confirmBlock} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${blockTarget?.is_quarantined ? 'bg-mm-primary hover:bg-mm-primary-hover text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'}`}>
              {blockTarget?.is_quarantined ? 'Liberar Lote' : 'Confirmar Baja (Merma)'}
            </button>
          </>
        }
      >
        {blockTarget && (
          <div className="space-y-3">
            <div className="bg-mm-bg rounded-xl border border-mm-border p-3 text-sm">
              <p className="font-mono font-semibold text-mm-text">{blockTarget.batch_code}</p>
              <p className="text-mm-text-muted tabular-nums">{blockTarget.ingredient?.name} · {blockTarget.quantity} {blockTarget.ingredient?.unit}</p>
            </div>
            {blockTarget.is_quarantined ? (
              <p className="text-sm text-mm-text-secondary">El lote quedará disponible nuevamente para despacho y procesos.</p>
            ) : (
              <>
                <p className="text-sm text-mm-text-secondary">
                  Aislar este producto con vida útil vigente por daños físicos (ruptura de empaque, rotura de cadena de frío o contaminación).
                </p>
                <div>
                  <label className="text-xs uppercase tracking-wider text-mm-text-muted mb-1 block">Motivo de Baja / Merma (Obligatorio)</label>
                  <textarea
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    rows={3}
                    placeholder="Ej: Empaque roto en estiba, pérdida de frío durante almacenamiento, etc."
                    className="w-full px-4 py-2.5 rounded-lg text-sm border border-mm-border bg-mm-surface focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none resize-none"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!labelTarget}
        onClose={() => setLabelTarget(null)}
        title="Etiqueta de Trazabilidad QR"
        footer={
          <>
            <button onClick={() => setLabelTarget(null)} className="px-4 py-2 rounded-lg text-sm border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary transition-all cursor-pointer">
              Cerrar
            </button>
            <button onClick={runPrint} className="px-4 py-2 rounded-lg text-sm bg-mm-primary hover:bg-mm-primary-hover text-white font-bold transition-all flex items-center gap-2 cursor-pointer">
              <AppIcon name="printer" aria-hidden="true" />
              Imprimir
            </button>
          </>
        }
      >
        {labelTarget && (
          <div className="border border-mm-border rounded-xl p-4 bg-mm-bg/60">
            <div className="flex items-center gap-4">
              <QrPreview value={labelTarget.qr_code_hash || labelTarget.batch_code} />
              <div className="space-y-2 min-w-0">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted">Lote</p>
                  <p className="font-mono font-bold text-mm-text break-all">{labelTarget.batch_code}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted">Insumo</p>
                  <p className="text-sm text-mm-text-secondary">{labelTarget.ingredient?.name}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-mm-border text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted">Vence</p>
                <p className="text-mm-text-secondary tabular-nums">{formatHumanDate(labelTarget.expiration_date)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted">Zona</p>
                <p className="text-mm-text-secondary">{labelTarget.storage_zone || '-'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] uppercase tracking-[0.15em] text-mm-text-muted">Proveedor</p>
                <p className="text-mm-text-secondary">{labelTarget.supplier_name || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={newPoOpen}
        onClose={() => { setNewPoOpen(false); setQuickSupOpen(false); }}
        title="Nueva Orden de Compra / Subir Factura"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => { setNewPoOpen(false); setQuickSupOpen(false); }}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCreatePurchaseOrder}
              disabled={newPoSubmitting}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <AppIcon name="save2" size={14} />
              {newPoSubmitting ? 'Guardando Orden...' : 'Crear Orden de Compra'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary">Proveedor *</label>
              <button
                type="button"
                onClick={() => setQuickSupOpen((v) => !v)}
                className="text-xs font-bold text-mm-primary hover:text-mm-primary-hover hover:underline flex items-center gap-1 cursor-pointer"
              >
                <AppIcon name={quickSupOpen ? 'x-lg' : 'plus-circle'} size={12} />
                {quickSupOpen ? 'Cerrar formulario proveedor' : 'Crear Proveedor Rápido'}
              </button>
            </div>

            {quickSupOpen && (
              <div className="p-3.5 rounded-xl bg-mm-bg border border-mm-border space-y-2.5 animate-slide-up">
                <p className="text-[11px] font-bold uppercase tracking-wider text-mm-text-secondary">Alta Rápida de Proveedor</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={quickSupName}
                    onChange={(e) => setQuickSupName(e.target.value)}
                    placeholder="Razón social / Nombre *"
                    className="px-3 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                  />
                  <input
                    type="text"
                    value={quickSupTaxId}
                    onChange={(e) => setQuickSupTaxId(e.target.value)}
                    placeholder="NIT / RUC (opcional)"
                    className="px-3 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                  />
                  <input
                    type="text"
                    value={quickSupPhone}
                    onChange={(e) => setQuickSupPhone(e.target.value)}
                    placeholder="Teléfono (opcional)"
                    className="px-3 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                  />
                  <input
                    type="text"
                    value={quickSupRegistry}
                    onChange={(e) => setQuickSupRegistry(e.target.value)}
                    placeholder="Registro Sanitario / INVIMA"
                    className="px-3 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCreateQuickSupplier}
                    disabled={quickSupSubmitting}
                    className="px-3.5 py-1.5 rounded-lg bg-mm-dark-surface hover:bg-mm-sidebar-mid text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {quickSupSubmitting ? 'Guardando...' : 'Guardar y Seleccionar'}
                  </button>
                </div>
              </div>
            )}

            <select
              value={newPoSupplierId}
              onChange={(e) => setNewPoSupplierId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            >
              <option value="">Selecciona un proveedor...</option>
              {suppliersList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.tax_id ? ` (${s.tax_id})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">Fecha Esperada *</label>
              <input
                type="date"
                value={newPoExpectedDate}
                onChange={(e) => setNewPoExpectedDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">N° Factura / Remisión</label>
              <input
                type="text"
                value={newPoInvoiceNumber}
                onChange={(e) => setNewPoInvoiceNumber(e.target.value)}
                placeholder="Ej: FAC-004521"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-mm-border bg-mm-surface font-mono focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">
              Adjuntar Factura / Manifiesto (PDF o Imagen, máx 10MB)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setNewPoInvoiceFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-mm-text-secondary file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-mm-dark-surface file:text-white hover:file:bg-mm-sidebar-mid border border-mm-border rounded-lg p-1.5 bg-mm-bg"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary">Insumos Esperados *</label>
              <button
                type="button"
                onClick={() => setNewPoItems((prev) => [...prev, { ingredient_id: '', expected_quantity: '' }])}
                className="text-xs font-bold text-mm-primary hover:text-mm-primary-hover hover:underline flex items-center gap-1 cursor-pointer"
              >
                <AppIcon name="plus-lg" size={12} /> Agregar Insumo
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {newPoItems.map((row, i) => {
                const chosenIng = ingredients.find((x) => String(x.id) === String(row.ingredient_id));
                return (
                  <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <select
                      value={row.ingredient_id}
                      onChange={(e) => setNewPoItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ingredient_id: e.target.value } : it)))}
                      className="sm:col-span-7 px-3 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                    >
                      <option value="">Seleccionar artículo...</option>
                      {ingredients.map((ing) => (
                        <option key={ing.id} value={ing.id}>
                          {ing.sku ? `[${ing.sku}] ` : ''}{ing.name} ({ing.unit})
                        </option>
                      ))}
                    </select>
                    <div className="sm:col-span-4 relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={row.expected_quantity}
                        onChange={(e) => setNewPoItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, expected_quantity: e.target.value } : it)))}
                        placeholder="Cantidad"
                        className="w-full pl-3 pr-12 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface num-clean font-semibold focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
                      />
                      {chosenIng && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-mm-text-muted font-bold pointer-events-none">
                          {chosenIng.unit}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewPoItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev))}
                      className="sm:col-span-1 text-mm-text-muted hover:text-rose-600 flex justify-center cursor-pointer"
                      title="Quitar línea"
                    >
                      <AppIcon name="trash3" size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">Notas de Muelle (Opcional)</label>
            <textarea
              rows={2}
              value={newPoNotes}
              onChange={(e) => setNewPoNotes(e.target.value)}
              placeholder="Indicaciones de descarga o transportadora..."
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!invoiceModalPo}
        onClose={() => { setInvoiceModalPo(null); setInvoiceUploadFile(null); }}
        title={`Factura de Compra · ${invoiceModalPo?.code || ''}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => { setInvoiceModalPo(null); setInvoiceUploadFile(null); }}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-mm-border bg-mm-surface hover:bg-mm-bg text-mm-text-secondary cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleUploadInvoiceSubmit}
              disabled={invoiceUploading || !invoiceUploadFile}
              className="px-5 py-2 rounded-lg text-xs font-bold bg-mm-primary hover:bg-mm-primary-hover text-white disabled:opacity-50 cursor-pointer"
            >
              {invoiceUploading ? 'Subiendo...' : 'Guardar Factura Adjunta'}
            </button>
          </>
        }
      >
        {invoiceModalPo && (
          <div className="space-y-3">
            <p className="text-xs text-mm-text-secondary">
              Proveedor: <strong>{invoiceModalPo.supplier_name}</strong>
            </p>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">N° Factura</label>
              <input
                type="text"
                value={invoiceUploadNumber}
                onChange={(e) => setInvoiceUploadNumber(e.target.value)}
                placeholder="Ej: FAC-009812"
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-mm-border bg-mm-surface focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary mb-1 block">Archivo (PDF, JPG, PNG o WEBP) *</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setInvoiceUploadFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-mm-text-secondary file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-mm-dark-surface file:text-white hover:file:bg-mm-sidebar-mid border border-mm-border rounded-lg p-1.5 bg-mm-bg"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
