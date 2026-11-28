import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomNumpad } from '@/components/CustomNumpad';
import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import { colors, executiveShadow, radius, softShadow, spacing } from '@/constants/theme';
import {
  warehouseService,
  type AuditBatch,
  type AuditNature,
  type AuditPlan,
  type AuditReason,
  type AuditZone,
  type UnlistedItem,
} from '@/services/warehouse.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function WarehouseAuditScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ nature?: string }>();

  const activeNature: AuditNature =
    params.nature === 'PRODUCTO_TERMINADO' ? 'PRODUCTO_TERMINADO' : 'INSUMO';

  const [zones, setZones] = useState<AuditZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('');
  const [auditPlan, setAuditPlan] = useState<AuditPlan | null>(null);
  const [unlistedItems, setUnlistedItems] = useState<UnlistedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [expandedProductIds, setExpandedProductIds] = useState<Record<number, boolean>>({});

  const [weighTarget, setWeighTarget] = useState<{
    productId: number;
    productName: string;
    unit: string;
    tareApplicable: boolean;
    defaultTarePerCrate: number;
    batch: AuditBatch;
  } | null>(null);
  const [weighActiveField, setWeighActiveField] = useState<'gross' | 'crates'>('gross');
  const [grossInput, setGrossInput] = useState('');
  const [cratesInput, setCratesInput] = useState('0');
  const [showWeighModal, setShowWeighModal] = useState(false);

  const [countTarget, setCountTarget] = useState<{
    productId: number;
    productName: string;
    unit: string;
    batch: AuditBatch;
  } | null>(null);
  const [countInput, setCountInput] = useState('');
  const [showCountModal, setShowCountModal] = useState(false);

  const [pendingDiscrepancy, setPendingDiscrepancy] = useState<{
    productId: number;
    productName: string;
    batchId: number;
    batchCode: string;
    unit: string;
    expectedQty: number;
    physicalQty: number;
    difference: number;
    isWeightMode: boolean;
  } | null>(null);
  const [showJustificationModal, setShowJustificationModal] = useState(false);

  const [showUnlistedModal, setShowUnlistedModal] = useState(false);
  const [unlistedIngredientId, setUnlistedIngredientId] = useState<number | null>(null);
  const [unlistedBatch, setUnlistedBatch] = useState('');
  const [unlistedExpiration, setUnlistedExpiration] = useState('');
  const [unlistedQty, setUnlistedQty] = useState('');
  const [unlistedUnit, setUnlistedUnit] = useState('kg');
  const [unlistedActiveField, setUnlistedActiveField] = useState<'qty' | null>(null);

  const applyPlanExpansion = useCallback((plan: AuditPlan) => {
    setAuditPlan(plan);
    const initialExpanded: Record<number, boolean> = {};
    plan.products.forEach((p, idx) => {
      initialExpanded[p.id] = idx === 0;
    });
    setExpandedProductIds(initialExpanded);
    if (plan.products.length > 0) {
      setUnlistedIngredientId(plan.products[0].id);
      setUnlistedUnit(plan.products[0].unit);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const z = await warehouseService.getAuditZones(activeNature);
      setZones(z);
      if (z.length > 0) {
        const defaultZoneId = z[0].id;
        setSelectedZoneId(defaultZoneId);
        const plan = await warehouseService.getAuditPlan(defaultZoneId, activeNature);
        applyPlanExpansion(plan);
      } else {
        setSelectedZoneId('');
        setAuditPlan({
          zone_id: '',
          zone_name: 'Sin zonas activas',
          nature: activeNature,
          status: 'EMPTY',
          products: [],
        });
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeNature, applyPlanExpansion]);

  const handleSelectZone = useCallback(
    async (zoneId: string) => {
      setSelectedZoneId(zoneId);
      setLoading(true);
      setError(null);
      try {
        const plan = await warehouseService.getAuditPlan(zoneId, activeNature);
        applyPlanExpansion(plan);
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [activeNature, applyPlanExpansion],
  );

  useEffect(() => {
    let active = true;
    warehouseService
      .getAuditZones(activeNature)
      .then((z) => {
        if (!active) return null;
        setError(null);
        setZones(z);
        if (z.length > 0) {
          const defaultZoneId = z[0].id;
          setSelectedZoneId(defaultZoneId);
          return warehouseService.getAuditPlan(defaultZoneId, activeNature);
        }
        setSelectedZoneId('');
        setAuditPlan({
          zone_id: '',
          zone_name: 'Sin zonas activas',
          nature: activeNature,
          status: 'EMPTY',
          products: [],
        });
        return null;
      })
      .then((plan) => {
        if (!active || !plan) return;
        applyPlanExpansion(plan);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeNature, applyPlanExpansion]);

  const toggleExpand = (productId: number) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
    }
    setExpandedProductIds((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleConfirmBatch = async (productId: number, batch: AuditBatch) => {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }

    try {
      await warehouseService.confirmBatch(batch.id);
      setAuditPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              batches: p.batches.map((b) => {
                if (b.id !== batch.id) return b;
                return {
                  ...b,
                  status: 'CONFIRMED',
                  physical_quantity: b.expected_quantity,
                  discrepancy_reason: null,
                };
              }),
            };
          }),
        };
      });
    } catch (err) {
      Alert.alert('Error al Confirmar Lote', getApiErrorMessage(err));
    }
  };

  const handleOpenWeighModal = (productId: number, productName: string, unit: string, batch: AuditBatch) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setWeighTarget({
      productId,
      productName,
      unit,
      tareApplicable: isScaleMode,
      defaultTarePerCrate: 1.8,
      batch,
    });
    setGrossInput(String(batch.physical_quantity || batch.expected_quantity));
    setCratesInput('0');
    setWeighActiveField('gross');
    setShowWeighModal(true);
  };

  const handleConfirmWeighing = () => {
    if (!weighTarget) return;
    setShowWeighModal(false);

    const gross = parseFloat(grossInput) || 0;
    const crates = parseInt(cratesInput, 10) || 0;
    const tarePerCrate = weighTarget.tareApplicable ? weighTarget.defaultTarePerCrate : 0;
    const totalTare = Math.round(crates * tarePerCrate * 10) / 10;
    const calculatedNet = Math.max(0, Math.round((gross - totalTare) * 10) / 10);
    const expected = weighTarget.batch.expected_quantity;

    if (Math.abs(calculatedNet - expected) < 0.0001) {
      void handleConfirmBatch(weighTarget.productId, weighTarget.batch);
      setWeighTarget(null);
      return;
    }

    setPendingDiscrepancy({
      productId: weighTarget.productId,
      productName: weighTarget.productName,
      batchId: weighTarget.batch.id,
      batchCode: weighTarget.batch.batch_code,
      unit: weighTarget.unit,
      expectedQty: expected,
      physicalQty: calculatedNet,
      difference: Math.round((calculatedNet - expected) * 100) / 100,
      isWeightMode: true,
    });
    setShowJustificationModal(true);
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
    }
  };

  const handleOpenCountModal = (productId: number, productName: string, unit: string, batch: AuditBatch) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setCountTarget({
      productId,
      productName,
      unit,
      batch,
    });
    setCountInput(String(batch.physical_quantity || batch.expected_quantity));
    setShowCountModal(true);
  };

  const handleConfirmCounting = (val: string) => {
    if (!countTarget) return;
    setShowCountModal(false);

    const physical = parseFloat(val) || 0;
    const expected = countTarget.batch.expected_quantity;

    if (Math.abs(physical - expected) < 0.0001) {
      void handleConfirmBatch(countTarget.productId, countTarget.batch);
      setCountTarget(null);
      return;
    }

    setPendingDiscrepancy({
      productId: countTarget.productId,
      productName: countTarget.productName,
      batchId: countTarget.batch.id,
      batchCode: countTarget.batch.batch_code,
      unit: countTarget.unit,
      expectedQty: expected,
      physicalQty: physical,
      difference: Math.round((physical - expected) * 100) / 100,
      isWeightMode: false,
    });
    setShowJustificationModal(true);
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
    }
  };

  const handleSaveDiscrepancyReason = async (reason: AuditReason) => {
    if (!pendingDiscrepancy) return;
    const { productId, batchId, physicalQty, isWeightMode } = pendingDiscrepancy;

    setShowJustificationModal(false);
    setSubmitting(true);

    try {
      const res = await warehouseService.adjustBatch({
        batchId,
        physicalQuantity: physicalQty,
        reason,
        notes: `Auditoría móvil (${isWeightMode ? 'Modo Báscula' : 'Modo Conteo'}) en zona ${selectedZoneId || 'General'}`,
      });

      try {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
      }

      setAuditPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          products: prev.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              batches: p.batches.map((b) => {
                if (b.id !== batchId) return b;
                return {
                  ...b,
                  status: 'DISCREPANCY',
                  physical_quantity: physicalQty,
                  discrepancy_reason: reason,
                };
              }),
            };
          }),
        };
      });

      if (res.approval_created) {
        Alert.alert(
          '⚠️ Solicitud de Aprobación Creada',
          res.message || 'El descuadre supera $50.000 COP y fue enviado al Administrador.',
        );
      } else {
        Alert.alert('Ajuste Registrado', res.message);
      }
    } catch (err) {
      Alert.alert('Error al Ajustar Lote', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
      setPendingDiscrepancy(null);
      setWeighTarget(null);
      setCountTarget(null);
    }
  };

  const handleSaveUnlisted = async () => {
    const qty = parseFloat(unlistedQty);
    if (!unlistedIngredientId || !unlistedBatch.trim() || isNaN(qty) || qty <= 0) {
      Alert.alert('Atención', 'Selecciona el producto, digita el código de lote y la cantidad física (> 0).');
      return;
    }

    const selectedProduct = auditPlan?.products.find((p) => p.id === unlistedIngredientId);
    setSubmitting(true);

    try {
      const res = await warehouseService.registerUnlisted({
        ingredientId: unlistedIngredientId,
        batchCode: unlistedBatch.trim(),
        physicalQuantity: qty,
        storageZone: selectedZoneId || undefined,
        expirationDate: unlistedExpiration.trim() || undefined,
      });

      setUnlistedItems((prev) => [
        ...prev,
        {
          id: res.batch?.id ?? `unlisted-${Date.now()}`,
          product_name: selectedProduct?.name ?? res.batch?.ingredient?.name ?? 'Producto',
          batch_code: unlistedBatch.trim(),
          physical_quantity: qty,
          unit: selectedProduct?.unit ?? unlistedUnit,
          found_at: new Date().toISOString(),
        },
      ]);

      setShowUnlistedModal(false);
      setUnlistedBatch('');
      setUnlistedExpiration('');
      setUnlistedQty('');

      Alert.alert('Sobrante Registrado en MySQL', res.message);
      if (selectedZoneId) {
        void handleSelectZone(selectedZoneId);
      }
    } catch (err) {
      Alert.alert('Error al Registrar Sobrante', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalizeZone = () => {
    if (!selectedZoneId) {
      router.back();
      return;
    }

    Alert.alert(
      'Finalizar Auditoría de Zona',
      `¿Deseas consolidar el inventario de ${auditPlan?.zone_name}? Las diferencias mayores a $50.000 COP quedaron enviadas para aprobación del Administrador.`,
      [
        { text: 'Seguir auditando', style: 'cancel' },
        {
          text: 'Finalizar y Consolidar',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              const res = await warehouseService.finalizeZone(selectedZoneId);
              Alert.alert('Zona Finalizada', res.message, [
                { text: 'Volver al Hub', onPress: () => router.back() },
              ]);
            } catch (err) {
              Alert.alert('Error al Finalizar Zona', getApiErrorMessage(err));
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  const allBatches = auditPlan?.products.flatMap((p) => p.batches) ?? [];
  const totalBatches = allBatches.length;
  const confirmedBatches = allBatches.filter((b) => b.status === 'CONFIRMED').length;
  const discrepancyBatches = allBatches.filter((b) => b.status === 'DISCREPANCY').length;
  const auditedCount = confirmedBatches + discrepancyBatches;
  const progressPercent = totalBatches > 0 ? Math.round((auditedCount / totalBatches) * 100) : 0;

  const isScaleMode = activeNature === 'INSUMO';

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={isScaleMode ? colors.success : colors.primary} size="large" />
        <Text style={styles.loadingText}>
          {isScaleMode ? 'Cargando Libreta de Báscula (Insumos)...' : 'Cargando Checklist de Almacén (PT)...'}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color={colors.executiveDeep} name="arrow-back" size={22} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {isScaleMode ? 'Auditoría: Insumos / MP' : 'Auditoría: Producto Terminado'}
          </Text>
          <Text style={styles.headerSub}>
            {isScaleMode ? 'Modo Báscula & Tara' : 'Modo Conteo Cerrado'} · {auditPlan?.zone_name}
          </Text>
        </View>
        <View
          style={[
            styles.natureModeBadge,
            isScaleMode ? styles.natureBadgeScale : styles.natureBadgeCount,
          ]}
        >
          <Text
            style={[
              styles.natureModeBadgeText,
              isScaleMode ? styles.natureBadgeScaleText : styles.natureBadgeCountText,
            ]}
          >
            {isScaleMode ? 'BÁSCULA' : 'CONTEO'}
          </Text>
        </View>
      </View>

      <View style={styles.zoneSelectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {zones.map((z) => {
            const isSelected = z.id === selectedZoneId;
            return (
              <Pressable
                key={z.id}
                onPress={() => {
                  handleSelectZone(z.id);
                }}
                style={[
                  styles.zonePill,
                  isSelected && (isScaleMode ? styles.zonePillActiveScale : styles.zonePillActiveCount),
                ]}
              >
                <Text style={[styles.zonePillText, isSelected && styles.zonePillTextActive]}>
                  {z.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.statusBar}>
        <View style={styles.statusBarRow}>
          <Text style={styles.statusProgressText}>
            Lotes conciliados: {auditedCount} / {totalBatches} ({progressPercent}%)
          </Text>
          <View style={styles.countersRow}>
            <View style={styles.counterChipGreen}>
              <Text style={styles.counterChipGreenText}>{confirmedBatches} Conformes</Text>
            </View>
            {discrepancyBatches > 0 && (
              <View style={styles.counterChipRed}>
                <Text style={styles.counterChipRedText}>{discrepancyBatches} Descuadres</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: isScaleMode ? colors.success : colors.primary,
              },
            ]}
          >
            <ExecutiveGradient variant={isScaleMode ? 'success' : 'progress'} />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={styles.diffAlertBox}>
            <Text style={styles.diffAlertNumber}>Sin conexión con el servidor</Text>
            <Text style={styles.diffAlertText}>{error}</Text>
            <Pressable
              onPress={() => {
                void loadInitialData();
              }}
              style={[styles.confirmBatchBtn, { height: 40, marginTop: 8 }]}
            >
              <Text style={styles.confirmBatchBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        <View
          style={[
            styles.modeNoticeBanner,
            isScaleMode ? styles.modeNoticeScale : styles.modeNoticeCount,
          ]}
        >
          <Ionicons
            color={isScaleMode ? '#047857' : colors.primary}
            name={isScaleMode ? 'scale' : 'cube'}
            size={22}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.modeNoticeTitle, { color: isScaleMode ? '#047857' : colors.primary }]}>
              {isScaleMode
                ? 'INTERFAZ DE INSUMOS: MODO BÁSCULA ACTIVO'
                : 'INTERFAZ DE PRODUCTO TERMINADO: MODO CONTEO ACTIVO'}
            </Text>
            <Text style={styles.modeNoticeDesc}>
              {isScaleMode
                ? 'Todo se rige por Peso Neto (Kg/Litros). Cero paquetes o unidades sueltas.'
                : 'Checklist de almacén en cantidades cerradas (Cajas, Pacas). Cero báscula o tara.'}
            </Text>
          </View>
        </View>

        {auditPlan && auditPlan.products.length === 0 && !error ? (
          <View style={styles.productMasterCard}>
            <View style={{ padding: spacing.lg, alignItems: 'center', gap: 6 }}>
              <Ionicons color={colors.success} name="checkmark-done-circle-outline" size={38} />
              <Text style={styles.productName}>Sin lotes activos en esta categoría</Text>
              <Text style={styles.modeNoticeDesc}>
                No hay lotes con stock disponible para auditar en MySQL en esta zona.
              </Text>
            </View>
          </View>
        ) : null}

        {auditPlan?.products.map((product) => {
          const isExpanded = !!expandedProductIds[product.id];
          const totalExpected = product.batches.reduce((sum, b) => sum + b.expected_quantity, 0);
          const totalPhysical = product.batches.reduce(
            (sum, b) => sum + (b.status === 'PENDING' ? b.expected_quantity : b.physical_quantity),
            0
          );
          const hasDiscrepancy = product.batches.some((b) => b.status === 'DISCREPANCY');
          const allConfirmed =
            product.batches.length > 0 && product.batches.every((b) => b.status === 'CONFIRMED');
          const productZoneLabel =
            product.batches[0]?.storage_zone || auditPlan.zone_name || 'Bodega';
          const modeLower = String(product.measurement_mode ?? '').trim().toLowerCase();
          const isProductWeight = modeLower ? modeLower === 'weight' : isScaleMode;

          return (
            <View key={product.id} style={styles.productMasterCard}>
              <Pressable onPress={() => toggleExpand(product.id)} style={styles.productMasterHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.productTitleRow}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <View style={styles.skuBadge}>
                      <Text style={styles.skuBadgeText}>{product.sku || '—'}</Text>
                    </View>
                  </View>

                  <Text style={styles.locationLabel}>{productZoneLabel}</Text>

                  <View style={styles.masterStockRow}>
                    <Text style={styles.masterExpectedText}>
                      Sistema:{' '}
                      <Text style={{ color: colors.text, fontWeight: '800' }}>
                        {totalExpected} {product.unit}
                      </Text>
                    </Text>

                    {allConfirmed && (
                      <View style={styles.badgeSuccess}>
                        <Text style={styles.badgeSuccessText}>CONCILIADO</Text>
                      </View>
                    )}
                    {hasDiscrepancy && (
                      <View style={styles.badgeWarning}>
                        <Text style={styles.badgeWarningText}>
                          DIFERENCIA ({totalPhysical - totalExpected} {product.unit})
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.expandChevronBox}>
                  <Ionicons
                    color={colors.textMuted}
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={24}
                  />
                </View>
              </Pressable>

              {isExpanded && (
                <View style={styles.batchesDetailContainer}>
                  <Text style={styles.batchesDetailTitle}>
                    LOTES ACTIVOS EN ZONA ({product.batches.length})
                  </Text>

                  {product.batches.map((batch) => {
                    const isConfirmed = batch.status === 'CONFIRMED';
                    const isDiscrepant = batch.status === 'DISCREPANCY';
                    const diff = Math.round((batch.physical_quantity - batch.expected_quantity) * 100) / 100;

                    return (
                      <View
                        key={batch.id}
                        style={[
                          styles.batchRowCard,
                          isConfirmed && styles.batchRowConfirmed,
                          isDiscrepant && styles.batchRowDiscrepant,
                        ]}
                      >
                        <View style={styles.batchInfoCol}>
                          <View style={styles.batchCodeRow}>
                            <Text style={styles.batchCodeText}>{batch.batch_code}</Text>
                            <Text style={styles.batchExpiryText}>
                              Vence: {batch.expiration_date ?? 'N/A'}
                            </Text>
                          </View>

                          <View style={styles.quantitiesRow}>
                            <Text style={styles.batchExpectedQty}>
                              Esperado:{' '}
                              <Text style={{ color: colors.text, fontWeight: '800' }}>
                                {batch.expected_quantity} {product.unit}
                              </Text>
                            </Text>

                            {isDiscrepant ? (
                              <Text style={styles.batchPhysicalDiff}>
                                Físico: {batch.physical_quantity} {product.unit} ({diff > 0 ? `+${diff}` : diff})
                              </Text>
                            ) : null}
                          </View>

                          {isDiscrepant && batch.discrepancy_reason ? (
                            <View style={styles.discrepancyReasonBadge}>
                              <Text style={styles.discrepancyReasonText}>
                                Motivo: {batch.discrepancy_reason}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <View style={styles.batchActionsRow}>
                          <Pressable
                            onPress={() => void handleConfirmBatch(product.id, batch)}
                            style={({ pressed }) => [
                              styles.confirmBatchBtn,
                              isConfirmed && styles.confirmBatchBtnActive,
                              pressed && { transform: [{ scale: 0.97 }] },
                            ]}
                          >
                            <Ionicons
                              color={isConfirmed ? '#FFFFFF' : '#047857'}
                              name="checkmark-circle"
                              size={20}
                            />
                            <Text
                              style={[
                                styles.confirmBatchBtnText,
                                isConfirmed && styles.confirmBatchBtnTextActive,
                              ]}
                            >
                              {isConfirmed
                                ? 'Confirmado'
                                : isProductWeight
                                ? 'Peso Coincide'
                                : 'Conteo Coincide'}
                            </Text>
                          </Pressable>

                          {isProductWeight ? (
                            <Pressable
                              onPress={() =>
                                handleOpenWeighModal(product.id, product.name, product.unit, batch)
                              }
                              style={({ pressed }) => [
                                styles.discrepancyBtnScale,
                                isDiscrepant && styles.discrepancyBtnActive,
                                pressed && { transform: [{ scale: 0.97 }] },
                              ]}
                            >
                              <Ionicons
                                color={isDiscrepant ? colors.dangerDark : '#B45309'}
                                name="scale-outline"
                                size={18}
                              />
                              <Text
                                style={[
                                  styles.discrepancyBtnText,
                                  { color: '#B45309' },
                                  isDiscrepant && styles.discrepancyBtnTextActive,
                                ]}
                              >
                                {isDiscrepant ? 'Re-pesaje' : 'Pesar Báscula'}
                              </Text>
                            </Pressable>
                          ) : (
                            <Pressable
                              onPress={() =>
                                handleOpenCountModal(product.id, product.name, product.unit, batch)
                              }
                              style={({ pressed }) => [
                                styles.discrepancyBtnCount,
                                isDiscrepant && styles.discrepancyBtnActive,
                                pressed && { transform: [{ scale: 0.97 }] },
                              ]}
                            >
                              <Ionicons
                                color={isDiscrepant ? colors.dangerDark : colors.primary}
                                name="keypad-outline"
                                size={18}
                              />
                              <Text
                                style={[
                                  styles.discrepancyBtnText,
                                  { color: colors.primary },
                                  isDiscrepant && styles.discrepancyBtnTextActive,
                                ]}
                              >
                                {isDiscrepant ? 'Corregir' : `Digitar ${product.unit}`}
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {unlistedItems.length > 0 && (
          <View style={styles.unlistedSection}>
            <View style={styles.unlistedSectionHeader}>
              <Ionicons color={colors.primary} name="cube-outline" size={20} />
              <Text style={styles.unlistedSectionTitle}>
                Productos Sobrantes Registrados ({unlistedItems.length})
              </Text>
            </View>

            {unlistedItems.map((item) => (
              <View key={String(item.id)} style={styles.unlistedItemCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.unlistedItemName}>{item.product_name}</Text>
                  <Text style={styles.unlistedItemSub}>
                    Lote: {item.batch_code} · {item.physical_quantity} {item.unit}
                  </Text>
                </View>
                <View style={styles.unlistedFoundBadge}>
                  <Text style={styles.unlistedFoundText}>SOBRANTE</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {auditPlan && auditPlan.products.length > 0 ? (
          <Pressable
            onPress={() => {
              const firstProd = auditPlan.products[0];
              if (firstProd) {
                setUnlistedIngredientId(firstProd.id);
                setUnlistedUnit(firstProd.unit);
              }
              setShowUnlistedModal(true);
            }}
            style={styles.unlistedTriggerBtn}
          >
            <Ionicons color={colors.primary} name="add-circle-outline" size={22} />
            <Text style={styles.unlistedTriggerBtnText}>
              + Registrar Producto No Listado / Sobrante
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          disabled={submitting}
          onPress={handleFinalizeZone}
          style={({ pressed }) => [
            styles.finalizeZoneBtn,
            pressed && { opacity: 0.92, transform: [{ translateY: 2 }] },
          ]}
        >
          <ExecutiveGradient variant="bright" />
          <Ionicons color="#FFFFFF" name="shield-checkmark" size={24} />
          <Text style={styles.finalizeZoneBtnText}>
            Finalizar y Consolidar Auditoría de Zona
          </Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowWeighModal(false)}
        transparent
        visible={showWeighModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.weighModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.weighModalTitle}>Libreta de Báscula (Pesaje)</Text>
                <Text style={styles.weighModalSub}>
                  {weighTarget?.productName} ({weighTarget?.batch.batch_code})
                </Text>
              </View>
              <Pressable onPress={() => setShowWeighModal(false)} style={styles.closeModalCircle}>
                <Ionicons color={colors.textSecondary} name="close" size={20} />
              </Pressable>
            </View>

            <View style={styles.weighInputsRow}>
              <Pressable
                onPress={() => setWeighActiveField('gross')}
                style={[
                  styles.weighBoxInput,
                  weighActiveField === 'gross' && styles.weighBoxInputActive,
                ]}
              >
                <Text style={styles.weighBoxLabel}>Peso Báscula (Bruto)</Text>
                <Text style={styles.weighBoxValue}>
                  {grossInput ? `${grossInput} ${weighTarget?.unit}` : '0.0'}
                </Text>
              </Pressable>

              {weighTarget?.tareApplicable && (
                <Pressable
                  onPress={() => setWeighActiveField('crates')}
                  style={[
                    styles.weighBoxInput,
                    weighActiveField === 'crates' && styles.weighBoxInputActive,
                  ]}
                >
                  <Text style={styles.weighBoxLabel}>[ Canastillas Plásticas ]</Text>
                  <Text style={styles.weighBoxValue}>{cratesInput} can.</Text>
                </Pressable>
              )}
            </View>

            {(() => {
              const gross = parseFloat(grossInput) || 0;
              const crates = parseInt(cratesInput, 10) || 0;
              const tarePerCrate = weighTarget?.tareApplicable ? (weighTarget?.defaultTarePerCrate ?? 1.8) : 0;
              const totalTare = Math.round(crates * tarePerCrate * 10) / 10;
              const net = Math.max(0, Math.round((gross - totalTare) * 10) / 10);

              return (
                <View style={styles.netLiveBox}>
                  <View>
                    <Text style={styles.netLiveLabel}>PESO NETO CALCULADO</Text>
                    <Text style={styles.netLiveVal}>
                      {net.toFixed(1)} {weighTarget?.unit}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.tareDeductionLive}>
                      Tara: -{totalTare.toFixed(1)} {weighTarget?.unit}
                    </Text>
                    <Text style={styles.expectedLive}>
                      Sistema: {weighTarget?.batch.expected_quantity} {weighTarget?.unit}
                    </Text>
                  </View>
                </View>
              );
            })()}

            <CustomNumpad
              allowDecimal={weighActiveField === 'gross'}
              confirmColor={colors.success}
              confirmLabel="Confirmar Pesaje"
              onCancel={() => setShowWeighModal(false)}
              onChange={(val) => {
                if (weighActiveField === 'gross') {
                  setGrossInput(val);
                } else {
                  setCratesInput(val);
                }
              }}
              onConfirm={handleConfirmWeighing}
              subtitle={
                weighActiveField === 'gross'
                  ? 'Captura el peso registrado en la báscula de piso'
                  : `Tara de ${weighTarget?.defaultTarePerCrate} kg por canastilla plástica`
              }
              title={
                weighActiveField === 'gross'
                  ? 'Peso Bruto en Báscula'
                  : 'Canastillas de Tara'
              }
              unit={weighActiveField === 'gross' ? weighTarget?.unit : 'canastillas'}
              value={weighActiveField === 'gross' ? grossInput : cratesInput}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowCountModal(false)}
        transparent
        visible={showCountModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <CustomNumpad
              allowDecimal={false}
              confirmColor={colors.primary}
              confirmLabel="Confirmar Conteo"
              onCancel={() => setShowCountModal(false)}
              onChange={(val) => setCountInput(val)}
              onConfirm={handleConfirmCounting}
              subtitle={`Sistema espera: ${countTarget?.batch.expected_quantity} ${countTarget?.unit}`}
              title={`Conteo: ${countTarget?.productName ?? ''}`}
              unit={countTarget?.unit ?? 'und'}
              value={countInput}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        onRequestClose={() => setShowJustificationModal(false)}
        transparent
        visible={showJustificationModal}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.justificationCard}>
            <View style={styles.justificationHeader}>
              <Ionicons color={colors.danger} name="alert-circle" size={28} />
              <View style={{ flex: 1 }}>
                <Text style={styles.justificationTitle}>Descuadre en Lote</Text>
                <Text style={styles.justificationSub}>
                  {pendingDiscrepancy?.productName} ({pendingDiscrepancy?.batchCode})
                </Text>
              </View>
            </View>

            <View style={styles.diffAlertBox}>
              <Text style={styles.diffAlertText}>
                Esperado: {pendingDiscrepancy?.expectedQty} {pendingDiscrepancy?.unit} → Físico: {pendingDiscrepancy?.physicalQty} {pendingDiscrepancy?.unit}
              </Text>
              <Text style={styles.diffAlertNumber}>
                Diferencia: {pendingDiscrepancy?.difference} {pendingDiscrepancy?.unit}
              </Text>
            </View>

            <Text style={styles.justificationPrompt}>
              Selecciona el motivo del descuadre para aprobación del supervisor:
            </Text>

            <View style={styles.justificationButtonsList}>
              <Pressable
                onPress={() => handleSaveDiscrepancyReason('FALTANTE')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceFaltante, pressed && { opacity: 0.85 }]}
              >
                <Ionicons color={colors.primary} name="help-circle-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>Faltante no justificado</Text>
                  <Text style={styles.justChoiceDesc}>Mercancía no encontrada físicamente en ubicación</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleSaveDiscrepancyReason('AVERIA')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceAveria, pressed && { opacity: 0.85 }]}
              >
                <Ionicons color="#B45309" name="construct-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>
                    {pendingDiscrepancy?.isWeightMode ? 'Avería / Deshuese / Merma' : 'Avería Física / Empaque Roto'}
                  </Text>
                  <Text style={styles.justChoiceDesc}>
                    {pendingDiscrepancy?.isWeightMode
                      ? 'Deshuese, merma por descongelación o daño en pieza'
                      : 'Empaque roto, daño físico o producto averiado'}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleSaveDiscrepancyReason('VENCIDO')}
                style={({ pressed }) => [styles.justChoiceBtn, styles.justChoiceVencido, pressed && { opacity: 0.85 }]}
              >
                <Ionicons color={colors.dangerDark} name="warning-outline" size={26} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.justChoiceTitle}>
                    {pendingDiscrepancy?.isWeightMode ? 'Descomposición / Caducidad FEFO' : 'Vencido / Cuarentena Sanitaria'}
                  </Text>
                  <Text style={styles.justChoiceDesc}>Fecha expirada o alteración organoléptica / frío</Text>
                </View>
              </Pressable>
            </View>

            <Pressable
              onPress={() => setShowJustificationModal(false)}
              style={styles.closeJustModalBtn}
            >
              <Text style={styles.closeJustModalBtnText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        onRequestClose={() => setShowUnlistedModal(false)}
        transparent
        visible={showUnlistedModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.unlistedModalSheet}>
            <View style={styles.unlistedModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unlistedModalTitle}>Registrar Producto No Listado</Text>
                <Text style={styles.unlistedModalSub}>
                  Sobrante en {auditPlan?.zone_name} ({isScaleMode ? 'Insumos' : 'Prod. Terminado'})
                </Text>
              </View>
              <Pressable onPress={() => setShowUnlistedModal(false)} style={styles.closeModalCircle}>
                <Ionicons color={colors.textSecondary} name="close" size={20} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ gap: 12 }}>
              <View style={styles.unlistedHeaderNotice}>
                <Ionicons color={colors.primary} name="information-circle-outline" size={20} />
                <Text style={styles.unlistedHeaderNoticeText}>
                  Cero cámaras: Registra el sobrante físico encontrado directamente con el teclado numérico.
                </Text>
              </View>

              <View style={styles.unlistedFieldsBox}>
                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Producto / SKU en MySQL:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {(auditPlan?.products ?? []).map((p) => {
                        const selected = unlistedIngredientId === p.id;
                        return (
                          <Pressable
                            key={p.id}
                            onPress={() => {
                              setUnlistedIngredientId(p.id);
                              setUnlistedUnit(p.unit);
                            }}
                            style={[
                              styles.zonePill,
                              selected && (isScaleMode ? styles.zonePillActiveScale : styles.zonePillActiveCount),
                            ]}
                          >
                            <Text style={[styles.zonePillText, selected && styles.zonePillTextActive]}>
                              {p.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Código de Lote:</Text>
                  <TextInput
                    autoCapitalize="characters"
                    onChangeText={setUnlistedBatch}
                    placeholder="Ej. LOT-SOBR-2026"
                    placeholderTextColor={colors.textMuted}
                    style={styles.unlistedTextInput}
                    value={unlistedBatch}
                  />
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>Fecha de Vencimiento (opcional YYYY-MM-DD):</Text>
                  <TextInput
                    onChangeText={setUnlistedExpiration}
                    placeholder="Ej. 2026-12-30"
                    placeholderTextColor={colors.textMuted}
                    style={styles.unlistedTextInput}
                    value={unlistedExpiration}
                  />
                </View>

                <View style={styles.unlistedInputRow}>
                  <Text style={styles.unlistedInputLabel}>
                    {isScaleMode ? 'Peso Neto en Báscula (kg):' : 'Cantidad Cerrada (Cajas/Pacas):'}
                  </Text>
                  <Pressable
                    onPress={() => setUnlistedActiveField('qty')}
                    style={[styles.unlistedInputPressable, { borderColor: colors.primary }]}
                  >
                    <Text style={[styles.unlistedInputText, { color: colors.primary, fontWeight: '800' }]}>
                      {unlistedQty ? `${unlistedQty} ${unlistedUnit}` : 'Tocar para abrir Teclado'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {unlistedActiveField === 'qty' && (
                <CustomNumpad
                  allowDecimal={isScaleMode}
                  confirmColor={colors.primary}
                  confirmLabel="Fijar Cantidad"
                  onCancel={() => setUnlistedActiveField(null)}
                  onChange={(val) => setUnlistedQty(val)}
                  onConfirm={() => setUnlistedActiveField(null)}
                  title={isScaleMode ? 'Peso Neto del Sobrante' : 'Cajas / Pacas del Sobrante'}
                  unit={unlistedUnit}
                  value={unlistedQty}
                />
              )}

              <Pressable
                disabled={submitting}
                onPress={handleSaveUnlisted}
                style={({ pressed }) => [
                  styles.saveUnlistedBtn,
                  pressed && { opacity: 0.92, transform: [{ translateY: 2 }] },
                ]}
              >
                <ExecutiveGradient variant="bright" />
                <Ionicons color="#FFFFFF" name="save" size={20} />
                <Text style={styles.saveUnlistedBtnText}>
                  {submitting ? 'Registrando en MySQL...' : 'Registrar como Sobrante en Pasillo'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.textMuted,
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: {
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    color: colors.textMuted,
    fontSize: 12,
  },
  natureModeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  natureBadgeScale: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  natureBadgeCount: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  natureModeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  natureBadgeScaleText: {
    color: '#047857',
  },
  natureBadgeCountText: {
    color: colors.primary,
  },
  zoneSelectorContainer: {
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  zonePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  zonePillActiveScale: {
    backgroundColor: colors.success,
    borderColor: '#047857',
  },
  zonePillActiveCount: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryPressed,
  },
  zonePillText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  zonePillTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  statusBar: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 6,
  },
  statusBarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  statusProgressText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  countersRow: {
    flexDirection: 'row',
    gap: 6,
  },
  counterChipGreen: {
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  counterChipGreenText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '800',
  },
  counterChipRed: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  counterChipRedText: {
    color: colors.dangerDark,
    fontSize: 11,
    fontWeight: '800',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  scroll: {
    padding: spacing.md,
    gap: 14,
  },
  modeNoticeBanner: {
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  modeNoticeScale: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  modeNoticeCount: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  modeNoticeTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  modeNoticeDesc: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  productMasterCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...softShadow,
  },
  productMasterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    flex: 1,
    flexShrink: 1,
  },
  skuBadge: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  skuBadgeText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  locationLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  masterStockRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  masterExpectedText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  badgeSuccess: {
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeSuccessText: {
    color: '#047857',
    fontSize: 10,
    fontWeight: '800',
  },
  badgeWarning: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeWarningText: {
    color: colors.dangerDark,
    fontSize: 10,
    fontWeight: '800',
  },
  expandChevronBox: {
    paddingLeft: 8,
  },
  batchesDetailContainer: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: 10,
  },
  batchesDetailTitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  batchRowCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: 10,
  },
  batchRowConfirmed: {
    borderColor: colors.successBorder,
    backgroundColor: colors.successSoft,
  },
  batchRowDiscrepant: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  batchInfoCol: {
    gap: 4,
  },
  batchCodeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  batchCodeText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  batchExpiryText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  quantitiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  batchExpectedQty: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  batchPhysicalDiff: {
    color: colors.dangerDark,
    fontSize: 13,
    fontWeight: '800',
  },
  discrepancyReasonBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  discrepancyReasonText: {
    color: colors.dangerDark,
    fontSize: 11,
    fontWeight: '700',
  },
  batchActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  confirmBatchBtn: {
    flex: 2,
    height: 48,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.successBorder,
    borderBottomWidth: 2,
  },
  confirmBatchBtnActive: {
    backgroundColor: colors.success,
    borderColor: '#047857',
    borderBottomWidth: 3,
  },
  confirmBatchBtnText: {
    color: '#047857',
    fontSize: 13,
    fontWeight: '800',
  },
  confirmBatchBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  discrepancyBtnScale: {
    flex: 1.5,
    height: 48,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderBottomWidth: 2,
  },
  discrepancyBtnCount: {
    flex: 1.5,
    height: 48,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderBottomWidth: 2,
  },
  discrepancyBtnActive: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  discrepancyBtnText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  discrepancyBtnTextActive: {
    color: colors.dangerDark,
  },
  unlistedSection: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    ...softShadow,
  },
  unlistedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 6,
  },
  unlistedSectionTitle: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  unlistedItemCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unlistedItemName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  unlistedItemSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  unlistedFoundBadge: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  unlistedFoundText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  unlistedTriggerBtn: {
    height: 52,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  unlistedTriggerBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  finalizeZoneBtn: {
    height: 56,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryPressed,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
    overflow: 'hidden',
    ...executiveShadow,
  },
  finalizeZoneBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  weighModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  weighModalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  weighModalSub: {
    color: colors.textMuted,
    fontSize: 13,
  },
  weighInputsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  weighBoxInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  weighBoxInputActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  weighBoxLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  weighBoxValue: {
    color: colors.executiveDeep,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  netLiveBox: {
    backgroundColor: colors.successSoft,
    borderWidth: 1.5,
    borderColor: colors.successBorder,
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  netLiveLabel: {
    color: '#047857',
    fontSize: 10,
    fontWeight: '900',
  },
  netLiveVal: {
    color: '#047857',
    fontSize: 24,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  tareDeductionLive: {
    color: '#B45309',
    fontSize: 12,
    fontWeight: '700',
  },
  expectedLive: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  justificationCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    ...softShadow,
  },
  justificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  justificationTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  justificationSub: {
    color: colors.textMuted,
    fontSize: 13,
  },
  diffAlertBox: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  diffAlertText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  diffAlertNumber: {
    color: colors.dangerDark,
    fontSize: 15,
    fontWeight: '900',
  },
  justificationPrompt: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  justificationButtonsList: {
    gap: 10,
  },
  justChoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    gap: 10,
  },
  justChoiceFaltante: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  justChoiceAveria: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  justChoiceVencido: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  justChoiceEmoji: {
    fontSize: 24,
  },
  justChoiceTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  justChoiceDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  closeJustModalBtn: {
    height: 48,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  closeJustModalBtnText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  unlistedModalSheet: {
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
  },
  unlistedModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  unlistedModalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  unlistedModalSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  closeModalCircle: {
    padding: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
  },
  unlistedHeaderNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.md,
    padding: 10,
  },
  unlistedHeaderNoticeText: {
    color: colors.executiveDeep,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  unlistedFieldsBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unlistedInputRow: {
    gap: 4,
  },
  unlistedInputLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  unlistedInputPressable: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    padding: 10,
  },
  unlistedInputText: {
    color: colors.text,
    fontSize: 14,
  },
  unlistedTextInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 9,
    color: colors.text,
    fontSize: 14,
  },
  saveUnlistedBtn: {
    height: 52,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryPressed,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 10,
    overflow: 'hidden',
    ...executiveShadow,
  },
  saveUnlistedBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
