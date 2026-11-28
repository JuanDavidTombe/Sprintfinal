import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { ExecutiveGradient } from '@/components/ExecutiveGradient';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, executiveShadow, radius, spacing } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';
import {
  getActiveApiBaseUrl,
  pingBackend,
  resetCustomApiBaseUrl,
  setCustomApiBaseUrl,
} from '@/services/api';
import { getApiErrorMessage, getApiValidationErrors } from '@/utils/errors';

export default function LoginScreen() {
  const { signIn } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [serverUrl, setServerUrl] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverPingStatus, setServerPingStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle');
  const [serverPingMessage, setServerPingMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    getActiveApiBaseUrl().then((url) => {
      if (!active) return;
      setServerUrl(url);
      setServerPingStatus('checking');
      pingBackend(url).then((res) => {
        if (!active) return;
        setServerPingStatus(res.ok ? 'ok' : 'error');
        setServerPingMessage(res.message);
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveServerUrl = async () => {
    if (!serverUrl.trim()) return;
    setServerPingStatus('checking');
    await setCustomApiBaseUrl(serverUrl.trim());
    const res = await pingBackend(serverUrl.trim());
    setServerPingStatus(res.ok ? 'ok' : 'error');
    setServerPingMessage(res.message);
  };

  const onSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = 'El correo es obligatorio.';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Ingresa un correo válido.';
    if (!password) errors.password = 'La contraseña es obligatoria.';

    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(getApiErrorMessage(err));
      setFieldErrors(getApiValidationErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <ExecutiveGradient variant="bright" />
              <Ionicons color={colors.onPrimary} name="cube" size={26} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.brandTitleRow}>
                <Text style={styles.title}>MicroMaster</Text>
                <View style={styles.ColdBadge}>
                  <Text style={styles.ColdBadgeText}>BPM · FEFO B2B</Text>
                </View>
              </View>
              <Text style={styles.subtitle}>Terminal Móvil de Bodega, Planta y Reparto B2B</Text>
            </View>
          </View>

          <Card>
            <Text style={styles.cardTitle}>Ingreso de Turno Operativo</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons color={colors.danger} name="alert-circle" size={18} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TextField
              autoCapitalize="none"
              autoComplete="email"
              error={fieldErrors.email}
              icon="mail-outline"
              keyboardType="email-address"
              label="Correo Corporativo"
              placeholder="operador@micromaster.com"
              value={email}
              onChangeText={setEmail}
            />

            <TextField
              autoCapitalize="none"
              autoComplete="password"
              error={fieldErrors.password}
              icon="lock-closed-outline"
              label="Contraseña de Turno"
              placeholder="••••••••"
              secure
              value={password}
              onChangeText={setPassword}
            />

            <AppButton
              icon="log-in-outline"
              loading={loading}
              title="Iniciar Turno"
              onPress={onSubmit}
            />

            <Pressable
              style={styles.serverInfoBar}
              onPress={() => setShowServerConfig(!showServerConfig)}
            >
              <View
                style={[
                  styles.statusDot,
                  serverPingStatus === 'ok'
                    ? styles.statusDotOk
                    : serverPingStatus === 'checking'
                      ? styles.statusDotChecking
                      : styles.statusDotError,
                ]}
              />
              <Text numberOfLines={1} style={styles.serverInfoText}>
                {serverUrl || 'Detectando servidor...'}
              </Text>
              <Ionicons
                color={colors.textMuted}
                name={showServerConfig ? 'chevron-up' : 'settings-outline'}
                size={16}
              />
            </Pressable>

            {showServerConfig ? (
              <View style={styles.serverConfigBox}>
                <Text style={styles.serverConfigTitle}>Configuración de Servidor API</Text>

                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  <Pressable
                    style={styles.quickPresetChip}
                    onPress={() => {
                      setServerUrl('http://10.0.2.2:8000/api');
                    }}
                  >
                    <Text style={styles.quickPresetChipText}>📱 Emulador (10.0.2.2:8000/api)</Text>
                  </Pressable>
                </View>

                <TextField
                  autoCapitalize="none"
                  label="URL de API Laravel"
                  placeholder="http://10.0.2.2:8000/api"
                  value={serverUrl}
                  onChangeText={setServerUrl}
                />
                {serverPingMessage ? (
                  <Text
                    style={[
                      styles.serverPingText,
                      serverPingStatus === 'ok' ? styles.textSuccess : styles.textDanger,
                    ]}
                  >
                    {serverPingMessage}
                  </Text>
                ) : null}
                <View style={styles.serverActionRow}>
                  <Pressable
                    style={({ pressed }) => [styles.serverActionBtn, pressed && { opacity: 0.85 }]}
                    onPress={handleSaveServerUrl}
                  >
                    <Ionicons color={colors.onPrimary} name="save-outline" size={15} />
                    <Text style={styles.serverActionBtnText}>Guardar y Probar</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.serverResetBtn, pressed && { opacity: 0.85 }]}
                    onPress={async () => {
                      await resetCustomApiBaseUrl();
                      const def = await getActiveApiBaseUrl();
                      setServerUrl(def);
                      const res = await pingBackend(def);
                      setServerPingStatus(res.ok ? 'ok' : 'error');
                      setServerPingMessage(res.message);
                    }}
                  >
                    <Ionicons color={colors.textMuted} name="refresh-outline" size={15} />
                    <Text style={styles.serverResetBtnText}>Restablecer</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Cuentas internas provisionadas por el Administrador de MicroMaster
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    paddingHorizontal: 2,
  },
  logo: {
    width: 54,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryPressed,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 3,
    borderBottomColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...executiveShadow,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  ColdBadge: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ColdBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 12,
  },
  serverInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotOk: {
    backgroundColor: colors.success,
  },
  statusDotChecking: {
    backgroundColor: colors.warning,
  },
  statusDotError: {
    backgroundColor: colors.danger,
  },
  serverInfoText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  serverConfigBox: {
    backgroundColor: colors.background,
    padding: spacing.sm + 4,
    borderRadius: radius.sm,
    borderColor: colors.border,
    borderWidth: 1,
    gap: spacing.xs + 2,
  },
  quickPresetChip: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quickPresetChipText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  serverConfigTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  serverPingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  textSuccess: {
    color: colors.success,
  },
  textDanger: {
    color: colors.dangerDark,
  },
  serverActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  serverActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderTopWidth: 1,
    borderTopColor: '#93C5FD',
    borderBottomWidth: 2,
    borderBottomColor: '#1E3A8A',
    paddingVertical: 8,
    borderRadius: radius.sm,
  },
  serverActionBtnText: {
    color: colors.onPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  serverResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
  },
  serverResetBtnText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
