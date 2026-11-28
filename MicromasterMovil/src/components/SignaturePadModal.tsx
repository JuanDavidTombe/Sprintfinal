import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius, spacing } from '@/constants/theme';

interface SignaturePadModalProps {
  visible: boolean;
  clientName?: string | null;
  onClose: () => void;
  onSave: (signatureData: string) => void;
}

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function encodeBase64Utf8(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }

  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i] ?? 0;
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : undefined;
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : undefined;

    const c1 = b1 >> 2;
    const c2 = ((b1 & 0x03) << 4) | ((b2 ?? 0) >> 4);
    const c3 = b2 === undefined ? 64 : (((b2 & 0x0f) << 2) | ((b3 ?? 0) >> 6));
    const c4 = b3 === undefined ? 64 : (b3 & 0x3f);

    out += BASE64_CHARS[c1];
    out += BASE64_CHARS[c2];
    out += c3 === 64 ? '=' : BASE64_CHARS[c3];
    out += c4 === 64 ? '=' : BASE64_CHARS[c4];
  }
  return out;
}

export function SignaturePadModal({
  visible,
  clientName,
  onClose,
  onSave,
}: SignaturePadModalProps) {
  const [paths, setPaths] = useState<string[]>([]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const startPt = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          setPaths((prev) => [...prev, startPt]);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const movePt = ` L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          setPaths((prev) => {
            if (prev.length === 0) return [`M${locationX.toFixed(1)},${locationY.toFixed(1)}`];
            const next = [...prev];
            next[next.length - 1] = next[next.length - 1] + movePt;
            return next;
          });
        },
      }),
    [],
  );

  const handleClear = () => {
    setPaths([]);
  };

  const handleConfirm = () => {
    if (paths.length === 0) return;

    const pathElements = paths
      .map(
        (d) =>
          `<path d="${d}" fill="none" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />`,
      )
      .join('');

    const svgDocument =
      `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="220" viewBox="0 0 360 220">` +
      `<rect width="100%" height="100%" fill="#FFFFFF" />` +
      pathElements +
      `</svg>`;

    const dataUri = `data:image/svg+xml;base64,${encodeBase64Utf8(svgDocument)}`;
    onSave(dataUri);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Firma Digital del Cliente</Text>
              <Text style={styles.subtitle}>
                {clientName ? `Receptor: ${clientName}` : 'Firma con el dedo en el recuadro'}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons color={colors.textMuted} name="close" size={24} />
            </Pressable>
          </View>

          <View style={styles.canvasContainer} {...panResponder.panHandlers}>
            <Svg style={StyleSheet.absoluteFill}>
              {paths.map((d, index) => (
                <Path
                  key={index}
                  d={d}
                  fill="none"
                  stroke="#0F294A"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3.5}
                />
              ))}
            </Svg>

            {paths.length === 0 ? (
              <View pointerEvents="none" style={styles.placeholderBox}>
                <Ionicons color={colors.textMuted} name="pencil-outline" size={32} />
                <Text style={styles.placeholderText}>
                  El cliente debe firmar aquí con el dedo
                </Text>
                <View style={styles.signatureLine} />
              </View>
            ) : (
              <View pointerEvents="none" style={styles.signatureWatermark}>
                <View style={styles.signatureLineActive} />
                <Text style={styles.signatureLineLabel}>Firma Digital MicroMaster</Text>
              </View>
            )}
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              disabled={paths.length === 0}
              onPress={handleClear}
              style={[
                styles.clearButton,
                paths.length === 0 && styles.buttonDisabled,
              ]}
            >
              <Ionicons
                color={paths.length === 0 ? colors.textMuted : colors.dangerDark}
                name="trash-outline"
                size={18}
              />
              <Text
                style={[
                  styles.clearButtonText,
                  paths.length === 0 && styles.textDisabled,
                ]}
              >
                Limpiar
              </Text>
            </Pressable>

            <Pressable
              disabled={paths.length === 0}
              onPress={handleConfirm}
              style={[
                styles.confirmButton,
                paths.length === 0 && styles.buttonDisabled,
              ]}
            >
              <Ionicons
                color={paths.length === 0 ? colors.textMuted : colors.onPrimary}
                name="checkmark-circle"
                size={20}
              />
              <Text
                style={[
                  styles.confirmButtonText,
                  paths.length === 0 && styles.textDisabled,
                ]}
              >
                Guardar Firma
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  canvasContainer: {
    height: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    borderStyle: 'dashed',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderBox: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  signatureLine: {
    width: 220,
    height: 1,
    backgroundColor: colors.borderStrong,
    marginTop: spacing.md,
  },
  signatureWatermark: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    right: 20,
  },
  signatureLineActive: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 4,
  },
  signatureLineLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  clearButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  clearButtonText: {
    color: colors.dangerDark,
    fontSize: 14,
    fontWeight: '700',
  },
  confirmButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  confirmButtonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  buttonDisabled: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderTopColor: colors.border,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  textDisabled: {
    color: colors.textMuted,
  },
});
