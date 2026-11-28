import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import {
  colors,
  executiveShadow,
  executiveShadowPressed,
  radius,
  spacing,
} from '@/constants/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AppIconName = ComponentProps<typeof Ionicons>['name'];

interface AppButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  icon?: AppIconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const backgrounds: Record<AppButtonVariant, string> = {
  primary: colors.primary,
  secondary: colors.surface,
  ghost: 'transparent',
  danger: colors.dangerSoft,
};

const labels: Record<AppButtonVariant, string> = {
  primary: colors.onPrimary,
  secondary: colors.text,
  ghost: colors.primary,
  danger: colors.dangerDark,
};

const borders: Record<AppButtonVariant, string> = {
  primary: colors.primaryPressed,
  secondary: colors.borderStrong,
  ghost: 'transparent',
  danger: colors.dangerBorder,
};

export function AppButton({
  title,
  variant = 'primary',
  loading = false,
  icon,
  fullWidth = true,
  disabled,
  style,
  ...rest
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary'
          ? pressed
            ? styles.primaryPressed3d
            : styles.primary3d
          : styles.flat,
        variant === 'secondary' && styles.secondary3d,
        {
          backgroundColor: backgrounds[variant],
          borderColor: borders[variant],
          opacity: isDisabled ? 0.55 : pressed && variant !== 'primary' ? 0.88 : 1,
          transform: pressed && !isDisabled ? [{ translateY: 2 }, { scale: 0.99 }] : [],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...rest}
    >
      {variant === 'primary' ? <ExecutiveGradient variant="bright" /> : null}
      {loading ? (
        <ActivityIndicator color={labels[variant]} size="small" />
      ) : (
        <>
          {icon ? <Ionicons color={labels[variant]} name={icon} size={18} /> : null}
          <Text style={[styles.label, { color: labels[variant] }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  primary3d: {
    ...executiveShadow,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
  },
  primaryPressed3d: {
    ...executiveShadowPressed,
    borderBottomWidth: 1,
    borderBottomColor: '#1E3A8A',
  },
  secondary3d: {
    borderBottomWidth: 2,
    borderBottomColor: colors.borderStrong,
  },
  flat: {
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
