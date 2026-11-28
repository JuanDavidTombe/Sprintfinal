import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing } from '@/constants/theme';
import { adminService, type ApprovalItem } from '@/services/admin.service';
import { getApiErrorMessage } from '@/utils/errors';
import { formatMoney } from '@/utils/format';

type FilterType = 'PENDING' | 'APPROVED' | 'REJECTED' | 'all';

export default function ApprovalsScreen() {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [filter, setFilter] = useState<FilterType>('PENDING');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadApprovals = useCallback(async () => {
    try {
      const data = await adminService.getApprovals(filter);
      setError(null);
      setApprovals(data.approvals);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    let active = true;
    adminService
      .getApprovals(filter)
      .then((data) => {
        if (!active) return;
        setError(null);
        setApprovals(data.approvals);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filter]);

  const handleSelectFilter = (next: FilterType) => {
    setError(null);
    setLoading(true);
    setFilter(next);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void loadApprovals();
  }, [loadApprovals]);

  const handleAction = (item: ApprovalItem, action: 'approve' | 'reject') => {
    const itemId = String(item.id);
    const actionLabel = action === 'approve' ? 'Autorizar' : 'Rechazar';
    const isUserReg = item.event_type === 'USER_REGISTRATION';
    const msg = isUserReg
      ? `¿Confirmas ${action === 'approve' ? 'habilitar el acceso a planta' : 'rechazar el registro'} de ${item.requester_name} (${item.requester_role})?`
      : `Estás a punto de ${action === 'approve' ? 'autorizar' : 'rechazar'} la solicitud de ${item.requester_name} por valor de ${formatMoney(item.amount)}.`;

    Alert.alert(
      `¿${actionLabel} Solicitud?`,
      msg,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: actionLabel,
          style: action === 'reject' ? 'destructive' : 'default',
          onPress: async () => {
            setProcessingId(itemId);
            try {
              const updated = await adminService.actionApproval(itemId, action);
              setApprovals((prev) =>
                prev.map((a) => (String(a.id) === itemId ? updated : a)),
              );
              Alert.alert('Éxito', action === 'approve' ? 'Solicitud autorizada correctamente' : 'Solicitud rechazada');
            } catch (err) {
              Alert.alert('Error', getApiErrorMessage(err));
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  const pendingCount = approvals.filter((a) => a.status === 'PENDING').length;

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        subtitle="Autorización de personal RBAC, cupos y mermas"
        title="Centro de Aprobaciones"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => handleSelectFilter('PENDING')}
          style={[styles.filterChip, filter === 'PENDING' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'PENDING' && styles.filterTextActive]}>
            Pendientes {pendingCount > 0 ? `(${pendingCount})` : ''}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('all')}
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Todas
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('APPROVED')}
          style={[styles.filterChip, filter === 'APPROVED' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'APPROVED' && styles.filterTextActive]}>
            Autorizadas
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectFilter('REJECTED')}
          style={[styles.filterChip, filter === 'REJECTED' && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === 'REJECTED' && styles.filterTextActive]}>
            Rechazadas
          </Text>
        </Pressable>
      </ScrollView>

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
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Cargando bandeja de aprobaciones…</Text>
          </View>
        ) : error ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={44} />
            <Text style={styles.emptyTitle}>Sin conexión con el servidor</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadApprovals();
              }}
              style={[styles.filterChip, styles.filterChipActive, { marginTop: 6 }]}
            >
              <Text style={styles.filterTextActive}>Reintentar</Text>
            </Pressable>
          </Card>
        ) : approvals.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.textMuted} name="checkmark-done-circle-outline" size={44} />
            <Text style={styles.emptyTitle}>Bandeja al Día</Text>
            <Text style={styles.emptySubtitle}>
              No hay solicitudes de personal ni operaciones pendientes de autorización.
            </Text>
          </Card>
        ) : (
          approvals.map((item) => {
            const isPending = item.status === 'PENDING';
            const isApproved = item.status === 'APPROVED';
            const isRejected = item.status === 'REJECTED';
            const isProcessing = processingId === item.id;
            const isUserReg = item.event_type === 'USER_REGISTRATION';

            const badgeColor = isUserReg
              ? colors.primary
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? colors.info
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? colors.warning
                  : colors.danger;

            const badgeIcon = isUserReg
              ? 'person-add'
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? 'card'
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? 'trash-bin'
                  : 'close-circle';

            const badgeLabel = isUserReg
              ? 'ALTA DE PERSONAL · RBAC'
              : item.event_type === 'CREDIT_LIMIT_EXCEEDED'
                ? 'CUPO CRÉDITO B2B'
                : item.event_type === 'HIGH_VALUE_WASTE'
                  ? 'MERMA PLANTA'
                  : 'ANULACIÓN RUTA';

            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  isUserReg && isPending && styles.cardUserReg,
                  isApproved && styles.cardApproved,
                  isRejected && styles.cardRejected,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <View style={styles.typeBadge}>
                      <Ionicons color={badgeColor} name={badgeIcon as any} size={13} />
                      <Text style={[styles.typeBadgeText, { color: badgeColor }]}>
                        {badgeLabel}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        isApproved && styles.statusBadgeApproved,
                        isRejected && styles.statusBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          isApproved && { color: colors.success },
                          isRejected && { color: colors.dangerDark },
                        ]}
                      >
                        {item.status_label}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                </View>

                <View style={styles.amountBox}>
                  <View style={styles.amountInfo}>
                    <Text style={styles.amountLabel}>
                      {isUserReg ? 'ROL SOLICITADO' : 'MONTO IMPLICADO (COP)'}
                    </Text>
                    <Text style={[styles.amountText, isUserReg && { fontSize: 16, color: colors.primary }]}>
                      {isUserReg ? item.requester_role : formatMoney(item.amount)}
                    </Text>
                  </View>
                  <View style={styles.requesterInfo}>
                    <Text style={styles.requesterLabel}>SOLICITANTE</Text>
                    <Text style={styles.requesterName}>
                      {item.requester_name}
                    </Text>
                    <Text style={styles.requesterRole}>
                      {isUserReg ? (item.target_client ?? 'Nuevo Ingreso') : item.requester_role}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailsRow}>
                  <Ionicons color={colors.textMuted} name="information-circle-outline" size={16} />
                  <Text style={styles.detailsText}>{item.details}</Text>
                </View>

                {isPending ? (
                  <View style={styles.actionsRow}>
                    <Pressable
                      disabled={isProcessing}
                      onPress={() => handleAction(item, 'approve')}
                      style={({ pressed }) => [
                        styles.btnApprove,
                        pressed && styles.btnApprovePressed,
                      ]}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Ionicons color="#FFFFFF" name="checkmark-circle" size={18} />
                          <Text style={styles.btnApproveText}>
                            {isUserReg ? 'Habilitar Acceso' : 'Autorizar'}
                          </Text>
                        </>
                      )}
                    </Pressable>

                    <Pressable
                      disabled={isProcessing}
                      onPress={() => handleAction(item, 'reject')}
                      style={({ pressed }) => [
                        styles.btnReject,
                        pressed && styles.btnRejectPressed,
                      ]}
                    >
                      {isProcessing ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Ionicons color="#FFFFFF" name="close-circle" size={18} />
                          <Text style={styles.btnRejectText}>Rechazar</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.resolutionBox}>
                    <Ionicons
                      color={isApproved ? '#10B981' : '#EF4444'}
                      name={isApproved ? 'shield-checkmark' : 'shield-half'}
                      size={15}
                    />
                    <Text style={styles.resolutionText}>
                      {isApproved
                        ? `Autorizado por ${item.reviewed_by ?? 'Administrador'}`
                        : `Rechazado por ${item.reviewed_by ?? 'Administrador'}`}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    flexGrow: 0,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    gap: spacing.xs + 2,
  },
  filterChip: {
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '900',
  },
  scroll: {
    padding: spacing.sm + 4,
    gap: spacing.sm + 4,
    paddingBottom: spacing.xl + 12,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.lg + 4,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm + 6,
    gap: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardUserReg: {
    borderColor: colors.primaryBorder,
  },
  cardApproved: {
    borderColor: colors.successBorder,
    backgroundColor: colors.successSoft,
  },
  cardRejected: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
    opacity: 0.92,
  },
  cardHeader: {
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 2,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  typeBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statusBadge: {
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  statusBadgeApproved: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  statusBadgeRejected: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  statusBadgeText: {
    color: '#B45309',
    fontSize: 10,
    fontWeight: '800',
  },
  itemTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  itemDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amountInfo: {
    gap: 2,
    flex: 1,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  amountText: {
    color: colors.executiveDeep,
    fontSize: 19,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  requesterInfo: {
    alignItems: 'flex-end',
    gap: 1,
  },
  requesterLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  requesterName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  requesterRole: {
    color: colors.textMuted,
    fontSize: 11,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  detailsText: {
    color: colors.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  btnApprove: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.success,
    borderTopWidth: 1,
    borderTopColor: '#6EE7B7',
    borderBottomWidth: 3,
    borderBottomColor: '#047857',
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  btnApprovePressed: {
    backgroundColor: '#047857',
    transform: [{ translateY: 1 }, { scale: 0.99 }],
  },
  btnApproveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  btnReject: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.danger,
    borderTopWidth: 1,
    borderTopColor: '#FCA5A5',
    borderBottomWidth: 3,
    borderBottomColor: '#991B1B',
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
  },
  btnRejectPressed: {
    backgroundColor: colors.dangerDark,
    transform: [{ translateY: 1 }, { scale: 0.99 }],
  },
  btnRejectText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  resolutionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  resolutionText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
