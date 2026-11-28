import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

export type PillTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneStyles: Record<PillTone, { bg: string; border: string; fg: string }> = {
  success: { bg: colors.successSoft, border: colors.successBorder, fg: '#047857' },
  warning: { bg: colors.warningSoft, border: colors.warningBorder, fg: '#B45309' },
  danger: { bg: colors.dangerSoft, border: colors.dangerBorder, fg: colors.dangerDark },
  info: { bg: colors.primarySoft, border: colors.primaryBorder, fg: colors.primary },
  neutral: { bg: colors.surfaceAlt, border: colors.borderStrong, fg: colors.textSecondary },
};

interface StatusPillProps {
  label: string;
  tone?: PillTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
}

export function StatusPill({ label, tone = 'neutral', icon, style }: StatusPillProps) {
  const palette = toneStyles[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.bg, borderColor: palette.border }, style]}>
      {icon ? <Ionicons color={palette.fg} name={icon} size={12} /> : null}
      <Text style={[styles.text, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});
