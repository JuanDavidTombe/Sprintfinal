import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, executiveShadow, radius, softShadow, spacing } from '@/constants/theme';

interface CustomNumpadProps {
  value: string;
  onChange: (val: string) => void;
  onConfirm?: (val: string) => void;
  onCancel?: () => void;
  allowDecimal?: boolean;
  confirmLabel?: string;
  confirmColor?: string;
  title?: string;
  subtitle?: string;
  unit?: string;
  maxDigits?: number;
}

export function CustomNumpad({
  value,
  onChange,
  onConfirm,
  onCancel,
  allowDecimal = true,
  confirmLabel = 'Confirmar',
  confirmColor = colors.primary,
  title,
  subtitle,
  unit,
  maxDigits = 8,
}: CustomNumpadProps) {
  const handleDigit = (digit: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
    }

    if (value.length >= maxDigits) return;

    if (digit === '.') {
      if (!allowDecimal) return;
      if (value.includes('.')) return;
      onChange(value ? `${value}.` : '0.');
      return;
    }

    if (value === '0') {
      onChange(digit);
    } else {
      onChange(`${value}${digit}`);
    }
  };

  const handleBackspace = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
    }

    if (!value || value.length <= 1) {
      onChange('');
    } else {
      onChange(value.slice(0, -1));
    }
  };

  const handleClear = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
    }
    onChange('');
  };

  const handleConfirmPress = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
    }
    if (onConfirm) {
      onConfirm(value || '0');
    }
  };

  const renderKey = (label: string, onPress: () => void, isSpecial = false) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.keyButton,
        isSpecial && styles.specialKey,
        pressed && styles.keyPressed,
      ]}
    >
      <Text style={[styles.keyText, isSpecial && styles.specialKeyText]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      )}

      <View style={styles.displayContainer}>
        <View style={styles.displayRow}>
          <Text style={styles.displayText}>{value || '0'}</Text>
          {unit ? <Text style={styles.unitText}>{unit}</Text> : null}
        </View>
        {value.length > 0 && (
          <Pressable onPress={handleClear} style={styles.clearBadge}>
            <Text style={styles.clearBadgeText}>Limpiar</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.grid}>
        <View style={styles.row}>
          {renderKey('1', () => handleDigit('1'))}
          {renderKey('2', () => handleDigit('2'))}
          {renderKey('3', () => handleDigit('3'))}
        </View>
        <View style={styles.row}>
          {renderKey('4', () => handleDigit('4'))}
          {renderKey('5', () => handleDigit('5'))}
          {renderKey('6', () => handleDigit('6'))}
        </View>
        <View style={styles.row}>
          {renderKey('7', () => handleDigit('7'))}
          {renderKey('8', () => handleDigit('8'))}
          {renderKey('9', () => handleDigit('9'))}
        </View>
        <View style={styles.row}>
          {allowDecimal ? (
            renderKey('.', () => handleDigit('.'), true)
          ) : (
            renderKey('C', handleClear, true)
          )}
          {renderKey('0', () => handleDigit('0'))}
          <Pressable
            onPress={handleBackspace}
            style={({ pressed }) => [styles.keyButton, styles.specialKey, pressed && styles.keyPressed]}
          >
            <Ionicons color={colors.executiveDeep} name="backspace-outline" size={26} />
          </Pressable>
        </View>
      </View>

      {(onConfirm || onCancel) && (
        <View style={styles.actionRow}>
          {onCancel ? (
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [styles.cancelBtn, pressed && styles.cancelPressed]}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </Pressable>
          ) : null}

          {onConfirm ? (
            <Pressable
              onPress={handleConfirmPress}
              style={({ pressed }) => [
                styles.confirmBtn,
                { backgroundColor: confirmColor },
                pressed && { opacity: 0.9, transform: [{ translateY: 2 }, { scale: 0.99 }] },
              ]}
            >
              <Ionicons color={colors.onPrimary} name="checkmark-circle" size={20} />
              <Text numberOfLines={1} style={styles.confirmBtnText}>
                {confirmLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    ...softShadow,
  },
  header: {
    marginBottom: spacing.xs,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
    textAlign: 'center',
  },
  displayContainer: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
  },
  displayText: {
    color: colors.executiveDeep,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  unitText: {
    color: colors.textSecondary,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  clearBadge: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  clearBadgeText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    gap: 10,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  keyButton: {
    flex: 1,
    height: 60,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderBottomWidth: 3,
    borderBottomColor: '#CBD5E1',
    elevation: 1,
  },
  specialKey: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.borderStrong,
    borderBottomColor: '#C8BEB2',
  },
  keyPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderBottomColor: colors.primary,
    transform: [{ translateY: 2 }, { scale: 0.98 }],
  },
  keyText: {
    color: colors.executiveDeep,
    fontSize: 26,
    fontWeight: '800',
  },
  specialKeyText: {
    color: colors.textSecondary,
    fontSize: 24,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: spacing.md,
  },
  cancelBtn: {
    flex: 1,
    height: 56,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderBottomWidth: 2,
  },
  cancelPressed: {
    opacity: 0.8,
    transform: [{ translateY: 1 }],
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  confirmBtn: {
    flex: 2,
    height: 56,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.28)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(15, 41, 74, 0.38)',
    ...executiveShadow,
  },
  confirmBtnText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
});
