import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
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
import { adminService, type CriticalAlertItem } from '@/services/admin.service';
import { getApiErrorMessage } from '@/utils/errors';

export default function CriticalAlertsScreen() {
  const [alerts, setAlerts] = useState<CriticalAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await adminService.getCriticalAlerts();
      setError(null);
      setAlerts(data.alerts);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getCriticalAlerts()
      .then((data) => {
        if (!active) return;
        setError(null);
        setAlerts(data.alerts);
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
    void loadAlerts();
  }, [loadAlerts]);

  const handleDismiss = async (alertItem: CriticalAlertItem) => {
    Alert.alert(
      '¿Marcar como Atendida?',
      `Confirmas que la situación de "${alertItem.title}" ya fue gestionada.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Marcar Atendida',
          onPress: async () => {
            try {
              await adminService.dismissCriticalAlert(alertItem.id);
              setAlerts((prev) =>
                prev.map((a) => (a.id === alertItem.id ? { ...a, dismissed: true } : a)),
              );
            } catch (err) {
              Alert.alert('Error', getApiErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        subtitle="Monitoreo Macro de Riesgos Operativos"
        title="Alertas Críticas"
      />

      <View style={styles.bannerInfo}>
        <Ionicons color="#38BDF8" name="filter" size={16} />
        <Text style={styles.bannerText}>
          Filtro Macro Activo: Se excluyen pinchazos y microincidencias. Solo se notifican quiebres de stock, rutas en riesgo &gt;40% o cuarentenas sanitarias.
        </Text>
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
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Analizando alertas críticas del sistema…</Text>
          </View>
        ) : error ? (
          <Card style={styles.emptyCard}>
            <Ionicons color={colors.danger} name="cloud-offline-outline" size={48} />
            <Text style={styles.emptyTitle}>Sin conexión con el servidor</Text>
            <Text style={styles.emptySubtitle}>{error}</Text>
            <Pressable
              onPress={() => {
                setLoading(true);
                void loadAlerts();
              }}
              style={[styles.btnDismiss, { paddingHorizontal: spacing.lg, marginTop: 6 }]}
            >
              <Ionicons color="#FFFFFF" name="refresh" size={16} />
              <Text style={styles.btnDismissText}>Reintentar</Text>
            </Pressable>
          </Card>
        ) : alerts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons color="#10B981" name="shield-checkmark" size={54} />
            <Text style={styles.emptyTitle}>Operación en Estado Óptimo</Text>
            <Text style={styles.emptySubtitle}>
              No hay alertas macro activas. Rutas a tiempo, stock de materias primas asegurado y cero lotes en cuarentena.
            </Text>
          </Card>
        ) : (
          alerts.map((item) => {
            const isDismissed = item.dismissed;
            const isEmergency = item.severity === 'EMERGENCY';

            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  isEmergency && styles.cardEmergency,
                  isDismissed && styles.cardDismissed,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.categoryBadge,
                        item.category.includes('SANITARIA') && {
                          backgroundColor: colors.dangerSoft,
                          borderColor: colors.dangerBorder,
                        },
                        item.category.includes('PRODUCCIÓN') && {
                          backgroundColor: colors.warningSoft,
                          borderColor: colors.warningBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        color={
                          item.category.includes('SANITARIA')
                            ? colors.dangerDark
                            : item.category.includes('PRODUCCIÓN')
                              ? '#B45309'
                              : colors.primary
                        }
                        name={
                          item.category.includes('SANITARIA')
                            ? 'warning'
                            : item.category.includes('PRODUCCIÓN')
                              ? 'cube'
                              : 'git-branch'
                        }
                        size={14}
                      />
                      <Text
                        style={[
                          styles.categoryText,
                          {
                            color: item.category.includes('SANITARIA')
                              ? colors.dangerDark
                              : item.category.includes('PRODUCCIÓN')
                                ? '#B45309'
                                : colors.primary,
                          },
                        ]}
                      >
                        {item.category}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.severityBadge,
                        isEmergency && styles.severityEmergency,
                        isDismissed && styles.severityDismissed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.severityText,
                          isEmergency && { color: '#FFFFFF' },
                          isDismissed && { color: colors.textMuted },
                        ]}
                      >
                        {isDismissed ? 'ATENDIDA' : item.severity}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{item.title}</Text>
                </View>

                <Text style={styles.message}>{item.message}</Text>

                <View style={styles.impactBox}>
                  <View style={styles.impactRow}>
                    <Text style={styles.impactLabel}>AFECTADO:</Text>
                    <Text style={styles.impactValue}>{item.affected_entity}</Text>
                  </View>
                  <View style={styles.impactRow}>
                    <Text style={styles.impactLabel}>DETONANTE:</Text>
                    <Text style={styles.impactValue}>{item.trigger_reason}</Text>
                  </View>
                </View>

                {item.type === 'SOS_ALERT' && (item.maps_url || (item.latitude != null && item.longitude != null)) ? (
                  <Pressable
                    onPress={() => {
                      const url =
                        item.maps_url ||
                        `https://maps.google.com/?q=${item.latitude},${item.longitude}`;
                      Linking.openURL(url).catch(() =>
                        Alert.alert('Error', 'No se pudo abrir la aplicación de mapas.'),
                      );
                    }}
                    style={({ pressed }) => [
                      styles.btnMap,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Ionicons color={colors.primary} name="location" size={18} />
                    <Text style={styles.btnMapText}>Ver Ubicación GPS</Text>
                  </Pressable>
                ) : null}

                {!isDismissed ? (
                  <Pressable
                    onPress={() => handleDismiss(item)}
                    style={({ pressed }) => [
                      styles.btnDismiss,
                      pressed && styles.btnDismissPressed,
                    ]}
                  >
                    <Ionicons color="#FFFFFF" name="checkmark-done" size={18} />
                    <Text style={styles.btnDismissText}>Marcar como Atendida</Text>
                  </Pressable>
                ) : (
                  <View style={styles.dismissedRow}>
                    <Ionicons color={colors.textMuted} name="checkmark-circle-outline" size={16} />
                    <Text style={styles.dismissedText}>Alerta atendida por supervisión</Text>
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
  bannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bannerText: {
    color: colors.executiveDeep,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  scroll: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl + 20,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl + 10,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md + 2,
    gap: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.dangerBorder,
  },
  cardEmergency: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
    shadowColor: '#991B1B',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  cardDismissed: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
    opacity: 0.78,
  },
  cardHeader: {
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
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
  categoryText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  severityBadge: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  severityEmergency: {
    backgroundColor: colors.danger,
    borderColor: colors.dangerDark,
  },
  severityDismissed: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
  },
  severityText: {
    color: colors.dangerDark,
    fontSize: 11,
    fontWeight: '900',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  message: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  impactBox: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.sm + 4,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  impactRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs + 2,
  },
  impactLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    minWidth: 80,
  },
  impactValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  btnMap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.lg,
  },
  btnMapText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  btnDismiss: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.lg,
  },
  btnDismissPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ translateY: 1 }],
  },
  btnDismissText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  dismissedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.xs,
  },
  dismissedText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
