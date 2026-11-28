import React, { useState, useEffect, useMemo, useRef } from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation, useNavigate } from 'react-router-dom';
import { cost } from '../services/api';
import FreshCard from '../components/FreshCard';
import TechBadge from '../components/TechBadge';
import { hasModuleAccess, can } from '../constants/roles';
import { formatCOP, formatUnitCOP } from '../utils/currencyFormatter';

const VIEW_META = {
  tablero: {
    title: 'Inicio · Tablero de Cocina',
    desc: 'Supervisión operativa de tandas WIP, recetas BOM y balance de masas',
    badge: 'SUPERVISIÓN PLANTA',
    color: 'plum',
  },
  recetas: {
    title: 'Fase 1: Catálogo de Recetas (BOM) & Simulador',
    desc: 'Formulación técnica con vida útil, unidades controladas, tolerancia de merma y simulación de escala',
    badge: 'BOM & COSTEO',
    color: 'plum',
  },
  tandas: {
    title: 'Fase 2: Iniciar Tanda · Tránsito a WIP',
    desc: 'Validación FEFO obligatoria, descuento inmediato a Inventario en Proceso (WIP) y hoja de ruta',
    badge: 'TRÁNSITO A WIP',
    color: 'plum',
  },
  cierre: {
    title: 'Fase 3: Cierre por Balance de Masas',
    desc: 'Alta de Producto Terminado, merma física en báscula y cálculo automático de merma invisible',
    badge: 'BALANCE DE MASAS',
    color: 'terracotta',
  },
  insumos: {
    title: 'Disponibilidad de Insumos',
    desc: 'Check automático de existencias aptas en bodega (no vencidas ni en cuarentena) contra recetas',
    badge: 'DISPONIBILIDAD FEFO',
    color: 'slate',
  },
};

function round2(num) {
  return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
}

function round4(num) {
  return Math.round((Number(num) + Number.EPSILON) * 10000) / 10000;
}

function normalizeUnit(u) {
  const s = String(u || '').toLowerCase().trim();
  if (['kg', 'kgs', 'kilo', 'kilos'].includes(s)) return 'kg';
  if (['g', 'gr', 'grs', 'gramo', 'gramos'].includes(s)) return 'g';
  if (['litro', 'litros', 'l', 'lt', 'lts'].includes(s)) return 'litro';
  if (['ml', 'cc', 'mililitro', 'mililitros'].includes(s)) return 'ml';
  if (['unidad', 'unidades', 'und', 'u'].includes(s)) return 'unidad';
  return s || 'kg';
}

function convertUnitQty(qty, fromUnit, toUnit) {
  const q = parseFloat(qty) || 0;
  const from = normalizeUnit(fromUnit);
  const to = normalizeUnit(toUnit);
  if (from === to) return q;
  if (from === 'g' && to === 'kg') return q / 1000;
  if (from === 'kg' && to === 'g') return q * 1000;
  if (from === 'ml' && to === 'litro') return q / 1000;
  if (from === 'litro' && to === 'ml') return q * 1000;
  return q;
}

function toMassKg(qty, unit) {
  const q = parseFloat(qty) || 0;
  const u = normalizeUnit(unit);
  if (u === 'kg' || u === 'litro') return q;
  if (u === 'g' || u === 'ml') return q / 1000;
  return null;
}

function compatibleUnitsFor(baseUnit) {
  const u = normalizeUnit(baseUnit);
  if (u === 'kg' || u === 'g') return ['kg', 'g'];
  if (u === 'litro' || u === 'ml') return ['litro', 'ml'];
  if (u === 'unidad') return ['unidad'];
  return ['kg', 'g', 'litro', 'ml', 'unidad'];
}

