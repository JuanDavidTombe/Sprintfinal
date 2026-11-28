import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import { Screen } from '@/components/Screen';
import { SosModal } from '@/components/SosModal';
import { StatusPill } from '@/components/StatusPill';
import { isAdmin, isWarehouseOperator } from '@/constants/roles';
import {
  colors,
  dangerShadow,
  executiveShadow,
  radius,
  softShadow,
  spacing,
} from '@/constants/theme';
import { useSession } from '@/context/AuthContext';
import {
  adminService,
  type AdminDashboardData,
  type ApprovalItem,
  type DriverSosSignal,
  type OperationalUserItem,
  type StockDepletionItem,
} from '@/services/admin.service';
import { deliveryService } from '@/services/delivery.service';
import { offlineService } from '@/services/offline.service';
import { warehouseService, type WarehouseHubData } from '@/services/warehouse.service';
import type { DeliveryOrder, DeliveryRoute, User } from '@/types/models';
import { getApiErrorMessage } from '@/utils/errors';
import { formatMoney, statusTone } from '@/utils/format';

export default function HomeScreen() {
  const { user } = useSession();

  if (isAdmin(user)) {
    return <AdminFinancialHomeScreen user={user} />;
  }

  if (isWarehouseOperator(user)) {
    return <WarehouseActionHubScreen user={user} />;
  }

  return <DriverHomeScreen user={user} />;
}

