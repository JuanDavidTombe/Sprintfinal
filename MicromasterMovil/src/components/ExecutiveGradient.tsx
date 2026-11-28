import React, { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

export type ExecutiveGradientVariant = 'deep' | 'bright' | 'progress' | 'success' | 'danger';

const GRADIENT_PALETTES: Record<
  ExecutiveGradientVariant,
  { start: string; middle: string; end: string; highlightOpacity: number }
> = {
  deep: {
    start: '#163D73',
    middle: '#0F294A',
    end: '#091A32',
    highlightOpacity: 0.24,
  },
  bright: {
    start: '#3B82F6',
    middle: '#2563EB',
    end: '#1D4ED8',
    highlightOpacity: 0.36,
  },
  progress: {
    start: '#60A5FA',
    middle: '#2563EB',
    end: '#1E40AF',
    highlightOpacity: 0.35,
  },
  success: {
    start: '#10B981',
    middle: '#059669',
    end: '#047857',
    highlightOpacity: 0.28,
  },
  danger: {
    start: '#EF4444',
    middle: '#DC2626',
    end: '#B91C1C',
    highlightOpacity: 0.28,
  },
};

interface ExecutiveGradientProps {
  variant?: ExecutiveGradientVariant;
  highlight?: boolean;
}

/**
 * Fondo direccional en Azul Ejecutivo (o semántico) con brillo especular superior de 1px
 * para dar relieve 3D moderno sin depender de expo-linear-gradient.
 */
export function ExecutiveGradient({ variant = 'bright', highlight = true }: ExecutiveGradientProps) {
  const rawId = useId();
  const gradientId = `exec-grad-${variant}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const palette = GRADIENT_PALETTES[variant];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={palette.start} stopOpacity="1" />
            <Stop offset="55%" stopColor={palette.middle} stopOpacity="1" />
            <Stop offset="100%" stopColor={palette.end} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      {highlight ? (
        <View
          style={[
            styles.topHighlight,
            { backgroundColor: `rgba(255, 255, 255, ${palette.highlightOpacity})` },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
});