function printProductionOrder(order) {
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) {
    alert('Por favor habilita las ventanas emergentes en tu navegador para imprimir la hoja de ruta.');
    return;
  }
  const dateStr = new Date(order.started_at || order.created_at || Date.now()).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const items = order.bom_snapshot || [];

  w.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8"/>
  <title>Hoja de Ruta WIP ${order.order_code}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 28px; color: #0f172a; line-height: 1.4; }
    .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
    .title { font-size: 20px; font-weight: 800; text-transform: uppercase; margin: 0; }
    .subtitle { font-size: 11px; color: #475569; margin: 2px 0 0 0; text-transform: uppercase; letter-spacing: 0.1em; }
    .badge { background: #0f172a; color: #fff; padding: 5px 12px; border-radius: 6px; font-family: monospace; font-size: 14px; font-weight: 700; }
    .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 20px; font-size: 12px; }
    .meta-item b { display: block; font-size: 10px; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; }
    .meta-item span { font-weight: 700; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px; }
    th { background: #0f172a; color: #fff; text-align: left; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
    td { padding: 9px 10px; border-bottom: 1px solid #cbd5e1; vertical-align: top; }
    .lot-chip { display: inline-block; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px 6px; font-family: monospace; font-size: 11px; margin: 1px 4px 1px 0; }
    .chk { width: 20px; height: 20px; border: 1.5px solid #0f172a; border-radius: 4px; display: inline-block; }
    .notice { font-size: 11px; color: #334155; background: #f1f5f9; padding: 10px 12px; border-radius: 6px; border-left: 4px solid #0f172a; margin-bottom: 20px; }
    .closure-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8fafc; border: 1.5px solid #0f172a; border-radius: 8px; padding: 14px; margin-bottom: 18px; }
    .closure-box b { display: block; font-size: 10px; text-transform: uppercase; color: #475569; margin-bottom: 8px; }
    .closure-line { height: 32px; border-bottom: 1.5px solid #0f172a; text-align: right; font-size: 15px; font-weight: 700; padding-top: 8px; }
    .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px; }
    .sig-line { border-top: 1px solid #0f172a; padding-top: 6px; text-align: center; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    @media print { body { padding: 15px; } .badge, th { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">MicroMaster · Planta de Transformación (WIP)</h1>
      <p class="subtitle">Hoja de Ruta de Producción & Trazabilidad FEFO (Zona Limpia -> Proceso)</p>
    </div>
    <div class="badge">${order.order_code}</div>
  </div>

  <div class="meta-grid">
    <div class="meta-item"><b>Receta / Fórmula:</b><span>${order.recipe?.name || 'Receta'}</span></div>
    <div class="meta-item"><b>Meta Planificada:</b><span>${order.target_quantity} ${order.target_unit || 'kg'}</span></div>
    <div class="meta-item"><b>Supervisor Emisor:</b><span>${order.supervisor?.name || 'Supervisor'}</span></div>
    <div class="meta-item"><b>Inicio WIP:</b><span>${dateStr}</span></div>
  </div>

  <div class="notice">
    <strong>PROTOCOLO BPM DE PISO:</strong> La materia prima abajo detallada ya fue descontada de bodega a Inventario en Proceso (WIP) según los lotes FEFO indicados. El operario ejecuta el proceso sin usar terminales ni celulares, y al finalizar pesa únicamente el Producto Terminado y la Merma Física en báscula para el cierre de turno.
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 28px;">#</th>
        <th>Insumo Requerido</th>
        <th style="text-align: right; width: 120px;">Cant. Descontada WIP</th>
        <th>Lotes FEFO Asignados</th>
        <th style="text-align: center; width: 65px;">Verif.</th>
      </tr>
    </thead>
    <tbody>
      ${items.map((it, idx) => {
        const lotsHtml = Array.isArray(it.lots_used) && it.lots_used.length > 0
          ? it.lots_used.map((l) => `<span class="lot-chip">${l.batch_code}: ${l.quantity} ${it.unit}</span>`).join('')
          : '<span style="color:#64748b">FEFO estándar</span>';
        return `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${it.name}</strong></td>
            <td style="text-align: right; font-family: monospace; font-weight: 700;">${it.theoretical_quantity} ${it.unit}</td>
            <td>${lotsHtml}</td>
            <td style="text-align: center;"><div class="chk"></div></td>
          </tr>
        `;
      }).join('')}
    </tbody>
  </table>

  <div class="closure-grid">
    <div class="closure-box">
      <b>1. Producto Terminado Real Obtenido (Báscula Zona Limpia):</b>
      <div class="closure-line">_____________ kg</div>
    </div>
    <div class="closure-box">
      <b>2. Merma Física Recolectada (Recortes / Huesos / Desperdicio):</b>
      <div class="closure-line">_____________ kg</div>
    </div>
  </div>

  <div style="font-size: 11px; color: #475569; margin-bottom: 16px;">
    <b>Observaciones del turno:</b>
    <div style="height: 36px; border-bottom: 1px dotted #94a3b8;"></div>
  </div>

  <div class="signatures">
    <div class="sig-line">Firma Operario de Planta</div>
    <div class="sig-line">Firma Supervisor / Cierre de Turno</div>
  </div>
</body>
</html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 350);
}

export default function MicroCost({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const location = useLocation();
  const navigate = useNavigate();
  const rawView = location.pathname === '/cost' ? 'tablero' : location.pathname.split('/')[2] || 'tablero';
  const view = rawView === 'simulador' ? 'recetas' : rawView;

  const [recipes, setRecipes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [productionOrders, setProductionOrders] = useState([]);

  const [recipeTab, setRecipeTab] = useState('catalogo');
  const [recipeName, setRecipeName] = useState('');
  const [wastePercentage, setWastePercentage] = useState(5);
  const [baseYieldKg, setBaseYieldKg] = useState('');
  const [shelfLifeDays, setShelfLifeDays] = useState(15);
  const [wasteTolerancePct, setWasteTolerancePct] = useState(3);
  const [bomItems, setBomItems] = useState([]);
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [expandedRecipeId, setExpandedRecipeId] = useState(null);

  const [tandaRecipeId, setTandaRecipeId] = useState('');
  const [tandaTargetKg, setTandaTargetKg] = useState('');
  const [tandaNotes, setTandaNotes] = useState('');
  const [tandaShortages, setTandaShortages] = useState([]);
  const [isEmitting, setIsEmitting] = useState(false);

  const [selectedOrderForClose, setSelectedOrderForClose] = useState(null);
  const [closeActualKg, setCloseActualKg] = useState('');
  const [closePhysicalWasteKg, setClosePhysicalWasteKg] = useState('0');
  const [closeNotes, setCloseNotes] = useState('');
  const [isClosing, setIsClosing] = useState(false);

  const [simulation, setSimulation] = useState(null);
  const [simQuantity, setSimQuantity] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const [formError, setFormError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const canAccess = hasModuleAccess(role, 'recipes_production');
  const canCreate = can(role, 'create');

  const searchInputRef = useRef(null);

  const fetchBaseData = () => {
    if (!canAccess) return;
    cost.getRecipes().then((res) => setRecipes(res.data.recipes || [])).catch(() => {});
    cost.getIngredients().then((res) => setIngredients(res.data.ingredients || [])).catch(() => {});
    cost.getProductionOrders().then((res) => setProductionOrders(res.data.orders || [])).catch(() => {});
  };

  useEffect(() => {
    fetchBaseData();
  }, [canAccess]);

  useEffect(() => {
    if (savedMsg) {
      const t = setTimeout(() => setSavedMsg(''), 5500);
      return () => clearTimeout(t);
    }
  }, [savedMsg]);

  const filteredSearchIngredients = useMemo(() => {
    if (!ingredientSearch.trim()) return [];
    const term = ingredientSearch.toLowerCase();
    return ingredients
      .filter(
        (ing) =>
          (ing.name?.toLowerCase().includes(term) || ing.sku?.toLowerCase().includes(term)) &&
          !bomItems.some((b) => b.ingredient_id === ing.id)
      )
      .slice(0, 8);
  }, [ingredientSearch, ingredients, bomItems]);

  const addIngredientToBom = (ing) => {
    const baseU = normalizeUnit(ing.unit || 'kg');
    setBomItems([
      ...bomItems,
      {
        ingredient_id: ing.id,
        name: ing.name,
        base_unit: baseU,
        unit: baseU,
        unit_cost: Number(ing.cost_per_unit || 0),
        quantity: 1,
      },
    ]);
    setIngredientSearch('');
    setIsSearchOpen(false);
  };

  const updateBomItem = (index, field, value) => {
    const updated = [...bomItems];
    updated[index] = { ...updated[index], [field]: value };
    setBomItems(updated);
  };

  const removeBomItem = (index) => {
    setBomItems(bomItems.filter((_, idx) => idx !== index));
  };

  const theoreticalBomSummary = useMemo(() => {
    let totalMassKg = 0;
    let baseCost = 0;

    bomItems.forEach((item) => {
      const q = parseFloat(item.quantity) || 0;
      const qtyInBase = convertUnitQty(q, item.unit, item.base_unit || item.unit);
      const c = parseFloat(item.unit_cost) || 0;
      const mass = toMassKg(q, item.unit);
      if (mass !== null) totalMassKg += mass;
      baseCost += qtyInBase * c;
    });

    const explicitYield = parseFloat(baseYieldKg);
    const effectiveYield = !Number.isNaN(explicitYield) && explicitYield > 0 ? explicitYield : totalMassKg;

    const wastePct = parseFloat(wastePercentage) || 0;
    const wasteImpact = baseCost * (wastePct / 100);
    const totalCost = baseCost + wasteImpact;
    const costPerKg = effectiveYield > 0 ? totalCost / effectiveYield : 0;

    return {
      totalWeight: round4(effectiveYield),
      baseCost: round2(baseCost),
      wasteImpact: round2(wasteImpact),
      totalCost: round2(totalCost),
      costPerKg: round2(costPerKg),
    };
  }, [bomItems, wastePercentage, baseYieldKg]);

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (!canCreate) return;
    setFormError('');

    if (!recipeName.trim()) {
      setFormError('Ingresa el nombre oficial de la receta.');
      return;
    }
    if (bomItems.length === 0) {
      setFormError('La fórmula debe contener al menos un insumo en el BOM.');
      return;
    }
    if (bomItems.some((i) => !i.quantity || parseFloat(i.quantity) <= 0)) {
      setFormError('Digita una cantidad neta válida para cada insumo de la receta.');
      return;
    }

    try {
      const payload = {
        name: recipeName.trim(),
        waste_percentage: parseFloat(wastePercentage) || 0,
        base_yield_kg: parseFloat(baseYieldKg) > 0 ? parseFloat(baseYieldKg) : undefined,
        shelf_life_days: parseInt(shelfLifeDays, 10) || 15,
        waste_tolerance_pct: parseFloat(wasteTolerancePct) >= 0 ? parseFloat(wasteTolerancePct) : 3,
        ingredients: bomItems.map((item) => ({
          ingredient_id: item.ingredient_id,
          quantity: parseFloat(item.quantity),
          unit: item.unit,
          unit_cost: item.unit_cost,
        })),
      };

      const res = await cost.createRecipe(payload);
      setRecipes([res.data.recipe, ...recipes]);
      setRecipeName('');
      setWastePercentage(5);
      setBaseYieldKg('');
      setShelfLifeDays(15);
      setWasteTolerancePct(3);
      setBomItems([]);
      setSavedMsg(`Receta «${res.data.recipe.name}» formulada y guardada con éxito.`);
    } catch (err) {
      const errMsg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err.response?.data?.message;
      setFormError(errMsg || 'Error al guardar la receta en el servidor.');
    }
  };

  const selectedTandaRecipe = useMemo(() => {
    return recipes.find((r) => r.id === parseInt(tandaRecipeId, 10));
  }, [tandaRecipeId, recipes]);

  const explodedTandaBom = useMemo(() => {
    if (!selectedTandaRecipe || !tandaTargetKg || parseFloat(tandaTargetKg) <= 0) return null;
    const target = parseFloat(tandaTargetKg);
    const fallbackSum = (selectedTandaRecipe.ingredients || []).reduce(
      (acc, i) => acc + (parseFloat(i.pivot?.quantity) || 0),
      0
    );
    const baseYield = parseFloat(selectedTandaRecipe.base_yield_kg) > 0
      ? parseFloat(selectedTandaRecipe.base_yield_kg)
      : Math.max(fallbackSum, 0.001);
    const scaleFactor = target / baseYield;

    const items = (selectedTandaRecipe.ingredients || []).map((ing) => {
      const pivotQty = parseFloat(ing.pivot?.quantity) || 0;
      const pivotUnit = ing.pivot?.unit || ing.unit;
      const qtyInBase = convertUnitQty(pivotQty, pivotUnit, ing.unit);
      const scaledQty = round4(qtyInBase * scaleFactor);
      const unitCost = parseFloat(ing.pivot?.unit_cost || ing.cost_per_unit || 0);
      const subtotal = round2(scaledQty * unitCost);
      const availableApt = parseFloat(
        ingredients.find((x) => x.id === ing.id)?.available_stock ?? 0
      );

      return {
        ingredient_id: ing.id,
        name: ing.name,
        unit: ing.unit,
        theoretical_quantity: scaledQty,
        unit_cost: unitCost,
        subtotal,
        available_apt: round4(availableApt),
        has_stock: availableApt >= scaledQty,
      };
    });

    const baseCost = items.reduce((acc, i) => acc + i.subtotal, 0);
    const wasteVal = baseCost * ((parseFloat(selectedTandaRecipe.waste_percentage) || 0) / 100);
    const totalCost = baseCost + wasteVal;
    const missingAny = items.some((i) => !i.has_stock);

    return {
      items,
      scaleFactor: round2(scaleFactor),
      baseCost: round2(baseCost),
      wasteVal: round2(wasteVal),
      totalCost: round2(totalCost),
      costPerKg: round2(totalCost / target),
      missingAny,
    };
  }, [selectedTandaRecipe, tandaTargetKg, ingredients]);

  const handleEmitProductionOrder = async () => {
    if (!selectedTandaRecipe || !tandaTargetKg) return;
    setIsEmitting(true);
    setFormError('');
    setTandaShortages([]);
    try {
      const res = await cost.createProductionOrder({
        recipe_id: selectedTandaRecipe.id,
        target_quantity: parseFloat(tandaTargetKg),
        notes: tandaNotes.trim() || undefined,
      });

      const newOrder = res.data.order;
      setProductionOrders([newOrder, ...productionOrders]);
      setTandaRecipeId('');
      setTandaTargetKg('');
      setTandaNotes('');
      setSavedMsg(res.data.message || `Tanda ${newOrder.order_code} iniciada y descontada a WIP.`);

      fetchBaseData();
      printProductionOrder(newOrder);
    } catch (err) {
      if (Array.isArray(err.response?.data?.shortages)) {
        setTandaShortages(err.response.data.shortages);
      }
      setFormError(err.response?.data?.message || 'Error al iniciar la orden de producción.');
    } finally {
      setIsEmitting(false);
    }
  };

  const activeOrdersForClose = useMemo(() => {
    return productionOrders.filter((o) => o.status === 'in_progress');
  }, [productionOrders]);

  const completedOrders = useMemo(() => {
    return productionOrders.filter((o) => o.status === 'completed');
  }, [productionOrders]);

  const totalPhysicalWasteKg = useMemo(() => {
    return round2(
      completedOrders.reduce((acc, o) => acc + (parseFloat(o.physical_waste_kg) || 0), 0)
    );
  }, [completedOrders]);

  const handleSelectOrderToClose = (order) => {
    setSelectedOrderForClose(order);
    setCloseActualKg(order.target_quantity || '');
    setClosePhysicalWasteKg('0');
    setCloseNotes('');
    setFormError('');
  };

  const wipCloseSummary = useMemo(() => {
    if (!selectedOrderForClose) {
      return { rows: [], inputTotalKg: 0, totalRealCost: 0 };
    }

    const lotConsumptions = selectedOrderForClose.lot_consumptions || [];
    let rows = [];
    let inputTotalKg = 0;
    let totalRealCost = 0;

    if (lotConsumptions.length > 0) {
      rows = lotConsumptions.map((c) => {
        const qty = parseFloat(c.quantity_used) || 0;
        const unit = c.ingredient?.unit || 'kg';
        const cost = parseFloat(c.unit_cost) || 0;
        const subtotal = round2(qty * cost);
        const mass = toMassKg(qty, unit);
        if (mass !== null) inputTotalKg += mass;
        totalRealCost += subtotal;
        return {
          key: `lc-${c.id}`,
          batch_code: c.raw_batch?.batch_code || 'Lote FEFO',
          name: c.ingredient?.name || 'Insumo',
          quantity: round4(qty),
          unit,
          unit_cost: cost,
          subtotal,
        };
      });
    } else {
      rows = (selectedOrderForClose.bom_snapshot || []).map((s, idx) => {
        const qty = parseFloat(s.theoretical_quantity) || 0;
        const unit = s.unit || 'kg';
        const cost = parseFloat(s.unit_cost) || 0;
        const subtotal = round2(qty * cost);
        const mass = toMassKg(qty, unit);
        if (mass !== null) inputTotalKg += mass;
        totalRealCost += subtotal;
        return {
          key: `snap-${idx}`,
          batch_code: 'Estimado BOM',
          name: s.name || 'Insumo',
          quantity: round4(qty),
          unit,
          unit_cost: cost,
          subtotal,
        };
      });
    }

    if (inputTotalKg <= 0) {
      inputTotalKg = parseFloat(selectedOrderForClose.target_quantity) || 0;
    }

    return {
      rows,
      inputTotalKg: round4(inputTotalKg),
      totalRealCost: round2(totalRealCost),
    };
  }, [selectedOrderForClose]);

  const massBalancePreview = useMemo(() => {
    const inputKg = wipCloseSummary.inputTotalKg;
    const totalCost = wipCloseSummary.totalRealCost;
    const actualKg = parseFloat(closeActualKg) || 0;
    const physicalWasteKg = Math.max(0, parseFloat(closePhysicalWasteKg) || 0);
    const maxAllowedKg = round4(inputKg * 1.15);
    const exceedsMax = inputKg > 0 && (actualKg + physicalWasteKg) > maxAllowedKg;
    const invisibleWasteKg = Math.max(0, round4(inputKg - actualKg - physicalWasteKg));
    const yieldPct = inputKg > 0 ? round2((actualKg / inputKg) * 100) : 0;
    const realUnitCost = actualKg > 0 ? round2(totalCost / actualKg) : 0;

    return {
      inputKg,
      totalCost,
      actualKg,
      physicalWasteKg,
      maxAllowedKg,
      exceedsMax,
      invisibleWasteKg,
      yieldPct,
      realUnitCost,
    };
  }, [wipCloseSummary, closeActualKg, closePhysicalWasteKg]);

  const handleExecuteCloseProduction = async () => {
    if (!selectedOrderForClose) return;
    const actual = parseFloat(closeActualKg);
    const physWaste = parseFloat(closePhysicalWasteKg);

    if (Number.isNaN(actual) || actual <= 0) {
      setFormError('Digita una cantidad válida de Producto Terminado obtenido (> 0).');
      return;
    }
    if (Number.isNaN(physWaste) || physWaste < 0) {
      setFormError('Digita una Merma Física válida (>= 0 kg).');
      return;
    }
    if (massBalancePreview.exceedsMax) {
      setFormError(`Balance de masas excedido: Producto Terminado + Merma Física supera el máximo de ${massBalancePreview.maxAllowedKg} kg (115% del WIP ingresado).`);
      return;
    }

    setIsClosing(true);
    setFormError('');
    try {
      const payload = {
        actual_quantity: actual,
        physical_waste_kg: physWaste,
        notes: closeNotes.trim() || undefined,
      };

      const res = await cost.closeProductionOrder(selectedOrderForClose.id, payload);
      const updatedOrder = res.data.order;

      setProductionOrders(productionOrders.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
      setSelectedOrderForClose(null);
      setCloseActualKg('');
      setClosePhysicalWasteKg('0');
      setCloseNotes('');
      setSavedMsg(res.data.message);

      fetchBaseData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error al ejecutar el cierre por balance de masas.');
    } finally {
      setIsClosing(false);
    }
  };

  const handleSimulate = async (recipeOverride = null, qtyOverride = null) => {
    const targetRecipe = recipeOverride || selectedRecipe;
    const targetQty = qtyOverride || simQuantity;
    if (!targetRecipe || !targetQty) return;
    setFormError('');
    try {
      const res = await cost.simulateScale({
        recipe_id: targetRecipe.id,
        quantity_kg: parseFloat(targetQty),
      });
      setSimulation(res.data);
    } catch (err) {
      setFormError(err.response?.data?.message || 'No se pudo simular la escala.');
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center p-8 bg-mm-surface rounded-2xl border border-mm-border max-w-md mx-4">
          <div className="text-5xl mb-4 text-mm-dark-surface"><AppIcon name="lock-fill" aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-2">No tienes permisos para acceder al módulo de Producción.</p>
        </div>
      </div>
    );
  }

  const meta = VIEW_META[view] || VIEW_META.tablero;
  const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-mm-border text-sm focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary outline-none bg-mm-surface transition-all';
  const labelClass = 'text-xs uppercase tracking-wider text-mm-text-muted mb-1 block font-semibold';

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-mm-text tracking-tight">{meta.title}</h1>
          <p className="text-xs sm:text-sm text-mm-text-muted">{meta.desc}</p>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <TechBadge label={meta.badge} color={meta.color} />
        </div>
      </div>

      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-start gap-2 animate-slide-up">
          <AppIcon name="exclamation-octagon-fill" className="text-lg shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 min-w-0">
            <p className="font-semibold">{formError}</p>
            {tandaShortages.length > 0 && (
              <ul className="text-xs list-disc pl-4 space-y-0.5">
                {tandaShortages.map((s) => (
                  <li key={s.ingredient_id} className="tabular-nums">
                    <strong>{s.name}</strong>: requiere {s.required} {s.unit}, disponible apto {s.available} {s.unit} (faltan <strong>{s.missing} {s.unit}</strong>)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {savedMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-sm flex items-center gap-2 animate-slide-up">
          <AppIcon name="check-circle-fill" className="text-lg text-emerald-600 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{savedMsg}</span>
        </div>
      )}

      {view === 'tablero' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FreshCard title="Recetas Formuladas" value={recipes.length} subtitle="Fórmulas con BOM" icon="clipboard-data" color="plum" />
            <FreshCard title="Tandas Activas (WIP)" value={activeOrdersForClose.length} subtitle="En proceso en cocina" icon="fire" color="terracotta" />
            <FreshCard title="Tandas Cerradas" value={completedOrders.length} subtitle="Balance de masas aplicado" icon="check2-all" color="plum" />
            <FreshCard title="Merma Física (OP)" value={`${totalPhysicalWasteKg} kg`} subtitle="Desperdicio físico registrado" icon="scale" color="slate" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold flex items-center gap-2">
                  <AppIcon name="clock-history" className="text-amber-500" /> Tandas en Proceso WIP ({activeOrdersForClose.length})
                </h2>
                <button
                  onClick={() => navigate('/cost/tandas')}
                  className="text-xs font-bold text-mm-primary hover:text-mm-primary-hover flex items-center gap-1 cursor-pointer"
                >
                  <AppIcon name="plus-circle" /> Nueva Tanda WIP
                </button>
              </div>

              <div className="space-y-3">
                {activeOrdersForClose.map((order) => (
                  <div key={order.id} className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-mono font-bold text-mm-text bg-mm-surface px-2 py-0.5 rounded border border-mm-border">
                          {order.order_code}
                        </span>
                        <p className="font-bold text-mm-text text-sm mt-1 truncate">{order.recipe?.name}</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 tabular-nums shrink-0">
                        Meta: {order.target_quantity} {order.target_unit}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/60 text-xs">
                      <span className="text-mm-text-secondary tabular-nums">Valor WIP Descontado: {formatCOP(order.theoretical_cost)}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => printProductionOrder(order)}
                          className="px-2.5 py-1 rounded-lg bg-mm-surface border border-mm-border text-mm-text-secondary font-semibold hover:bg-mm-bg flex items-center gap-1 cursor-pointer"
                        >
                          <AppIcon name="printer" /> Hoja Ruta
                        </button>
                        <button
                          onClick={() => {
                            handleSelectOrderToClose(order);
                            navigate('/cost/cierre');
                          }}
                          className="px-3 py-1 rounded-lg bg-mm-primary text-white font-bold hover:bg-mm-primary-hover flex items-center gap-1 cursor-pointer"
                        >
                          <AppIcon name="check2" /> Cerrar Tanda
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {activeOrdersForClose.length === 0 && (
                  <p className="text-sm text-mm-text-muted text-center py-6">No hay tandas WIP activas en este momento.</p>
                )}
              </div>
            </div>

            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold flex items-center gap-2">
                  <AppIcon name="egg-fried" className="text-mm-primary" /> Catálogo Rápido de Recetas
                </h2>
                <button
                  onClick={() => navigate('/cost/recetas')}
                  className="text-xs font-bold text-mm-primary hover:text-mm-primary-hover flex items-center gap-1 cursor-pointer"
                >
                  <AppIcon name="sliders" /> Ver Todas / Simular
                </button>
              </div>

              <div className="space-y-2.5">
                {recipes.slice(0, 4).map((recipe) => (
                  <div key={recipe.id} className="p-3.5 rounded-xl border border-mm-border bg-mm-bg/60 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-mm-text text-sm truncate">{recipe.name}</p>
                      <p className="text-xs text-mm-text-muted tabular-nums">
                        Base: {recipe.base_yield_kg || 1} kg · Vida útil: {recipe.shelf_life_days || 15}d · Merma: {recipe.waste_percentage}%
                      </p>
                    </div>
                    <span className="text-xs num-clean font-bold bg-mm-primary/10 text-mm-primary px-2.5 py-1 rounded-lg border border-mm-primary/25 whitespace-nowrap shrink-0">
                      {formatCOP(recipe.total_cost || 0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'recetas' && (
        <div className="space-y-5">
          <div className="inline-flex flex-wrap rounded-xl bg-mm-bg p-1 border border-mm-border text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => setRecipeTab('catalogo')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                recipeTab === 'catalogo' ? 'bg-mm-primary text-white' : 'text-mm-text-secondary hover:text-mm-text'
              }`}
            >
              <AppIcon name="egg-fried" size={14} />
              Formulación & Catálogo BOM
            </button>
            <button
              type="button"
              onClick={() => setRecipeTab('simulador')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                recipeTab === 'simulador' ? 'bg-mm-primary text-white' : 'text-mm-text-secondary hover:text-mm-text'
              }`}
            >
              <AppIcon name="calculator" size={14} />
              Simulador de Escala & Margen
            </button>
          </div>

          {recipeTab === 'catalogo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-mm-surface rounded-xl border border-mm-border p-5 md:p-6 space-y-5">
                <div className="border-b border-mm-border pb-3">
                  <h2 className="text-base font-bold text-mm-text flex items-center gap-2">
                    <AppIcon name="pencil-square" className="text-mm-primary" /> Formulación de la Receta (BOM)
                  </h2>
                  <p className="text-xs text-mm-text-muted">
                    Estructura matemática con unidades controladas, rendimiento base, vida útil del lote PT y tolerancia de merma.
                  </p>
                </div>

                <form onSubmit={handleSaveRecipe} className="space-y-4">
                  <div>
                    <label className={labelClass}>Nombre de la Receta / Producto</label>
                    <input
                      type="text"
                      value={recipeName}
                      onChange={(e) => setRecipeName(e.target.value)}
                      placeholder="Ej: Chorizo Artesanal de Cerdo"
                      className={inputClass}
                      disabled={!canCreate}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className={labelClass}>Rendimiento Base (kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={baseYieldKg}
                        onChange={(e) => setBaseYieldKg(e.target.value)}
                        placeholder={theoreticalBomSummary.totalWeight > 0 ? String(theoreticalBomSummary.totalWeight) : 'Auto'}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Vida Útil PT (días)</label>
                      <input
                        type="number"
                        min="1"
                        max="3650"
                        value={shelfLifeDays}
                        onChange={(e) => setShelfLifeDays(e.target.value)}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tolerancia Merma (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={wasteTolerancePct}
                        onChange={(e) => setWasteTolerancePct(e.target.value)}
                        className={inputClass}
                        disabled={!canCreate}
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className={labelClass}>Buscador Predictivo de Insumos</label>
                    <div className="relative">
                      <AppIcon name="search" className="absolute left-3.5 top-3 text-mm-text-muted text-sm" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={ingredientSearch}
                        onChange={(e) => {
                          setIngredientSearch(e.target.value);
                          setIsSearchOpen(true);
                        }}
                        onFocus={() => setIsSearchOpen(true)}
                        placeholder="Escribe el nombre o SKU del insumo (ej: Cebolla, Pollo, SKU-001)..."
                        className={`${inputClass} pl-10`}
                        disabled={!canCreate}
                      />
                    </div>

                    {isSearchOpen && filteredSearchIngredients.length > 0 && (
                      <div className="absolute z-20 left-0 right-0 mt-1 bg-mm-surface border border-mm-border rounded-xl shadow-lg overflow-hidden divide-y divide-mm-border/60 animate-slide-up">
                        {filteredSearchIngredients.map((ing) => (
                          <button
                            type="button"
                            key={ing.id}
                            onClick={() => addIngredientToBom(ing)}
                            className="w-full text-left px-4 py-2.5 hover:bg-mm-primary/5 transition-colors flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-mm-text truncate">
                                {ing.sku ? <span className="font-mono text-mm-text-muted mr-1.5">[{ing.sku}]</span> : null}
                                {ing.name}
                              </span>
                              <span className="text-[10px] text-mm-text-muted uppercase num-clean block">
                                Unidad base: {ing.unit} · Stock apto: {round4(ing.available_stock ?? 0)} {ing.unit}
                              </span>
                            </div>
                            <span className="num-clean font-bold text-mm-primary bg-mm-primary/10 px-2 py-0.5 rounded shrink-0">
                              {formatUnitCOP(ing.cost_per_unit, ing.unit)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className={labelClass}>Insumos en la Fórmula ({bomItems.length})</label>
                      <span className="text-[11px] text-mm-text-muted">Unidad controlada por tipo</span>
                    </div>

                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {bomItems.map((item, index) => {
                        const qtyInBase = convertUnitQty(item.quantity, item.unit, item.base_unit);
                        const lineSubtotal = qtyInBase * (parseFloat(item.unit_cost) || 0);
                        const unitOptions = compatibleUnitsFor(item.base_unit);

                        return (
                          <div key={item.ingredient_id} className="p-3 rounded-xl bg-mm-bg border border-mm-border space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-mm-text truncate">{item.name}</span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] num-clean text-mm-text-muted font-medium">
                                  {formatUnitCOP(item.unit_cost, item.base_unit)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeBomItem(index)}
                                  className="text-mm-text-muted hover:text-rose-600 transition-colors p-1 cursor-pointer"
                                  title="Remover insumo"
                                >
                                  <AppIcon name="trash3" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-12 gap-2 items-center">
                              <div className="col-span-5">
                                <label className="text-[10px] text-mm-text-muted uppercase font-semibold block mb-0.5">Cantidad Neta</label>
                                <input
                                  type="number"
                                  step="0.001"
                                  min="0.001"
                                  value={item.quantity}
                                  onChange={(e) => updateBomItem(index, 'quantity', e.target.value)}
                                  placeholder="0.00"
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-mm-border text-xs num-clean font-bold bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                                />
                              </div>
                              <div className="col-span-3">
                                <label className="text-[10px] text-mm-text-muted uppercase font-semibold block mb-0.5">Unidad</label>
                                <select
                                  value={item.unit}
                                  onChange={(e) => updateBomItem(index, 'unit', e.target.value)}
                                  className="w-full px-2 py-1.5 rounded-lg border border-mm-border text-xs font-semibold bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                                >
                                  {unitOptions.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="col-span-4 text-right">
                                <label className="text-[10px] text-mm-text-muted uppercase font-semibold block mb-0.5">Subtotal</label>
                                <span className="text-xs num-clean font-bold text-mm-text">
                                  {formatCOP(lineSubtotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {bomItems.length === 0 && (
                        <div className="p-6 border border-dashed border-mm-border bg-mm-bg/60 rounded-xl text-center text-xs text-mm-text-muted">
                          Usa el buscador predictivo arriba para agregar los insumos de esta receta.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-mm-border space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className={labelClass}>% Merma Técnica Esperada</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={wastePercentage}
                            onChange={(e) => setWastePercentage(e.target.value)}
                            className={`${inputClass} font-bold num-clean`}
                          />
                          <span className="text-sm font-bold text-mm-text-muted">%</span>
                        </div>
                      </div>

                      <div className="bg-mm-primary/5 border border-mm-primary/25 p-3 rounded-xl text-right num-clean">
                        <p className="text-[10px] uppercase font-bold text-mm-primary tracking-wider">Costo Teórico / kg</p>
                        <p className="text-xl font-bold text-mm-text num-clean">
                          {formatCOP(theoreticalBomSummary.costPerKg)} / kg
                        </p>
                        <p className="text-[10px] text-mm-text-muted">
                          Rend. Base: {theoreticalBomSummary.totalWeight} kg · Total: {formatCOP(theoreticalBomSummary.totalCost)}
                        </p>
                      </div>
                    </div>

                    {canCreate && (
                      <button
                        type="submit"
                        className="w-full py-3 rounded-lg bg-mm-primary text-white font-bold text-sm hover:bg-mm-primary-hover transition-all flex items-center justify-center gap-2 cursor-pointer btn-press"
                      >
                        <AppIcon name="save2" /> Guardar Formulación de Receta (BOM)
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold">
                      Catálogo de Recetas ({recipes.length})
                    </h2>
                    <span className="text-[11px] text-mm-text-muted font-medium">BOM Estándar</span>
                  </div>

                  <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
                    {recipes.map((recipe) => {
                      const check = recipe.stock_check;
                      const enough = check?.sufficient;
                      const isExpanded = expandedRecipeId === recipe.id;

                      return (
                        <div key={recipe.id} className="p-4 rounded-xl border border-mm-border bg-mm-bg/40 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-bold text-mm-text text-base truncate">{recipe.name}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-xs num-clean font-bold bg-mm-primary/10 text-mm-primary px-2 py-0.5 rounded border border-mm-primary/25">
                                  {formatCOP(recipe.total_cost || 0)}
                                </span>
                                <span className="text-[11px] text-mm-text-muted tabular-nums">
                                  Rend. Base: {recipe.base_yield_kg || 1} kg · Vida: {recipe.shelf_life_days || 15}d · Tol: {recipe.waste_tolerance_pct || 3}%
                                </span>
                              </div>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${enough ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                              {enough ? 'Con stock' : 'Faltan insumos'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedRecipeId(isExpanded ? null : recipe.id)}
                              className="text-xs font-semibold text-mm-text-secondary hover:text-mm-text flex items-center gap-1 py-1 px-2.5 rounded-lg bg-mm-surface border border-mm-border hover:bg-slate-50 transition-all cursor-pointer"
                            >
                              <AppIcon name={isExpanded ? 'chevron-up' : 'chevron-down'} />
                              {isExpanded ? 'Ocultar BOM' : 'Ver Insumos (BOM)'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRecipe(recipe);
                                const suggestedQty = String(Math.max(100, Math.round(parseFloat(recipe.base_yield_kg) || 100)));
                                setSimQuantity(suggestedQty);
                                setRecipeTab('simulador');
                                handleSimulate(recipe, suggestedQty);
                              }}
                              className="text-xs font-bold text-mm-primary bg-mm-primary/10 hover:bg-mm-primary/15 border border-mm-primary/25 py-1 px-2.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                            >
                              <AppIcon name="calculator" size={12} />
                              Simular Escala
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="mt-2 p-3 bg-mm-surface rounded-lg border border-mm-border text-xs animate-slide-up space-y-2 overflow-x-auto">
                              <p className="font-bold text-mm-text text-[10px] uppercase tracking-wider">
                                Estructura de Insumos (BOM)
                              </p>
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="border-b border-mm-border text-[10px] text-mm-text-muted uppercase">
                                    <th className="pb-1">Insumo</th>
                                    <th className="pb-1">Cant.</th>
                                    <th className="pb-1">Costo Base</th>
                                    <th className="pb-1 text-right">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-mm-border/60">
                                  {(recipe.ingredients || []).map((ing) => {
                                    const q = parseFloat(ing.pivot?.quantity) || 0;
                                    const u = ing.pivot?.unit || ing.unit;
                                    const qtyInBase = convertUnitQty(q, u, ing.unit);
                                    const c = parseFloat(ing.pivot?.unit_cost || ing.cost_per_unit || 0);
                                    return (
                                      <tr key={ing.id} className="text-mm-text-secondary num-clean">
                                        <td className="py-1 font-medium">{ing.name}</td>
                                        <td className="py-1">{q} {u}</td>
                                        <td className="py-1 text-[11px]">{formatUnitCOP(c, ing.unit)}</td>
                                        <td className="py-1 font-bold text-right">{formatCOP(qtyInBase * c)}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                              <div className="pt-1.5 border-t border-mm-border flex justify-between items-center text-[11px] num-clean">
                                <span className="text-mm-text-muted">Merma técnica ({recipe.waste_percentage}%)</span>
                                <span className="font-bold text-mm-text">Total: {formatCOP(recipe.total_cost || 0, true)}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {recipeTab === 'simulador' && (
            <div className="max-w-4xl bg-mm-surface rounded-xl border border-mm-border p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold">Simulador de Escala de Cocina</h2>
                <button
                  type="button"
                  onClick={() => setRecipeTab('catalogo')}
                  className="text-xs font-bold text-mm-primary hover:text-mm-primary-hover cursor-pointer"
                >
                  ← Volver al Catálogo BOM
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Receta Base</label>
                    <select
                      value={selectedRecipe?.id || ''}
                      onChange={(e) => {
                        const r = recipes.find((x) => x.id === parseInt(e.target.value, 10));
                        setSelectedRecipe(r || null);
                        setSimulation(null);
                      }}
                      className={inputClass}
                    >
                      <option value="">Seleccionar receta...</option>
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (Base: {r.base_yield_kg || 1} kg)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Cantidad Objetivo (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={simQuantity}
                      onChange={(e) => { setSimQuantity(e.target.value); setSimulation(null); }}
                      placeholder="Ej: 100"
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSimulate()}
                  disabled={!selectedRecipe || !simQuantity}
                  className="w-full bg-mm-primary hover:bg-mm-primary-hover disabled:opacity-40 text-white py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer btn-press"
                >
                  <AppIcon name="calculator-fill" /> SIMULAR ESCALA Y COSTOS
                </button>

                {simulation && (
                  <div className="bg-mm-dark-surface rounded-2xl p-5 text-white border border-mm-sidebar-mid animate-slide-up space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs uppercase tracking-wider text-emerald-200 font-bold">
                        Resultado de Simulación ({simulation.recipe_name})
                      </h3>
                      <span className="text-xs num-clean font-bold text-white bg-mm-primary px-3 py-1 rounded-lg">
                        Lote Objetivo: {simulation.target_quantity_kg} kg
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm num-clean">
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10 min-w-0">
                        <span className="text-white/65 text-xs block mb-1">Costo Total Lote:</span>
                        <p className="font-bold text-white text-base break-words">{formatCOP(simulation.total_cost)}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10 min-w-0">
                        <span className="text-white/65 text-xs block mb-1">Costo Unitario / kg:</span>
                        <p className="font-bold text-emerald-300 text-base break-words">{formatUnitCOP(simulation.cost_per_kg, 'kg')}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10 min-w-0">
                        <span className="text-white/65 text-xs block mb-1">Costo de Merma:</span>
                        <p className="font-bold text-amber-300 text-base break-words">{formatCOP(simulation.total_waste_cost)}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/10 min-w-0">
                        <span className="text-white/65 text-xs block mb-1">Precio Sugerido (+30%):</span>
                        <p className="font-bold text-emerald-300 text-base break-words">{formatCOP(simulation.selling_price)}</p>
                      </div>
                    </div>

                    <div className="bg-white/5 rounded-xl p-3 border border-white/10 space-y-2">
                      <p className="text-xs uppercase tracking-wider font-bold text-emerald-200">
                        Impacto de Insumos en la Tanda Simulada (Lotes Aptos FEFO)
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[10px] text-white/60 uppercase tracking-wider">
                              <th className="pb-2">Insumo</th>
                              <th className="pb-2">Requerido</th>
                              <th className="pb-2">Costo Unit.</th>
                              <th className="pb-2">Impacto Total</th>
                              <th className="pb-2">% Costo</th>
                              <th className="pb-2">Stock Apto</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 num-clean">
                            {(simulation.ingredients || []).map((ing) => {
                              const total = Number(simulation.total_cost) || 1;
                              const pct = ((Number(ing.scaled_cost) / total) * 100).toFixed(1);
                              return (
                                <tr key={ing.ingredient_id} className="text-white/85">
                                  <td className="py-2.5 font-semibold text-white">{ing.name}</td>
                                  <td className="py-2.5 font-semibold">{ing.scaled_quantity} {ing.unit}</td>
                                  <td className="py-2.5 text-white/75">{formatUnitCOP(ing.unit_cost, ing.unit)}</td>
                                  <td className="py-2.5 font-bold text-emerald-300">{formatCOP(ing.scaled_cost)}</td>
                                  <td className="py-2.5 font-bold text-white">{pct}%</td>
                                  <td className="py-2.5">
                                    {ing.has_stock ? (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded">
                                        <AppIcon name="check-circle-fill" className="text-xs" /> {ing.available_in_stock} {ing.unit}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300 bg-rose-500/15 px-2 py-0.5 rounded">
                                        <AppIcon name="x-circle-fill" className="text-xs" /> Falta ({ing.available_in_stock} {ing.unit})
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'tandas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-mm-surface rounded-xl border border-mm-border p-5 md:p-6 space-y-5">
            <div className="border-b border-mm-border pb-3">
              <h2 className="text-base font-bold text-mm-text flex items-center gap-2">
                <AppIcon name="printer" className="text-mm-primary" /> Iniciar Tanda (Tránsito Inmediato a WIP)
              </h2>
              <p className="text-xs text-mm-text-muted">
                Al iniciar la tanda, el sistema valida el stock apto FEFO (sin vencidos ni cuarentena), descuenta las materias primas a Inventario en Proceso (WIP) e imprime la hoja de ruta para planta.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Receta a Producir</label>
                <select
                  value={tandaRecipeId}
                  onChange={(e) => { setTandaRecipeId(e.target.value); setTandaShortages([]); setFormError(''); }}
                  className={inputClass}
                >
                  <option value="">Selecciona una receta del catálogo...</option>
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Base: {r.base_yield_kg || 1} kg · Merma: {r.waste_percentage}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Meta de Producción del Turno (kg)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={tandaTargetKg}
                  onChange={(e) => { setTandaTargetKg(e.target.value); setTandaShortages([]); }}
                  placeholder="Ej: 100"
                  className={`${inputClass} text-base font-bold num-clean`}
                />
              </div>

              <div>
                <label className={labelClass}>Instrucciones Operativas / Notas de Turno (Opcional)</label>
                <textarea
                  rows="2"
                  value={tandaNotes}
                  onChange={(e) => setTandaNotes(e.target.value)}
                  placeholder="Ej: Procesar en línea #1. Empacar y enviar a cava de producto terminado."
                  className={inputClass}
                />
              </div>

              {explodedTandaBom && (
                <div className="bg-mm-bg rounded-2xl p-4 border border-mm-border space-y-3 animate-slide-up">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-mm-text-secondary num-clean">
                      Descuento WIP para {tandaTargetKg} kg
                    </h3>
                    <span className="text-xs num-clean font-bold text-mm-text">
                      Valor Teórico: {formatCOP(explodedTandaBom.totalCost)}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-mm-border text-[10px] text-mm-text-muted uppercase">
                          <th className="pb-1.5">Insumo</th>
                          <th className="pb-1.5">Requerido WIP</th>
                          <th className="pb-1.5">Apto en Bodega</th>
                          <th className="pb-1.5 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-mm-border/70">
                        {explodedTandaBom.items.map((it) => (
                          <tr key={it.ingredient_id} className="text-mm-text">
                            <td className="py-2 font-semibold">{it.name}</td>
                            <td className="py-2 num-clean font-bold">
                              {it.theoretical_quantity} {it.unit}
                            </td>
                            <td className="py-2 num-clean">
                              <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                                it.has_stock ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {it.available_apt} {it.unit} {!it.has_stock ? '(Insuficiente)' : ''}
                              </span>
                            </td>
                            <td className="py-2 num-clean text-right font-semibold">{formatCOP(it.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleEmitProductionOrder}
                      disabled={isEmitting}
                      className="w-full py-3.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer btn-press"
                    >
                      <AppIcon name="printer-fill" className="text-lg" />
                      {isEmitting ? 'Validando FEFO y Descontando a WIP...' : 'Iniciar Tanda, Descontar WIP e Imprimir Hoja de Ruta'}
                    </button>
                    <p className="text-[11px] text-mm-text-muted text-center mt-2">
                      La materia prima pasará a Inventario en Proceso (WIP) sin contacto con pantallas durante la operación física.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
              <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold flex items-center gap-2">
                <AppIcon name="journal-text" /> Órdenes de Producción ({productionOrders.length})
              </h2>

              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {productionOrders.map((order) => (
                  <div key={order.id} className="p-3.5 rounded-xl border border-mm-border bg-mm-bg/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-mm-text bg-mm-surface border border-mm-border px-2 py-0.5 rounded">
                        {order.order_code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${order.status === 'in_progress' ? 'bg-amber-50 border border-amber-200 text-amber-800' : 'bg-emerald-50 border border-emerald-200 text-emerald-800'}`}>
                        {order.status === 'in_progress' ? 'En Proceso (WIP)' : 'Cerrada'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-mm-text truncate">{order.recipe?.name}</p>
                        <p className="text-mm-text-muted tabular-nums">
                          Meta: {order.target_quantity} {order.target_unit}
                          {order.status === 'completed' && order.actual_quantity != null
                            ? ` · PT: ${order.actual_quantity} kg · Merma Fís: ${order.physical_waste_kg ?? 0} kg`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => printProductionOrder(order)}
                        className="p-1.5 rounded-lg text-mm-text-secondary bg-mm-surface hover:bg-slate-50 border border-mm-border shrink-0 cursor-pointer"
                        title="Reimprimir hoja de ruta WIP"
                      >
                        <AppIcon name="printer" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'cierre' && (
        <div className="space-y-5">
          {!selectedOrderForClose ? (
            <div className="bg-mm-surface rounded-xl border border-mm-border p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-mm-text flex items-center gap-2">
                  <AppIcon name="check2-square" className="text-mm-primary" /> Selecciona una Tanda WIP para Cierre de Turno
                </h2>
                <p className="text-xs text-mm-text-muted">
                  La materia prima ya fue descontada a WIP al iniciar la tanda. Registra aquí únicamente el Producto Terminado obtenido y la Merma Física pesada en báscula.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrdersForClose.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => handleSelectOrderToClose(order)}
                    className="p-4 rounded-xl border border-mm-border hover:border-mm-primary bg-mm-surface cursor-pointer transition-all space-y-3 card-hover"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-mm-dark-surface text-white px-2.5 py-0.5 rounded-md">
                        {order.order_code}
                      </span>
                      <span className="text-xs font-bold text-amber-700 flex items-center gap-1 shrink-0">
                        <AppIcon name="hourglass-split" /> En Proceso WIP
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="font-bold text-mm-text text-base truncate">{order.recipe?.name}</p>
                      <p className="text-xs text-mm-text-muted tabular-nums">Meta Planificada: {order.target_quantity} {order.target_unit}</p>
                      <p className="text-xs text-mm-text-muted tabular-nums">Costo WIP Asignado: {formatCOP(order.theoretical_cost)}</p>
                    </div>

                    <div className="pt-2 border-t border-mm-border flex justify-between items-center text-xs">
                      <span className="text-mm-text-muted tabular-nums">Inicio: {(order.started_at || order.created_at)?.slice(0, 10)}</span>
                      <span className="font-bold text-mm-primary flex items-center gap-1">
                        Cerrar por Balance <AppIcon name="arrow-right" />
                      </span>
                    </div>
                  </div>
                ))}
                {activeOrdersForClose.length === 0 && (
                  <p className="text-sm text-mm-text-muted col-span-full text-center py-10">
                    No hay tandas WIP pendientes de cierre en este momento. Inicia una nueva tanda en «Nueva Tanda».
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-mm-surface rounded-2xl border border-mm-border p-5 md:p-6 space-y-5 animate-slide-up">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mm-border pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-mono font-bold bg-mm-dark-surface text-white px-3 py-1 rounded-lg">
                      {selectedOrderForClose.order_code}
                    </span>
                    <h2 className="text-xl font-bold text-mm-text">
                      Cierre por Balance de Masas: {selectedOrderForClose.recipe?.name}
                    </h2>
                  </div>
                  <p className="text-xs text-mm-text-muted mt-1">
                    Las materias primas indicadas abajo ya salieron a WIP. Registra únicamente los pesos reales de salida.
                  </p>
                </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrderForClose(null)}
                    className="px-3.5 py-1.5 rounded-lg border border-mm-border bg-mm-bg text-xs font-semibold text-mm-text-secondary hover:bg-mm-surface-hover cursor-pointer shrink-0"
                  >
                    <AppIcon name="x-lg" className="mr-1" /> Cancelar Cierre
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs uppercase tracking-wider font-bold text-mm-text-secondary flex items-center gap-2">
                      <AppIcon name="layers-half" className="text-mm-primary" /> Genealogía WIP Descontada (Solo Lectura)
                    </h3>
                    <div className="text-xs num-clean font-bold text-mm-text-secondary bg-mm-bg px-3 py-1 rounded-lg border border-mm-border">
                      Entrada WIP Total: {wipCloseSummary.inputTotalKg} kg · Costo WIP: {formatCOP(wipCloseSummary.totalRealCost)}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-mm-border">
                    <table className="w-full text-left text-xs md:text-sm">
                      <thead>
                        <tr className="border-b border-mm-border text-[11px] font-bold uppercase text-mm-text-muted bg-mm-bg">
                          <th className="py-2.5 px-3">Lote Origen (FEFO)</th>
                          <th className="py-2.5 px-3">Insumo Descontado</th>
                          <th className="py-2.5 px-3">Cantidad WIP</th>
                          <th className="py-2.5 px-3">Costo Unitario Lote</th>
                          <th className="py-2.5 px-3 text-right">Subtotal WIP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-mm-border/60 num-clean">
                        {wipCloseSummary.rows.map((r) => (
                          <tr key={r.key} className="hover:bg-mm-bg/60">
                            <td className="py-2.5 px-3 font-mono font-bold text-mm-text">{r.batch_code}</td>
                            <td className="py-2.5 px-3 font-semibold text-mm-text">{r.name}</td>
                            <td className="py-2.5 px-3 font-medium text-mm-text-secondary">{r.quantity} {r.unit}</td>
                            <td className="py-2.5 px-3 font-medium text-mm-text-secondary">{formatUnitCOP(r.unit_cost, r.unit)}</td>
                            <td className="py-2.5 px-3 font-bold text-right text-mm-text">{formatCOP(r.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-mm-bg border border-mm-border">
                  <div>
                    <label className="text-xs uppercase font-bold text-mm-text block mb-1.5">
                      1. Producto Terminado Obtenido (kg) *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={closeActualKg}
                        onChange={(e) => setCloseActualKg(e.target.value)}
                        placeholder="Ej: 92.5"
                        className="w-full px-4 py-2.5 rounded-lg border border-mm-border num-clean font-bold text-xl text-mm-text bg-mm-surface outline-none focus:ring-2 focus:ring-mm-primary/20 focus:border-mm-primary"
                      />
                      <span className="text-sm font-bold text-mm-text-secondary shrink-0">kg PT</span>
                    </div>
                    <p className="text-[11px] text-mm-text-muted mt-1">
                      Se dará de alta como nuevo lote de Producto Terminado para despachos.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-rose-800 block mb-1.5">
                      2. Merma Física Recolectada en Báscula (kg) *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={closePhysicalWasteKg}
                        onChange={(e) => setClosePhysicalWasteKg(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-4 py-2.5 rounded-lg border border-rose-200 num-clean font-bold text-xl text-rose-900 bg-mm-surface outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                      />
                      <span className="text-sm font-bold text-rose-700 shrink-0">kg Merma</span>
                    </div>
                    <p className="text-[11px] text-mm-text-muted mt-1">
                      Recortes, huesos o desperdicio tangible pesado en caneca al final del turno.
                    </p>
                  </div>
                </div>

                <div className={`rounded-xl p-4 border ${
                  massBalancePreview.exceedsMax
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-mm-dark-surface border-mm-sidebar-mid text-white'
                }`}>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 num-clean">
                    <div className="min-w-0">
                      <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/60'}`}>
                        Entrada WIP Total
                      </p>
                      <p className="text-lg font-bold num-clean">{massBalancePreview.inputKg} kg</p>
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/60'}`}>
                        Merma Invisible (Cocción)
                      </p>
                      <p className={`text-lg font-bold num-clean ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-amber-300'}`}>
                        {massBalancePreview.invisibleWasteKg} kg
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/60'}`}>
                        Rendimiento Real
                      </p>
                      <p className={`text-lg font-bold num-clean ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-sky-300'}`}>
                        {massBalancePreview.yieldPct}%
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className={`text-[10px] uppercase tracking-wider ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-white/60'}`}>
                        Costo Unitario PT Real
                      </p>
                      <p className={`text-lg font-bold num-clean break-words ${massBalancePreview.exceedsMax ? 'text-rose-700' : 'text-emerald-300'}`}>
                        {formatCOP(massBalancePreview.realUnitCost)} / kg
                      </p>
                    </div>
                  </div>
                {massBalancePreview.exceedsMax && (
                  <p className="text-xs font-bold text-rose-700 mt-3 pt-2 border-t border-rose-200">
                    La suma Producto Terminado + Merma Física ({round4(massBalancePreview.actualKg + massBalancePreview.physicalWasteKg)} kg) supera el límite del 115% ({massBalancePreview.maxAllowedKg} kg) respecto al WIP ingresado. Verifica las básculas antes de guardar.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Observaciones del Cierre de Turno (Opcional)</label>
                <input
                  type="text"
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  placeholder="Ej: Cocción completada en tiempo óptimo. Desposte limpio sin incidentes."
                  className={inputClass}
                />
              </div>

              <div className="pt-3 border-t border-mm-border">
                <button
                  type="button"
                  onClick={handleExecuteCloseProduction}
                  disabled={isClosing || massBalancePreview.exceedsMax}
                  className="w-full py-3.5 rounded-lg bg-mm-primary hover:bg-mm-primary-hover text-white font-bold text-base transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer btn-press"
                >
                  <AppIcon name="shield-check" className="text-xl" />
                  {isClosing ? 'Registrando Balance de Masas...' : 'Confirmar Cierre y Balance de Masas'}
                </button>
                <p className="text-center text-[11px] text-mm-text-muted mt-2">
                  Da de alta el lote de Producto Terminado al stock de despachos, registra la pérdida económica y calcula la merma invisible.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'insumos' && (
        <div className="bg-mm-surface rounded-xl border border-mm-border p-5 space-y-4">
          <h2 className="text-xs uppercase tracking-[0.16em] text-mm-text-muted font-bold">
            Disponibilidad de Insumos por Receta (Check FEFO)
          </h2>
          <div className="space-y-3">
            {recipes.map((recipe) => {
              const check = recipe.stock_check;
              const enough = check?.sufficient;
              return (
                <div key={recipe.id} className="p-4 rounded-xl border border-mm-border bg-mm-bg/50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-mm-text truncate">{recipe.name}</p>
                      <p className="text-xs text-mm-text-muted tabular-nums">
                        Rendimiento Base: {recipe.base_yield_kg || 1} kg · Merma: {recipe.waste_percentage}%
                      </p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border shrink-0 ${enough ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                      {check?.label || (enough ? 'Suficiente' : 'Insuficiente')}
                    </span>
                  </div>
                  {!enough && check?.missing?.length > 0 && (
                    <ul className="text-[11px] text-rose-700 space-y-0.5 pt-1 tabular-nums">
                      {check.missing.map((m) => (
                        <li key={m.ingredient_id}>• {m.name}: falta <b>{m.missing_quantity} {m.unit}</b> (hay {m.available} disponibles aptos)</li>
                      ))}
                    </ul>
                  )}
                  {enough && (
                    <p className="text-[11px] text-emerald-700 font-medium">Todos los insumos cuentan con existencias aptas suficientes en bodega.</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