function AdminFinancialHomeScreen({ user }: { user: User | null }) {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [depletions, setDepletions] = useState<StockDepletionItem[]>([]);
  const [sosSignals, setSosSignals] = useState<DriverSosSignal[]>([]);
  const [users, setUsers] = useState<OperationalUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const [dashRes, appRes, depRes, sosRes, usrRes] = await Promise.all([
      adminService.getFinancialDashboard(),
      adminService.getApprovals('PENDING').then((res) => res.approvals),
      adminService.getStockDepletions(),
      adminService.getSosSignals(),
      adminService.getOperationalUsers(),
    ]);

    return { dashRes, appRes, depRes, sosRes, usrRes };
  }, []);

  useEffect(() => {
    let active = true;

    fetchAll()
      .then(({ dashRes, appRes, depRes, sosRes, usrRes }) => {
        if (!active) return;
        setError(null);
        setData(dashRes);
        setApprovals(appRes);
        setDepletions(depRes);
        setSosSignals(sosRes);
        setUsers(usrRes);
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
  }, [fetchAll]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setError(null);
    fetchAll()
      .then(({ dashRes, appRes, depRes, sosRes, usrRes }) => {
        setData(dashRes);
        setApprovals(appRes);
        setDepletions(depRes);
        setSosSignals(sosRes);
        setUsers(usrRes);
      })
      .catch((err) => {
        setError(getApiErrorMessage(err));
      })
      .finally(() => setRefreshing(false));
  }, [fetchAll]);

  const handleApprovalAction = async (
    item: ApprovalItem,
    action: 'approve' | 'reject',
    label: string
  ) => {
    const itemId = String(item.id);
    setActionLoadingId(itemId);
    try {
      await adminService.actionApproval(itemId, action);
      setApprovals((prev) => prev.filter((a) => String(a.id) !== itemId));
      Alert.alert(
        action === 'approve' ? '✔️ Acción Ejecutada' : '❌ Petición Rechazada/Retenida',
        `Se ha procesado exitosamente: "${label}"`
      );
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'No se pudo procesar la aprobación');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolveSos = async (signal: DriverSosSignal) => {
    setActionLoadingId(`sos-${signal.id}`);
    try {
      await adminService.resolveSosSignal(signal.id);
      setSosSignals((prev) => prev.filter((s) => s.id !== signal.id));
      Alert.alert('✔️ Emergencia Atendida', `Se cerró la alerta de ${signal.driver_name}.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'No se pudo cerrar la alerta');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCallDriver = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('No se pudo abrir el marcador', `Número: ${phone}`);
    });
  };

  const handleOpenGpsLocation = (signal: DriverSosSignal) => {
    const url =
      signal.maps_url ||
      (signal.latitude != null && signal.longitude != null
        ? `https://maps.google.com/?q=${signal.latitude},${signal.longitude}`
        : null);
    if (!url) return;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir Google Maps.');
    });
  };

  const handleToggleUserStatus = async (targetUser: OperationalUserItem) => {
    const nextStatus = !targetUser.is_active;
    const actionWord = nextStatus ? 'REACTIVAR' : 'SUSPENDER ACCESO A';

    Alert.alert(
      '⚠️ Confirmación de Seguridad',
      `¿Estás seguro de que deseas ${actionWord} ${targetUser.name} (${targetUser.role_label})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: nextStatus ? 'Reactivar' : 'Suspender Acceso',
          style: nextStatus ? 'default' : 'destructive',
          onPress: async () => {
            try {
              const updated = await adminService.toggleUserEmergencyStatus(targetUser);
              setUsers((prev) =>
                prev.map((u) => (u.id === targetUser.id ? updated : u))
              );
              Alert.alert(
                updated.is_active ? '🟢 Usuario Activo' : '🔴 ACCESO SUSPENDIDO',
                `El usuario ${targetUser.name} ha sido ${updated.is_active ? 'reactivado' : 'suspendido inmediatamente'}.`
              );
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'No se pudo modificar el acceso del usuario');
            }
          },
        },
      ]
    );
  };

  const adminFullName = user?.name?.trim() || 'Administrador';
  const routesCompleted = data?.kpis?.routes_completed ?? 0;
  const routesTotal = data?.kpis?.routes_total ?? 0;
  const routePercent = routesTotal > 0 ? Math.min(100, Math.round((routesCompleted / routesTotal) * 100)) : 0;

  return (
    <Screen edges={['top']}>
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
        <View style={styles.adminHeaderCard}>
          <ExecutiveGradient variant="deep" />
          <View style={styles.adminHeaderTop}>
            <View style={styles.adminAvatarBox}>
              <Ionicons color="#93C5FD" name="shield-checkmark" size={28} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                numberOfLines={1}
                style={styles.adminHeaderName}
              >
                {adminFullName}
              </Text>
              <Text style={styles.adminHeaderRole}>
                👑 Administrador de Planta & Operaciones
              </Text>
            </View>
            <View style={styles.liveIndicatorPill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveIndicatorText}>EN VIVO</Text>
            </View>
          </View>
          <View style={styles.adminHeaderBottom}>
            <Ionicons color="#BFDBFE" name="hardware-chip-outline" size={14} />
            <Text style={styles.adminHeaderTagline}>
              Centro de Mando Gerencial · Control Móvil de Respuesta Rápida
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.adminErrorBanner}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.adminErrorTitle}>Sin conexión con el servidor</Text>
              <Text style={styles.adminErrorSub}>{error}</Text>
            </View>
            <Pressable
              onPress={() => {
                setLoading(true);
                onRefresh();
              }}
              style={styles.adminRetryBtn}
            >
              <Text style={styles.adminRetryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Sincronizando Centro de Mando…</Text>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeaderBox}>
              <Ionicons color={colors.primary} name="speedometer-outline" size={18} />
              <Text style={styles.sectionHeaderTitle}>TERMÓMETRO FINANCIERO & OPERATIVO</Text>
            </View>

            <View style={styles.financialCardsCol}>
              <View style={[styles.cmdCard, styles.cmdCardCash]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: colors.successSoft, borderColor: colors.successBorder }]}>
                    <Ionicons color={colors.success} name="cash" size={22} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: '#047857' }]}>
                      EFECTIVO TOTAL RECAUDADO EN CALLE
                    </Text>
                    <Text style={styles.cmdCardSub}>Sincronizado con cobros de repartidores</Text>
                  </View>
                </View>
                <Text style={styles.cmdCardAmount}>
                  {formatMoney(data?.kpis?.cash_in_street ?? 0)}
                </Text>
                <View style={styles.cmdCardFoot}>
                  <Ionicons color={colors.success} name="checkmark-done-circle" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    Dinero físico conciliado y en tránsito en ruta
                  </Text>
                </View>
              </View>

              <View style={[styles.cmdCard, styles.cmdCardRoutes]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}>
                    <Ionicons color={colors.primary} name="navigate" size={22} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: colors.primary }]}>
                      AVANCE GLOBAL DE RUTAS
                    </Text>
                    <Text style={styles.cmdCardSub}>
                      {routesCompleted} de {routesTotal} Rutas Completadas ({routePercent}%)
                    </Text>
                  </View>
                  <View style={styles.routePercentBadge}>
                    <Text style={styles.routePercentBadgeText}>{routePercent}%</Text>
                  </View>
                </View>

                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: `${routePercent}%` }]}>
                    <ExecutiveGradient variant="progress" />
                  </View>
                </View>

                <View style={styles.cmdCardFoot}>
                  <Ionicons color={colors.primary} name="trail-sign-outline" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    {routesCompleted} rutas cerradas · {Math.max(0, routesTotal - routesCompleted)} pendiente(s)/en curso
                  </Text>
                </View>
              </View>

              <View style={[styles.cmdCard, styles.cmdCardInventory]}>
                <View style={styles.cmdCardHead}>
                  <View style={[styles.cmdIconBox, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}>
                    <Ionicons color="#4338CA" name="cube" size={22} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cmdCardLabel, { color: '#4338CA' }]}>
                      CAPITAL ACTIVO EN BODEGA
                    </Text>
                    <Text style={styles.cmdCardSub}>Valoración ponderada de existencias físicas</Text>
                  </View>
                </View>
                <Text style={styles.cmdCardAmount}>
                  {formatMoney(data?.kpis?.inventory_value ?? 0)}
                </Text>
                <View style={styles.cmdCardFoot}>
                  <Ionicons color="#4338CA" name="layers-outline" size={15} />
                  <Text style={styles.cmdCardFootText}>
                    Materia prima + producto terminado valorizado
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeaderBox}>
              <Ionicons color={colors.warning} name="flash" size={18} />
              <Text style={styles.sectionHeaderTitle}>
                APROBACIONES EN CALIENTE (RESPUESTA INMEDIATA)
              </Text>
              {approvals.length > 0 ? (
                <View style={styles.pendingCountPill}>
                  <Text style={styles.pendingCountPillText}>{approvals.length}</Text>
                </View>
              ) : null}
            </View>

            {approvals.length === 0 ? (
              <View style={styles.emptyApprovalsCard}>
                <Ionicons color={colors.success} name="checkmark-circle" size={32} />
                <Text style={styles.emptyApprovalsTitle}>Sin peticiones pendientes</Text>
                <Text style={styles.emptyApprovalsSub}>
                  No hay mermas críticas, excepciones de crédito ni anulaciones retenidas.
                </Text>
              </View>
            ) : (
              <View style={{ gap: spacing.md }}>
                {approvals.map((item) => {
                  const approvalId = String(item.id);
                  const isBusy = actionLoadingId === approvalId;
                  const isWaste = item.event_type === 'HIGH_VALUE_WASTE';
                  const isCredit = item.event_type === 'CREDIT_LIMIT_EXCEEDED';
                  const isCancel = item.event_type === 'INVOICE_CANCELLATION';

                  let approveText = '✔️ Aprobar';
                  let rejectText = '❌ Rechazar';
                  let badgeLabel = 'SOLICITUD';
                  let badgeColor: string = colors.primary;
                  let badgeBg: string = colors.primarySoft;
                  let badgeBorder: string = colors.primaryBorder;

                  if (isWaste) {
                    approveText = '✔️ Aprobar Baja';
                    rejectText = '❌ Retener para Auditoría';
                    badgeLabel = 'MERMA DE ALTO VALOR';
                    badgeColor = colors.dangerDark;
                    badgeBg = colors.dangerSoft;
                    badgeBorder = colors.dangerBorder;
                  } else if (isCredit) {
                    approveText = '✔️ Autorizar Crédito';
                    rejectText = '❌ Rechazar Crédito';
                    badgeLabel = 'EXCEPCIÓN DE RUTA: CRÉDITO';
                    badgeColor = '#B45309';
                    badgeBg = colors.warningSoft;
                    badgeBorder = colors.warningBorder;
                  } else if (isCancel) {
                    approveText = '✔️ Autorizar Anulación';
                    rejectText = '❌ Exigir Entrega';
                    badgeLabel = 'EXCEPCIÓN EN RUTA: ANULACIÓN';
                    badgeColor = '#BE185D';
                    badgeBg = '#FDF2F8';
                    badgeBorder = '#FBCFE8';
                  }

                  return (
                    <View key={String(item.id)} style={styles.approvalHotCard}>
                      <View style={styles.approvalHotHead}>
                        <View style={[styles.approvalTypeBadge, { backgroundColor: badgeBg, borderColor: badgeBorder }]}>
                          <Text style={[styles.approvalTypeBadgeText, { color: badgeColor }]}>
                            {badgeLabel}
                          </Text>
                        </View>
                        <Text style={styles.approvalHotTime}>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Reciente'}
                        </Text>
                      </View>

                      <Text style={styles.approvalHotTitle}>{item.title}</Text>
                      <Text style={styles.approvalHotDesc}>{item.description}</Text>

                      <View style={styles.approvalHotMetaRow}>
                        <View style={styles.approvalMetaItem}>
                          <Ionicons color={colors.textMuted} name="person-outline" size={13} />
                          <Text style={styles.approvalMetaText}>{item.requester_name}</Text>
                        </View>
                        {item.amount && item.amount > 0 ? (
                          <View style={styles.approvalMetaItem}>
                            <Ionicons color="#B45309" name="pricetag-outline" size={13} />
                            <Text style={styles.approvalMetaAmount}>{formatMoney(item.amount)}</Text>
                          </View>
                        ) : null}
                      </View>

                      <View style={styles.giantActionRow}>
                        <Pressable
                          disabled={isBusy}
                          style={({ pressed }) => [
                            styles.giantActionBtn,
                            styles.giantActionReject,
                            pressed && styles.giantActionPressed,
                            isBusy && { opacity: 0.5 },
                          ]}
                          onPress={() => handleApprovalAction(item, 'reject', rejectText)}
                        >
                          {isBusy ? (
                            <ActivityIndicator color={colors.dangerDark} size="small" />
                          ) : (
                            <Text style={styles.giantActionRejectText}>{rejectText}</Text>
                          )}
                        </Pressable>

                        <Pressable
                          disabled={isBusy}
                          style={({ pressed }) => [
                            styles.giantActionBtn,
                            styles.giantActionApprove,
                            pressed && styles.giantActionPressed,
                            isBusy && { opacity: 0.5 },
                          ]}
                          onPress={() => handleApprovalAction(item, 'approve', approveText)}
                        >
                          {isBusy ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                          ) : (
                            <Text style={styles.giantActionApproveText}>{approveText}</Text>
                          )}
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.sectionHeaderBox}>
              <Ionicons color={colors.danger} name="shield-outline" size={18} />
              <Text style={[styles.sectionHeaderTitle, { color: colors.dangerDark }]}>
                PANEL DE ALERTAS ROJAS & SEGURIDAD (S.O.S.)
              </Text>
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color={colors.danger} name="alert-circle" size={18} />
                <Text style={styles.sosBlockTitle}>Quiebres de Stock Crítico (0 unidades/kg)</Text>
              </View>
              <Text style={styles.sosBlockSub}>
                Insumos agotados que pueden paralizar líneas de producción:
              </Text>

              <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
                {depletions.length === 0 ? (
                  <View style={styles.emptySosBox}>
                    <Ionicons color={colors.success} name="checkmark-done" size={20} />
                    <Text style={styles.emptySosText}>Sin quiebres de stock en MySQL</Text>
                  </View>
                ) : (
                  depletions.map((dep) => (
                    <View key={dep.id} style={styles.depletionCard}>
                      <View style={styles.depletionIconBox}>
                        <Ionicons color={colors.danger} name="close-circle" size={20} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.depletionName}>{dep.name}</Text>
                        <Text style={styles.depletionSub}>{dep.message}</Text>
                      </View>
                      <View style={styles.urgentBadge}>
                        <Text style={styles.urgentBadgeText}>0 STOCK</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color={colors.danger} name="warning" size={18} />
                <Text style={styles.sosBlockTitle}>Alertas S.O.S. en Carretera</Text>
                {sosSignals.length > 0 ? (
                  <View style={styles.sosCountBadge}>
                    <Text style={styles.sosCountBadgeText}>{sosSignals.length} ACTIVAS</Text>
                  </View>
                ) : null}
              </View>

              {sosSignals.length === 0 ? (
                <View style={styles.emptySosBox}>
                  <Ionicons color={colors.success} name="checkmark-done" size={24} />
                  <Text style={styles.emptySosText}>No hay emergencias de conductores en curso</Text>
                </View>
              ) : (
                <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
                  {sosSignals.map((sig) => {
                    const isBusy = actionLoadingId === `sos-${sig.id}`;
                    const hasGps = Boolean(
                      sig.maps_url || (sig.latitude != null && sig.longitude != null),
                    );
                    const formattedTime = sig.created_at
                      ? new Date(sig.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Activa';

                    return (
                      <View key={sig.id} style={styles.sosSignalCard}>
                        <View style={styles.sosSignalHead}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sosSignalDriver}>
                              🚨 {sig.driver_name}
                            </Text>
                            <Text style={styles.sosSignalLocation}>
                              {sig.title} · {sig.affected_entity}
                            </Text>
                          </View>
                          <Text style={styles.sosSignalTime}>{formattedTime}</Text>
                        </View>

                        <View style={styles.sosReasonBox}>
                          <Text style={styles.sosReasonLabel}>Motivo Reportado:</Text>
                          <Text style={styles.sosReasonText}>{sig.message}</Text>
                        </View>

                        <View style={styles.sosActionRow}>
                          {hasGps ? (
                            <Pressable
                              style={styles.sosMapBtn}
                              onPress={() => handleOpenGpsLocation(sig)}
                            >
                              <Ionicons color={colors.primary} name="location" size={15} />
                              <Text style={styles.sosMapBtnText}>Ver Ubicación GPS</Text>
                            </Pressable>
                          ) : null}

                          {sig.phone ? (
                            <Pressable
                              style={styles.sosCallBtn}
                              onPress={() => handleCallDriver(sig.phone!)}
                            >
                              <Ionicons color="#FFFFFF" name="call" size={15} />
                              <Text style={styles.sosCallBtnText}>Llamar</Text>
                            </Pressable>
                          ) : null}

                          <Pressable
                            disabled={isBusy}
                            style={styles.sosResolveBtn}
                            onPress={() => handleResolveSos(sig)}
                          >
                            {isBusy ? (
                              <ActivityIndicator color={colors.success} size="small" />
                            ) : (
                              <>
                                <Ionicons color="#047857" name="checkmark" size={15} />
                                <Text style={styles.sosResolveBtnText}>Atendida</Text>
                              </>
                            )}
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={styles.sosBlock}>
              <View style={styles.sosBlockHead}>
                <Ionicons color={colors.warning} name="power" size={18} />
                <Text style={styles.sosBlockTitle}>Switch de Emergencia · Bloqueo de Acceso</Text>
              </View>
              <Text style={styles.sosBlockSub}>
                Suspende temporalmente el acceso móvil a conductores u operarios ante incidencias graves o auditorías:
              </Text>

              <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                {users.map((u) => {
                  return (
                    <View
                      key={u.id}
                      style={[
                        styles.userSwitchRow,
                        !u.is_active && styles.userSwitchRowSuspended,
                      ]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={styles.userName}>{u.name}</Text>
                          <View
                            style={[
                              styles.userStatusPill,
                              u.is_active ? styles.userPillActive : styles.userPillSuspended,
                            ]}
                          >
                            <Text
                              style={[
                                styles.userStatusPillText,
                                u.is_active ? { color: '#047857' } : { color: colors.dangerDark },
                              ]}
                            >
                              {u.is_active ? 'ACTIVO' : 'SUSPENDIDO'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.userRoleText}>
                          {u.role_label} · {u.vehicle ?? 'Planta Central'}
                        </Text>
                      </View>

                      <Switch
                        disabled={false}
                        thumbColor={u.is_active ? colors.success : colors.danger}
                        trackColor={{ false: colors.dangerBorder, true: colors.successBorder }}
                        value={u.is_active}
                        onValueChange={() => handleToggleUserStatus(u)}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          </>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </Screen>
  );
}

function WarehouseActionHubScreen({ user }: { user: User | null }) {
  const [hubData, setHubData] = useState<WarehouseHubData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHub = useCallback(async () => {
    try {
      const res = await warehouseService.getHub();
      setError(null);
      setHubData(res);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    warehouseService
      .getHub()
      .then((res) => {
        if (!active) return;
        setError(null);
        setHubData(res);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      });

    return () => {
      active = false;
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadHub();
  }, [loadHub]);

  const firstName = user?.name?.split(' ')[0] ?? 'Auxiliar';
  const pickingsCount = hubData?.counts?.pickings ?? 0;

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.warehouseScroll}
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
        <View style={styles.whHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.whGreeting}>Hola, {firstName}</Text>
            <Text style={styles.whSub}>
              {hubData?.operator?.dock ?? 'Muelle Principal'} · {hubData?.operator?.shift ?? 'Turno Bodega Activo'}
            </Text>
          </View>
          <View style={styles.whRoleBadge}>
            <Ionicons color={colors.primary} name="cube" size={16} />
            <Text style={styles.whRoleText}>BODEGA</Text>
          </View>
        </View>

        {error ? (
          <View style={styles.adminErrorBanner}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.adminErrorTitle}>Sin conexión con la base de datos</Text>
              <Text style={styles.adminErrorSub}>{error}</Text>
            </View>
            <Pressable onPress={onRefresh} style={styles.adminRetryBtn}>
              <Text style={styles.adminRetryBtnText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.whButtonsContainer}>
          <Pressable
            onPress={() => router.push('/warehouse/picking')}
            style={({ pressed }) => [
              styles.whGiantBtn,
              styles.whBtnDispatch,
              pressed && styles.whGiantBtnPressed,
            ]}
          >
            <ExecutiveGradient variant="bright" />
            <View style={styles.whBtnContent}>
              <View style={[styles.whBtnIconBox, { backgroundColor: '#1E3A8A' }]}>
                <Ionicons color="#93C5FD" name="cube" size={34} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.whBtnTopRow}>
                  <Text style={styles.whBtnTitle}>📦 ALISTAMIENTO</Text>
                  <View style={styles.whBadgeBlue}>
                    <Text style={styles.whBadgeBlueText}>
                      {pickingsCount} {pickingsCount === 1 ? 'Pedido' : 'Pedidos'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.whBtnSub}>
                  Checklist por cliente sin escáner. Despacho rápido en estiba y descuento automático.
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/warehouse/audit-select')}
            style={({ pressed }) => [
              styles.whGiantBtn,
              styles.whBtnAudit,
              pressed && styles.whGiantBtnPressed,
            ]}
          >
            <ExecutiveGradient variant="deep" />
            <View style={styles.whBtnContent}>
              <View style={[styles.whBtnIconBox, { backgroundColor: '#173A6B' }]}>
                <Ionicons color="#93C5FD" name="clipboard" size={34} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.whBtnTopRow}>
                  <Text style={styles.whBtnTitle}>📋 AUDITORÍA</Text>
                  <View style={styles.whBadgeAmber}>
                    <Text style={styles.whBadgeAmberText}>Bifurcación Limpia</Text>
                  </View>
                </View>
                <Text style={styles.whBtnSub}>
                  ¿Qué área vas a auditar? Insumos (Modo Báscula) o Producto Terminado (Modo Conteo).
                </Text>
              </View>
            </View>
          </Pressable>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </Screen>
  );
}

function pickActiveDriverRoute(routes: DeliveryRoute[]): DeliveryRoute | null {
  if (!Array.isArray(routes) || routes.length === 0) return null;

  const inProgress = routes.find((r) => r.status === 'in_progress');
  if (inProgress) return inProgress;

  const pending = routes.find((r) => r.status === 'pending');
  if (pending) return pending;

  const completed = routes
    .filter((r) => r.status === 'completed')
    .sort((a, b) => Number(b.id) - Number(a.id));
  return completed[0] ?? routes[0] ?? null;
}

function filterOrdersForRoute(route: DeliveryRoute | null, pool: DeliveryOrder[]): DeliveryOrder[] {
  if (!route) return [];

  const stops = Array.isArray(route.stops) ? route.stops : [];
  const stopOrderIndex = new Map<number, number>();
  stops.forEach((stop, idx) => {
    stopOrderIndex.set(Number(stop.order_id), idx);
  });

  const matchedById = new Map<number, DeliveryOrder>();
  pool.forEach((order) => {
    const orderRouteId = order.route_id ?? order.route?.id ?? null;
    if (Number(orderRouteId) === Number(route.id) || stopOrderIndex.has(Number(order.id))) {
      matchedById.set(Number(order.id), order);
    }
  });

  stops.forEach((stop) => {
    const stopOrderId = Number(stop.order_id);
    if (!matchedById.has(stopOrderId)) {
      const stopAny = stop as any;
      matchedById.set(
        stopOrderId,
        offlineService.normalizeOrder({
          ...stopAny,
          id: stopOrderId,
          route_id: route.id,
          delivery_zone: stopAny.delivery_zone ?? route.delivery_zone,
          route: {
            id: route.id,
            route_code: route.route_code,
            delivery_zone: route.delivery_zone,
            destination: route.destination,
          },
        }),
      );
    }
  });

  return Array.from(matchedById.values()).sort((a, b) => {
    const idxA = stopOrderIndex.get(Number(a.id));
    const idxB = stopOrderIndex.get(Number(b.id));
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return Number(a.id) - Number(b.id);
  });
}

function DriverHomeScreen({ user }: { user: User | null }) {
  const [activeRoute, setActiveRoute] = useState<DeliveryRoute | null>(null);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [cashTally, setCashTally] = useState<number>(0);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sosVisible, setSosVisible] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [cachedRoute, localOrders, outbox, pendingCount] = await Promise.all([
        offlineService.getActiveRoute(),
        offlineService.getOrders(),
        offlineService.getOutbox(),
        offlineService.getPendingCount(),
      ]);

      const localRouteOrders = filterOrdersForRoute(cachedRoute, localOrders);
      setActiveRoute(cachedRoute);
      setOrders(localRouteOrders);
      setCashTally(offlineService.computeLiveCashTally(localRouteOrders, outbox));
      setPendingSyncCount(pendingCount);

      try {
        const [routesResult, ordersResult] = await Promise.all([
          deliveryService.getRoutes(),
          deliveryService.getOrders(),
        ]);

        const pickedRoute = pickActiveDriverRoute(routesResult.routes ?? []);
        await offlineService.saveActiveRoute(pickedRoute);

        const remoteOrders = ordersResult.orders ?? [];
        const mergedPool = filterOrdersForRoute(pickedRoute, remoteOrders);
        const remoteById = new Map(remoteOrders.map((o) => [Number(o.id), o]));
        const extraFromStops = mergedPool.filter((o) => !remoteById.has(Number(o.id)));

        await offlineService.saveOrders([...remoteOrders, ...extraFromStops]);

        const [syncedOrders, freshOutbox, freshPending] = await Promise.all([
          offlineService.getOrders(),
          offlineService.getOutbox(),
          offlineService.getPendingCount(),
        ]);

        const activeRouteOrders = filterOrdersForRoute(pickedRoute, syncedOrders);
        setActiveRoute(pickedRoute);
        setOrders(activeRouteOrders);
        setCashTally(offlineService.computeLiveCashTally(activeRouteOrders, freshOutbox));
        setPendingSyncCount(freshPending);
      } catch {
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleManualSync = useCallback(async () => {
    setSyncing(true);
    try {
      await offlineService.syncOutbox();
      const pending = await offlineService.getPendingCount();
      setPendingSyncCount(pending);
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const unsubscribe = offlineService.subscribe(() => {
      void loadData();
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void offlineService.syncOutbox().then(() => loadData());
      }
    });

    return () => {
      unsubscribe();
      appStateSub.remove();
    };
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void handleManualSync().finally(() => {
      void loadData();
    });
  }, [loadData, handleManualSync]);

  const openWaze = (order: DeliveryOrder) => {
    const lat = order.latitude;
    const lng = order.longitude;
    const rawAddress = order.destination ?? order.client_name ?? 'Centro';
    const popayanQuery = encodeURIComponent(`${rawAddress}, Popayán, Cauca, Colombia`);

    if (lat != null && lng != null) {
      const wazeUrl = `waze://?ll=${lat},${lng}&navigate=yes`;
      const mapsUrl =
        Platform.OS === 'ios'
          ? `maps://?daddr=${lat},${lng}`
          : `geo:${lat},${lng}?q=${lat},${lng}(${popayanQuery})`;

      Linking.canOpenURL(wazeUrl)
        .then((supported) => (supported ? Linking.openURL(wazeUrl) : Linking.openURL(mapsUrl)))
        .catch(() => {
          Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
          ).catch(() => undefined);
        });
      return;
    }

    const wazeTextUrl = `waze://?q=${popayanQuery}&navigate=yes`;
    const webMapsUrl = `https://www.google.com/maps/search/?api=1&query=${popayanQuery}`;

    Linking.canOpenURL(wazeTextUrl)
      .then((supported) => (supported ? Linking.openURL(wazeTextUrl) : Linking.openURL(webMapsUrl)))
      .catch(() => {
        Linking.openURL(webMapsUrl).catch(() => undefined);
      });
  };

  const openOrderDetail = (orderId: number | string) => {
    router.push({
      pathname: '/orders_delivery/[id]',
      params: { id: String(orderId) },
    });
  };

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'delivered').length;
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled').length;
  const pendingOrders = totalOrders - completedOrders - cancelledOrders;
  const progressPercent = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

  const firstName = user?.name?.split(' ')[0] ?? 'Conductor';
  const activeRouteSubtitle = activeRoute
    ? `Ruta Activa: ${activeRoute.route_code} · ${activeRoute.delivery_zone || 'Centro'}`
    : 'Sin ruta activa asignada';

  return (
    <Screen edges={['top']}>
      <View
        style={[
          styles.syncBanner,
          pendingSyncCount > 0 ? styles.syncBannerPending : styles.syncBannerOk,
        ]}
      >
        <View style={styles.syncBannerLeft}>
          <Ionicons
            color={pendingSyncCount > 0 ? '#B45309' : colors.success}
            name={pendingSyncCount > 0 ? 'cloud-offline' : 'cloud-done'}
            size={18}
          />
          <Text style={styles.syncBannerText}>
            {pendingSyncCount > 0
              ? `${pendingSyncCount} acción(es) pendiente(s) de sincronizar (Offline)`
              : 'Base de datos sincronizada con la oficina'}
          </Text>
        </View>
        {pendingSyncCount > 0 ? (
          <Pressable
            disabled={syncing}
            onPress={handleManualSync}
            style={styles.syncButton}
          >
            {syncing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.syncButtonText}>Sincronizar</Text>
            )}
          </Pressable>
        ) : null}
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
        <View style={styles.header}>
          <View style={{ flex: 1, paddingRight: spacing.sm }}>
            <Text style={styles.greeting}>Hola, {firstName}</Text>
            <Text adjustsFontSizeToFit minimumFontScale={0.85} numberOfLines={2} style={styles.routeLabel}>
              {activeRouteSubtitle}
            </Text>
          </View>
          <View style={styles.driverBadge}>
            <Ionicons color={colors.primary} name="shield-checkmark" size={16} />
            <Text style={styles.driverBadgeText}>EN RUTA</Text>
          </View>
        </View>

        <View style={styles.cashCard}>
          <ExecutiveGradient variant="deep" />
          <View style={styles.cashTopRow}>
            <View style={styles.cashIconBox}>
              <Ionicons color="#34D399" name="wallet" size={26} />
            </View>
            <View style={styles.cashTitleBox}>
              <Text style={styles.cashLabel}>ARQUEO DE BOLSILLO</Text>
              <Text style={styles.cashSubtitle}>
                Efectivo físico a entregar al supervisor
              </Text>
            </View>
          </View>

          <View style={styles.cashAmountBox}>
            <Text adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={styles.cashAmount}>
              {formatMoney(cashTally)}
            </Text>
          </View>

          <View style={styles.cashFooter}>
            <View style={styles.cashTipRow}>
              <Ionicons color="#34D399" name="checkmark-circle" size={16} />
              <Text style={styles.cashTip}>
                Cuadre instantáneo en cangurera al volver a base
              </Text>
            </View>
          </View>
        </View>

        <Card style={styles.progressCard}>
          <View style={styles.progressHead}>
            <View>
              <Text style={styles.progressTitle}>Progreso del Día</Text>
              <Text style={styles.progressSubtitle}>
                Entregas completadas: <Text style={styles.highlight}>{completedOrders}</Text> de {totalOrders}
              </Text>
            </View>
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>{progressPercent}%</Text>
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(progressPercent, 100)}%` },
              ]}
            >
              <ExecutiveGradient variant="progress" />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {completedOrders}
              </Text>
              <Text style={styles.statLabel}>Entregados</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.warning }]}>
                {pendingOrders}
              </Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.danger }]}>
                {cancelledOrders}
              </Text>
              <Text style={styles.statLabel}>Novedad/Rechazo</Text>
            </View>
          </View>
        </Card>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Entregas Asignadas Hoy</Text>
          <Text style={styles.sectionCount}>{orders.length} clientes</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Cargando ruta de hoy…</Text>
          </View>
        ) : orders.length === 0 ? (
          <Card>
            <EmptyState
              icon="navigate-outline"
              title="Sin entregas asignadas"
              message="Cuando el Supervisor Logístico libere pedidos a tu ruta, aparecerán aquí automáticamente."
            />
          </Card>
        ) : (
          orders.map((order, index) => {
            const isDelivered = order.status === 'delivered';
            const isCancelled = order.status === 'cancelled';

            return (
              <Pressable
                key={String(order.id ?? index)}
                onPress={() => openOrderDetail(order.id)}
                style={({ pressed }) => [
                  styles.orderCard,
                  isDelivered && styles.orderCardDelivered,
                  isCancelled && styles.orderCardCancelled,
                  pressed && styles.orderCardPressed,
                ]}
              >
                <View style={styles.orderTopRow}>
                  <View style={styles.orderIndexBadge}>
                    <Text style={styles.orderIndexText}>#{index + 1}</Text>
                  </View>
                  <View style={styles.clientInfo}>
                    <Text style={styles.clientName} numberOfLines={1}>
                      {order.client_name ?? `Pedido #${order.id}`}
                    </Text>
                    <Text style={styles.clientAddress} numberOfLines={2}>
                      {order.destination ?? 'Dirección sin especificar'}
                    </Text>
                  </View>
                  <StatusPill
                    label={
                      isDelivered
                        ? 'Entregado'
                        : isCancelled
                          ? 'Cancelado'
                          : 'Pendiente'
                    }
                    tone={statusTone(order.status)}
                  />
                </View>

                <View style={styles.orderBottomRow}>
                  <View style={styles.amountBox}>
                    <Text style={styles.amountLabel}>Monto a cobrar:</Text>
                    <Text style={styles.orderAmount}>
                      {formatMoney(order.amount)}
                    </Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        openWaze(order);
                      }}
                      style={styles.wazeSmallButton}
                    >
                      <Ionicons color={colors.primary} name="navigate" size={16} />
                      <Text style={styles.wazeSmallText}>Waze</Text>
                    </Pressable>

                    <View
                      style={[
                        styles.openDetailButton,
                        isDelivered ? styles.openDetailButtonDelivered : styles.openDetailButtonPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.openDetailText,
                          isDelivered ? styles.openDetailTextDelivered : styles.openDetailTextPending,
                        ]}
                      >
                        {isDelivered ? 'Ver Remisión' : 'Entregar'}
                      </Text>
                      <Ionicons
                        color={isDelivered ? colors.textSecondary : '#FFFFFF'}
                        name={isDelivered ? 'document-text-outline' : 'chevron-forward'}
                        size={16}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}

        <View style={{ height: 130 }} />
      </ScrollView>

      <View style={styles.floatingSosContainer}>
        <Pressable
          onPress={() => setSosVisible(true)}
          style={({ pressed }) => [
            styles.sosButton,
            pressed && styles.sosButtonPressed,
          ]}
        >
          <View style={styles.sosPulseIcon}>
            <Ionicons color="#FFFFFF" name="alert-circle" size={28} />
          </View>
          <View style={styles.sosTextBox}>
            <Text style={styles.sosTitle}>BOTÓN S.O.S.</Text>
            <Text style={styles.sosSubtitle}>Pánico Logístico Inmediato</Text>
          </View>
          <Ionicons color="#FFFFFF" name="chevron-forward" size={24} />
        </Pressable>
      </View>

      <SosModal onClose={() => setSosVisible(false)} visible={sosVisible} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },

  adminHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  adminGreeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  adminSub: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  adminHeaderCard: {
    backgroundColor: colors.executiveDeep,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#1E3A8A',
    borderTopColor: '#3B82F6',
    borderBottomWidth: 3,
    gap: spacing.sm,
    overflow: 'hidden',
    ...executiveShadow,
  },
  adminHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  adminAvatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#173A6B',
    borderWidth: 1.5,
    borderColor: '#60A5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminHeaderName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  adminHeaderRole: {
    color: '#BFDBFE',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  liveIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#173A6B',
    borderWidth: 1,
    borderColor: '#60A5FA',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  liveIndicatorText: {
    color: '#EFF6FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  adminHeaderBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#1E3A8A',
    paddingTop: spacing.xs,
  },
  adminHeaderTagline: {
    color: '#DBEAFE',
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },

  sectionHeaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionHeaderTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.7,
    flex: 1,
  },
  pendingCountPill: {
    backgroundColor: colors.warning,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  pendingCountPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },

  financialCardsCol: {
    gap: spacing.md,
  },
  cmdCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...softShadow,
  },
  cmdCardCash: {
    borderColor: colors.successBorder,
  },
  cmdCardRoutes: {
    borderColor: colors.primaryBorder,
  },
  cmdCardInventory: {
    borderColor: '#C7D2FE',
  },
  cmdCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cmdIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cmdCardLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  cmdCardSub: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  cmdCardAmount: {
    color: colors.executiveDeep,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.3,
    textAlign: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
    fontVariant: ['tabular-nums'],
  },
  cmdCardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.xs,
  },
  cmdCardFootText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  routePercentBadge: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  routePercentBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },

  emptyApprovalsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.successBorder,
    alignItems: 'center',
    gap: spacing.xs,
    ...softShadow,
  },
  emptyApprovalsTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyApprovalsSub: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
  approvalHotCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    ...softShadow,
  },
  approvalHotHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  approvalTypeBadge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  approvalTypeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  approvalHotTime: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  approvalHotTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  approvalHotDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  approvalHotMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.md,
  },
  approvalMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  approvalMetaText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  approvalMetaAmount: {
    color: '#B45309',
    fontSize: 13,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  giantActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  giantActionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giantActionPressed: {
    transform: [{ translateY: 1 }, { scale: 0.99 }],
    opacity: 0.9,
  },
  giantActionReject: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderBottomWidth: 2,
  },
  giantActionRejectText: {
    color: colors.dangerDark,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  giantActionApprove: {
    backgroundColor: colors.success,
    borderTopWidth: 1,
    borderTopColor: '#6EE7B7',
    borderBottomWidth: 3,
    borderBottomColor: '#047857',
  },
  giantActionApproveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },

  sosBlock: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    gap: spacing.xs,
    marginTop: spacing.xs,
    ...softShadow,
  },
  sosBlockHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sosBlockTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    flex: 1,
  },
  sosBlockSub: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  depletionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.lg,
    padding: spacing.sm,
  },
  depletionIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  depletionName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  depletionSub: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  zeroStock: {
    color: colors.dangerDark,
    fontWeight: '900',
  },
  urgentBadge: {
    backgroundColor: colors.danger,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  urgentBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  sosCountBadge: {
    backgroundColor: colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  sosCountBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  emptySosBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  emptySosText: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '600',
  },
  sosSignalCard: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1.5,
    borderColor: colors.dangerBorder,
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
    gap: spacing.xs,
  },
  sosSignalHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sosSignalDriver: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  sosSignalLocation: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  sosSignalTime: {
    color: colors.dangerDark,
    fontSize: 11,
    fontWeight: '800',
  },
  sosReasonBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    padding: spacing.xs + 2,
    borderRadius: radius.md,
  },
  sosReasonLabel: {
    color: colors.dangerDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sosReasonText: {
    color: colors.text,
    fontSize: 12,
    marginTop: 2,
  },
  sosActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  sosMapBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosMapBtnText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  sosCallBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.danger,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosCallBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  adminErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
  },
  adminErrorTitle: {
    color: colors.dangerDark,
    fontSize: 13,
    fontWeight: '800',
  },
  adminErrorSub: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  adminRetryBtn: {
    backgroundColor: colors.danger,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  adminRetryBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  sosResolveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.successBorder,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  sosResolveBtnText: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '800',
  },

  userSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userSwitchRowSuspended: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  userName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  userRoleText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  userStatusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  userPillActive: {
    backgroundColor: colors.successSoft,
  },
  userPillSuspended: {
    backgroundColor: colors.dangerSoft,
  },
  userStatusPillText: {
    fontSize: 9,
    fontWeight: '900',
  },

  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderBottomWidth: 1,
  },
  syncBannerOk: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  syncBannerPending: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  syncBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
  },
  syncBannerText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  syncButton: {
    backgroundColor: '#D97706',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  syncButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  greeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  routeLabel: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  driverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  driverBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  cashCard: {
    backgroundColor: colors.executiveDeep,
    borderWidth: 1,
    borderColor: '#1E3A8A',
    borderTopColor: '#60A5FA',
    borderBottomWidth: 4,
    borderBottomColor: '#091A32',
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    overflow: 'hidden',
    ...executiveShadow,
  },
  cashTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cashIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#173A6B',
    borderWidth: 1,
    borderColor: '#60A5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashTitleBox: {
    flex: 1,
  },
  cashLabel: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  cashSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  cashAmountBox: {
    backgroundColor: '#091A32',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  cashAmount: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  cashFooter: {
    borderTopWidth: 1,
    borderTopColor: '#1E3A8A',
    paddingTop: spacing.xs,
  },
  cashTipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cashTip: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: '600',
  },
  progressCard: {
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  progressSubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  highlight: {
    color: colors.primary,
    fontWeight: '800',
  },
  percentBadge: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
  },
  percentText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  progressBarTrack: {
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: spacing.xs,
  },
  statBox: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionCount: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  orderCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
    ...softShadow,
  },
  orderCardDelivered: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    opacity: 0.9,
  },
  orderCardCancelled: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
    opacity: 0.9,
  },
  orderCardPressed: {
    transform: [{ scale: 0.99 }],
    borderColor: colors.primary,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  orderIndexBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  orderIndexText: {
    color: colors.executiveDeep,
    fontSize: 13,
    fontWeight: '900',
  },
  clientInfo: {
    flex: 1,
    gap: 3,
  },
  clientName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  clientAddress: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  orderBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  amountBox: {
    gap: 2,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  orderAmount: {
    color: colors.executiveDeep,
    fontSize: 17,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wazeSmallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  wazeSmallText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  openDetailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  openDetailButtonPending: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryPressed,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    ...executiveShadow,
  },
  openDetailButtonDelivered: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1,
  },
  openDetailText: {
    fontSize: 13,
    fontWeight: '800',
  },
  openDetailTextPending: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  openDetailTextDelivered: {
    color: colors.textSecondary,
    fontWeight: '700',
  },
  floatingSosContainer: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
  },
  sosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: '#991B1B',
    borderTopColor: '#FCA5A5',
    borderBottomWidth: 4,
    borderBottomColor: '#991B1B',
    borderRadius: radius.xl,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    ...dangerShadow,
  },
  sosButtonPressed: {
    backgroundColor: colors.dangerDark,
    transform: [{ translateY: 2 }, { scale: 0.99 }],
  },
  sosPulseIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B91C1C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTextBox: {
    flex: 1,
  },
  sosTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sosSubtitle: {
    color: '#FEE2E2',
    fontSize: 12,
    fontWeight: '600',
  },

  warehouseScroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  whHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  whGreeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  whSub: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  whRoleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  whRoleText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  whButtonsContainer: {
    gap: 16,
    marginTop: spacing.xs,
  },
  whGiantBtn: {
    borderRadius: radius.xl,
    padding: spacing.md,
    minHeight: 126,
    justifyContent: 'center',
    overflow: 'hidden',
    ...executiveShadow,
  },
  whGiantBtnPressed: {
    opacity: 0.94,
    transform: [{ translateY: 2 }, { scale: 0.99 }],
  },
  whBtnReception: {
    backgroundColor: colors.success,
    borderWidth: 1,
    borderColor: '#047857',
  },
  whBtnDispatch: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryPressed,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 4,
    borderBottomColor: '#1E3A8A',
  },
  whBtnAudit: {
    backgroundColor: colors.executiveDeep,
    borderWidth: 1,
    borderColor: '#1E3A8A',
    borderTopColor: '#60A5FA',
    borderBottomWidth: 4,
    borderBottomColor: '#091A32',
  },
  whBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  whBtnIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#60A5FA',
  },
  whBtnTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  whBtnTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  whBtnSub: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  whBadgeGreen: {
    backgroundColor: '#047857',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  whBadgeGreenText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  whBadgeBlue: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  whBadgeBlueText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  whBadgeAmber: {
    backgroundColor: '#173A6B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#60A5FA',
  },
  whBadgeAmberText: {
    color: '#EFF6FF',
    fontSize: 11,
    fontWeight: '800',
  },
});
