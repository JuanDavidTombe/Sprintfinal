import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import { colors, executiveShadow, radius, softShadow, spacing } from '@/constants/theme';
import {
  warehouseService,
  type ApprovedPickingItem,
  type ApprovedPickingOrder,
  type PickingBatchOption,
} from '@/services/warehouse.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function WarehousePickingScreen() {
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<ApprovedPickingOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<ApprovedPickingOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [itemStatuses, setItemStatuses] = useState<Record<number, boolean>>({});
  const [batchOverrides, setBatchOverrides] = useState<Record<number, Record<number, number>>>({});
  const [batchPickerItem, setBatchPickerItem] = useState<ApprovedPickingItem | null>(null);
  const [completing, setCompleting] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const res = await warehouseService.getApprovedPickingOrders();
      setError(null);
      setOrders(res);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    warehouseService
      .getApprovedPickingOrders()
      .then((res) => {
        if (!active) return;
        setError(null);
        setOrders(res);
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
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadOrders();
  }, [loadOrders]);

  const handleSelectOrder = (order: ApprovedPickingOrder) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    setSelectedOrder(order);
    const initialStatuses: Record<number, boolean> = {};
    order.items.forEach((item) => {
      initialStatuses[item.order_item_id] = item.ready;
    });
    setItemStatuses(initialStatuses);
  };

  const handleToggleItemReady = (orderItemId: number) => {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }
    setItemStatuses((prev) => ({
      ...prev,
      [orderItemId]: !prev[orderItemId],
    }));
  };

  const resolveActiveBatch = (orderId: number, item: ApprovedPickingItem): PickingBatchOption | null => {
    const overrideBatchId = batchOverrides[orderId]?.[item.order_item_id];
    if (overrideBatchId) {
      const found = item.available_batches.find((b) => b.id === overrideBatchId);
      if (found) return found;
    }
    return item.fefo_suggested_batch;
  };

  const handleSelectBatchOverride = (orderId: number, orderItemId: number, batchId: number) => {
    setBatchOverrides((prev) => ({
      ...prev,
      [orderId]: {
        ...(prev[orderId] ?? {}),
        [orderItemId]: batchId,
      },
    }));
    setBatchPickerItem(null);
  };

  const handleCompleteOrder = async () => {
    if (!selectedOrder) return;

    const allReady = selectedOrder.items.every((it) => itemStatuses[it.order_item_id]);
    if (!allReady) {
      Alert.alert(
        'Ítems Pendientes',
        'Aún faltan productos por marcar como listos en la estiba. Completa la lista antes de descontar inventario.',
      );
      return;
    }

    Alert.alert(
      'Completar Alistamiento FEFO',
      `¿Confirmas que la estiba del pedido ${selectedOrder.order_number} está lista? Se descontará stock FEFO real de MySQL y el pedido pasará a tránsito.`,
      [
        { text: 'Revisar estiba', style: 'cancel' },
        {
          text: 'Completar y Descontar',
          style: 'destructive',
          onPress: async () => {
            setCompleting(true);
            try {
              const overridesForOrder = batchOverrides[selectedOrder.id];
              const res = await warehouseService.completeOrderPicking(
                selectedOrder.id,
                overridesForOrder,
              );
              Alert.alert('¡Alistamiento Completado!', res.message, [
                {
                  text: 'Volver a Pedidos',
                  onPress: () => {
                    setSelectedOrder(null);
                    setLoading(true);
                    void loadOrders();
                  },
                },
              ]);
            } catch (err) {
              Alert.alert('Error al Descontar Inventario', getApiErrorMessage(err));
            } finally {
              setCompleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Cargando pedidos aprobados para alistamiento...</Text>
      </View>
    );
  }

  if (selectedOrder) {
    const totalItems = selectedOrder.items.length;
    const readyItemsCount = selectedOrder.items.filter(
      (it) => itemStatuses[it.order_item_id],
    ).length;
    const allItemsReady = totalItems > 0 && readyItemsCount === totalItems;
    const progressPercent = totalItems > 0 ? Math.round((readyItemsCount / totalItems) * 100) : 0;

    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => setSelectedOrder(null)} style={styles.backBtn}>
            <Ionicons color={colors.executiveDeep} name="arrow-back" size={22} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.headerCustomerTitle}>
              Cliente: {selectedOrder.customer_name}
            </Text>
            <Text style={styles.headerSub}>
              Pedido {selectedOrder.order_number} · Checklist FEFO
            </Text>
          </View>
          <View style={styles.badgePicking}>
            <Text style={styles.badgePickingText}>ALISTAMIENTO</Text>
          </View>
        </View>

        <View style={styles.orderMetaCard}>
          <View style={styles.metaRow}>
            <Ionicons color={colors.primary} name="location-outline" size={16} />
            <Text numberOfLines={1} style={styles.metaText}>
              Destino: {selectedOrder.destination} ({selectedOrder.delivery_zone ?? 'Popayán'})
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons color={colors.success} name="car-outline" size={16} />
            <Text style={styles.metaText}>
              Conductor: {selectedOrder.driver_name} · {selectedOrder.vehicle}
            </Text>
          </View>
          <View style={styles.zeroScanNotice}>
            <Ionicons color={colors.success} name="flash" size={14} />
            <Text style={styles.zeroScanNoticeText}>
              Cero escáneres: Recoge el lote FEFO sugerido y marca [ Listo ] por línea.
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>
              Progreso del pedido: {readyItemsCount} de {totalItems} ítems ({progressPercent}%)
            </Text>
            {allItemsReady ? (
              <View style={styles.readyBadge}>
                <Text style={styles.readyBadgeText}>TODO CARGADO</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: allItemsReady ? colors.success : colors.primary,
                },
              ]}
            >
              <ExecutiveGradient variant={allItemsReady ? 'success' : 'progress'} />
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.checklistScroll} showsVerticalScrollIndicator={false}>
          {selectedOrder.items.map((item: ApprovedPickingItem) => {
            const isReady = !!itemStatuses[item.order_item_id];
            const activeBatch = resolveActiveBatch(selectedOrder.id, item);
            const isOverridden = Boolean(batchOverrides[selectedOrder.id]?.[item.order_item_id]);
            const physicalZone =
              activeBatch?.storage_zone || item.storage_zone || item.location || 'Bodega';

            return (
              <View
                key={item.order_item_id}
                style={[styles.checklistItemCard, isReady && styles.checklistItemReady]}
              >
                <View style={styles.itemInfoCol}>
                  <View style={styles.locationBadgeRow}>
                    <Ionicons color={colors.primary} name="navigate" size={12} />
                    <Text style={styles.locationBadgeText}>Zona: {physicalZone}</Text>
                  </View>

                  <Text style={[styles.itemProductName, isReady && styles.itemProductNameReady]}>
                    {item.product_name}
                  </Text>

                  <View style={styles.itemSkuQtyRow}>
                    <Text style={styles.itemSkuText}>SKU: {item.sku || '—'}</Text>
                    <View style={styles.qtyBadge}>
                      <Text style={styles.qtyBadgeLabel}>Recoger:</Text>
                      <Text style={styles.qtyBadgeAmount}>
                        {item.quantity} {item.unit}
                      </Text>
                    </View>
                  </View>

                  {activeBatch ? (
                    <View style={[styles.fefoBatchBox, isOverridden && styles.fefoBatchBoxOverride]}>
                      <Ionicons
                        color={isOverridden ? '#B45309' : colors.success}
                        name={isOverridden ? 'swap-horizontal' : 'shield-checkmark'}
                        size={14}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.fefoBatchCode}>
                          {isOverridden ? 'Lote Manual: ' : 'Lote FEFO: '}
                          {activeBatch.batch_code}
                        </Text>
                        <Text style={styles.fefoBatchMeta}>
                          Vence: {activeBatch.expiration_date ?? 'N/A'} · Disp: {activeBatch.available_quantity} {item.unit}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.fefoBatchMissingBox}>
                      <Ionicons color={colors.dangerDark} name="alert-circle" size={14} />
                      <Text style={styles.fefoBatchMissingText}>
                        Sin lote apto en bodega (verificar existencias)
                      </Text>
                    </View>
                  )}

                  {item.available_batches && item.available_batches.length > 1 ? (
                    <Pressable
                      onPress={() => setBatchPickerItem(item)}
                      style={styles.changeBatchLink}
                    >
                      <Ionicons color={colors.primary} name="swap-horizontal" size={14} />
                      <Text style={styles.changeBatchLinkText}>
                        Cambiar lote ({item.available_batches.length} disponibles)
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  onPress={() => handleToggleItemReady(item.order_item_id)}
                  style={({ pressed }) => [
                    styles.readyBtn,
                    isReady && styles.readyBtnChecked,
                    pressed && { transform: [{ translateY: 1 }, { scale: 0.97 }] },
                  ]}
                >
                  <Ionicons
                    color={isReady ? '#FFFFFF' : colors.primary}
                    name={isReady ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={22}
                  />
                  <Text style={[styles.readyBtnText, isReady && styles.readyBtnTextChecked]}>
                    {isReady ? 'Listo' : 'Listo'}
                  </Text>
                </Pressable>
              </View>
            );
          })}

          <Pressable
            disabled={completing}
            onPress={handleCompleteOrder}
            style={({ pressed }) => [
              styles.completeBtn,
              !allItemsReady && styles.completeBtnDisabled,
              pressed && { opacity: 0.9, transform: [{ translateY: 2 }, { scale: 0.99 }] },
            ]}
          >
            <ExecutiveGradient variant="bright" />
            <Ionicons color="#FFFFFF" name="cube" size={22} />
            <Text style={styles.completeBtnText}>
              {completing
                ? 'Descontando inventario FEFO...'
                : 'Finalizar Pedido y Descontar Inventario'}
            </Text>
          </Pressable>

          <View style={{ height: 40 }} />
        </ScrollView>

        <Modal
          animationType="slide"
          transparent
          visible={Boolean(batchPickerItem)}
          onRequestClose={() => setBatchPickerItem(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Seleccionar Lote de Excepción</Text>
                  <Text style={styles.modalSub}>{batchPickerItem?.product_name}</Text>
                </View>
                <Pressable onPress={() => setBatchPickerItem(null)} style={styles.modalCloseBtn}>
                  <Ionicons color={colors.textSecondary} name="close" size={20} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={{ gap: 8 }}>
                {batchPickerItem?.available_batches.map((b, idx) => {
                  const currentId = resolveActiveBatch(selectedOrder.id, batchPickerItem)?.id;
                  const selected = currentId === b.id;

                  return (
                    <Pressable
                      key={b.id}
                      onPress={() =>
                        handleSelectBatchOverride(
                          selectedOrder.id,
                          batchPickerItem.order_item_id,
                          b.id,
                        )
                      }
                      style={[styles.batchOptionRow, selected && styles.batchOptionRowSelected]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={styles.batchOptionCode}>
                          {b.batch_code} {idx === 0 ? '(FEFO Recomendado)' : ''}
                        </Text>
                        <Text style={styles.batchOptionMeta}>
                          Zona: {b.storage_zone || 'General'} · Vence: {b.expiration_date ?? 'N/A'} · Stock: {b.available_quantity} {batchPickerItem.unit}
                        </Text>
                      </View>
                      {selected ? (
                        <Ionicons color={colors.success} name="checkmark-circle" size={22} />
                      ) : (
                        <Ionicons color={colors.textMuted} name="ellipse-outline" size={22} />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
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
          <Text style={styles.headerTitle}>📦 Alistamiento de Pedidos</Text>
          <Text style={styles.headerSub}>Despacho FEFO real · Checklist por Cliente</Text>
        </View>
        <View style={styles.badgeCount}>
          <Text style={styles.badgeCountText}>
            {orders.length} {orders.length === 1 ? 'Pedido' : 'Pedidos'}
          </Text>
        </View>
      </View>

      <View style={styles.introBanner}>
        <Ionicons color={colors.primary} name="file-tray-stacked" size={24} />
        <View style={{ flex: 1 }}>
          <Text style={styles.introBannerTitle}>Pedidos Asignados para Alistamiento</Text>
          <Text style={styles.introBannerSub}>
            Entra al pedido del cliente, recoge los lotes FEFO indicados y marca [ Listo ].
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons color={colors.dangerDark} name="cloud-offline-outline" size={24} />
            <View style={{ flex: 1 }}>
              <Text style={styles.errorTitle}>No se pudieron cargar los pedidos</Text>
              <Text style={styles.errorSub}>{error}</Text>
            </View>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadOrders();
              }}
              style={styles.retryBtn}
            >
              <Text style={styles.retryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons color={colors.success} name="checkmark-done-circle-outline" size={48} />
            <Text style={styles.emptyTitle}>Sin pedidos pendientes por alistar</Text>
            <Text style={styles.emptySub}>
              Cuando el Supervisor Logístico asigne nuevos pedidos a ruta, aparecerán aquí automáticamente.
            </Text>
          </View>
        ) : (
          orders.map((order) => {
            const totalUnits = order.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
            const formattedTotal = Number(totalUnits.toFixed(2));
            const uniqueUnits = Array.from(
              new Set(order.items.map((it) => (it.unit || 'und').trim()).filter(Boolean)),
            );
            const itemsSummaryLabel =
              uniqueUnits.length === 1
                ? `${order.items.length} ${order.items.length === 1 ? 'producto' : 'productos'} (${formattedTotal} ${uniqueUnits[0]})`
                : uniqueUnits.length > 1
                  ? `${order.items.length} líneas · ${formattedTotal} ${uniqueUnits.slice(0, 2).join('/')}`
                  : `${order.items.length} productos`;

            return (
              <Pressable
                key={order.id}
                onPress={() => handleSelectOrder(order)}
                style={({ pressed }) => [
                  styles.orderCard,
                  pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                ]}
              >
                <View style={styles.orderCardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderCustomerLabel}>
                      Cliente: <Text style={styles.orderCustomerHighlight}>{order.customer_name}</Text>
                    </Text>
                    <Text style={styles.orderCardNumber}>Pedido: {order.order_number}</Text>
                  </View>
                  <View style={styles.statusBadgePending}>
                    <Text style={styles.statusBadgePendingText}>POR ALISTAR</Text>
                  </View>
                </View>

                <View style={styles.orderCardMeta}>
                  <View style={styles.cardMetaRow}>
                    <Ionicons color={colors.textMuted} name="location-outline" size={14} />
                    <Text numberOfLines={1} style={styles.cardMetaText}>
                      {order.destination} · Zona {order.delivery_zone ?? 'Centro'}
                    </Text>
                  </View>
                  <View style={styles.cardMetaRow}>
                    <Ionicons color={colors.success} name="car-outline" size={14} />
                    <Text style={styles.cardMetaText}>
                      Conductor: {order.driver_name} · {order.vehicle}
                    </Text>
                  </View>
                </View>

                <View style={styles.orderCardFooter}>
                  <Text style={styles.itemsSummaryText}>
                    📋 {itemsSummaryLabel}
                  </Text>

                  <View style={styles.actionPill}>
                    <Text style={styles.actionPillText}>Abrir Checklist →</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
  headerCustomerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  headerSub: {
    color: colors.textMuted,
    fontSize: 12,
  },
  zeroScanNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    marginTop: 4,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  zeroScanNoticeText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  qtyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.md,
  },
  qtyBadgeLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  qtyBadgeAmount: {
    color: colors.executiveDeep,
    fontSize: 15,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  orderCustomerLabel: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  orderCustomerHighlight: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  badgeCount: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeCountText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  badgePicking: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgePickingText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  introBanner: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    padding: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...softShadow,
  },
  introBannerTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  introBannerSub: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  scroll: {
    padding: spacing.md,
    gap: 12,
  },
  errorBanner: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  errorTitle: {
    color: colors.dangerDark,
    fontSize: 13,
    fontWeight: '800',
  },
  errorSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  retryBtn: {
    backgroundColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    ...softShadow,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  emptySub: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
    ...softShadow,
  },
  orderCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  orderCardNumber: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  statusBadgePending: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  statusBadgePendingText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  orderCardMeta: {
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardMetaText: {
    color: colors.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  itemsSummaryText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  actionPill: {
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 2,
    borderBottomColor: '#1E3A8A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  actionPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  orderMetaCard: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  progressContainer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 6,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  readyBadge: {
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  readyBadgeText: {
    color: '#047857',
    fontSize: 10,
    fontWeight: '900',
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
  checklistScroll: {
    padding: spacing.md,
    gap: 12,
  },
  checklistItemCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...softShadow,
  },
  checklistItemReady: {
    borderColor: colors.successBorder,
    backgroundColor: colors.successSoft,
  },
  itemInfoCol: {
    flex: 1,
    gap: 6,
  },
  locationBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  locationBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  itemProductName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  itemProductNameReady: {
    color: '#047857',
  },
  itemSkuQtyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  itemSkuText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  fefoBatchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  fefoBatchBoxOverride: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  fefoBatchCode: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  fefoBatchMeta: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  fefoBatchMissingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  fefoBatchMissingText: {
    color: colors.dangerDark,
    fontSize: 11,
    fontWeight: '700',
  },
  changeBatchLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  changeBatchLinkText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  readyBtn: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderBottomWidth: 2,
    borderBottomColor: colors.primaryPressed,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  readyBtnChecked: {
    backgroundColor: colors.success,
    borderColor: '#047857',
    borderTopColor: '#6EE7B7',
    borderBottomWidth: 3,
    borderBottomColor: '#047857',
  },
  readyBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  readyBtnTextChecked: {
    color: '#FFFFFF',
  },
  completeBtn: {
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
    marginTop: 12,
    overflow: 'hidden',
    ...executiveShadow,
  },
  completeBtnDisabled: {
    opacity: 0.55,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    maxHeight: '75%',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  modalSub: {
    color: colors.textMuted,
    fontSize: 12,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  batchOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  batchOptionRowSelected: {
    borderColor: colors.successBorder,
    backgroundColor: colors.successSoft,
  },
  batchOptionCode: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  batchOptionMeta: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});
