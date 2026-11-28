import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  background: '#FAF7F4',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EDE6',
  border: '#E5DFD7',
  borderStrong: '#D4CCC2',
  executiveDeep: '#0F294A',
  executiveMid: '#183E73',
  primary: '#1D4ED8',
  primaryBright: '#2563EB',
  primaryPressed: '#1E40AF',
  primarySoft: '#EFF6FF',
  primaryBorder: '#BFDBFE',
  text: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  dangerDark: '#B91C1C',
  dangerSoft: '#FEF2F2',
  dangerBorder: '#FECACA',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  info: '#0284C7',
  infoSoft: '#F0F9FF',
  infoBorder: '#BAE6FD',
  success: '#059669',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const softShadow: ViewStyle = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: Platform.OS === 'android' ? 3 : 0,
};

export const executiveShadow: ViewStyle = {
  shadowColor: '#0F294A',
  shadowOpacity: 0.24,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 7 },
  elevation: Platform.OS === 'android' ? 7 : 0,
};

export const executiveShadowPressed: ViewStyle = {
  shadowColor: '#0F294A',
  shadowOpacity: 0.12,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: Platform.OS === 'android' ? 2 : 0,
};

export const dangerShadow: ViewStyle = {
  shadowColor: '#991B1B',
  shadowOpacity: 0.22,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 5 },
  elevation: Platform.OS === 'android' ? 5 : 0,
};

export const typography = {
  title: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '500' as const, color: colors.textMuted },
  label: { fontSize: 13, fontWeight: '600' as const, color: colors.textMuted },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.text },
} as const;
