import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import { colors, executiveShadow, radius, softShadow, spacing } from '@/constants/theme';

export default function WarehouseAuditSelectScreen() {
  const insets = useSafeAreaInsets();

  const handleSelectMission = (nature: 'INSUMO' | 'PRODUCTO_TERMINADO') => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }
    router.push({
      pathname: '/warehouse/audit',
      params: { nature },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color={colors.executiveDeep} name="arrow-back" size={22} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Auditoría de Inventario</Text>
          <Text style={styles.headerSub}>Selección de Misión de Conteo</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>MISIÓN</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.promptCard}>
          <Text style={styles.promptQuestion}>¿Qué área vas a auditar?</Text>
          <Text style={styles.promptDesc}>
            Selecciona el tipo de inventario físico para cargar la lista guiada sin amontonamiento ni confusión visual:
          </Text>
        </View>

        <Pressable
          onPress={() => handleSelectMission('INSUMO')}
          style={({ pressed }) => [
            styles.giantMissionBtn,
            styles.missionBtnInsumos,
            pressed && styles.missionBtnPressed,
          ]}
        >
          <View style={styles.btnContentRow}>
            <View style={styles.iconContainerGreen}>
              <ExecutiveGradient variant="success" />
              <Ionicons color="#FFFFFF" name="scale" size={36} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <Text style={styles.missionTitle}>🌾 Insumos / Materia Prima</Text>
                <View style={styles.badgeGreen}>
                  <Text style={styles.badgeGreenText}>Modo Báscula</Text>
                </View>
              </View>
              <Text style={styles.missionDesc}>
                Carnes (bola negra, pernil), pollo a granel, harina y canecas líquidas.
              </Text>
              <View style={styles.ruleNoticeRow}>
                <Ionicons color={colors.success} name="checkmark-done" size={14} />
                <Text style={styles.ruleNoticeText}>
                  Solo Kilogramos y Litros (Kg / L) · Cero cajas o pacas
                </Text>
              </View>
            </View>
          </View>
        </Pressable>

        <Pressable
          onPress={() => handleSelectMission('PRODUCTO_TERMINADO')}
          style={({ pressed }) => [
            styles.giantMissionBtn,
            styles.missionBtnPT,
            pressed && styles.missionBtnPressed,
          ]}
        >
          <View style={styles.btnContentRow}>
            <View style={styles.iconContainerBlue}>
              <ExecutiveGradient variant="bright" />
              <Ionicons color="#FFFFFF" name="cube" size={36} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <Text style={styles.missionTitle}>📦 Producto Terminado</Text>
                <View style={styles.badgeBlue}>
                  <Text style={styles.badgeBlueText}>Modo Conteo</Text>
                </View>
              </View>
              <Text style={styles.missionDesc}>
                Embutidos empacados, pacas de gaseosa, aceites embotellados y snacks.
              </Text>
              <View style={styles.ruleNoticeRow}>
                <Ionicons color={colors.primary} name="checkmark-done" size={14} />
                <Text style={styles.ruleNoticeText}>
                  Solo Cantidades Cerradas (Cajas / Pacas) · Cero pesos o gramos
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  headerBadge: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  headerBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
  },
  content: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 18,
  },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...softShadow,
  },
  promptQuestion: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  promptDesc: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  giantMissionBtn: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    minHeight: 138,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    ...softShadow,
  },
  missionBtnInsumos: {
    borderColor: colors.successBorder,
    borderBottomColor: '#6EE7B7',
  },
  missionBtnPT: {
    borderColor: colors.primaryBorder,
    borderBottomColor: '#93C5FD',
  },
  missionBtnPressed: {
    opacity: 0.94,
    transform: [{ translateY: 2 }, { scale: 0.99 }],
  },
  btnContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconContainerGreen: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.success,
    borderTopWidth: 1,
    borderTopColor: '#6EE7B7',
    borderBottomWidth: 3,
    borderBottomColor: '#047857',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...softShadow,
  },
  iconContainerBlue: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...executiveShadow,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  missionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    flexShrink: 1,
  },
  badgeGreen: {
    backgroundColor: colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  badgeGreenText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '800',
  },
  badgeBlue: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  badgeBlueText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  missionDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  ruleNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  ruleNoticeText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
});
