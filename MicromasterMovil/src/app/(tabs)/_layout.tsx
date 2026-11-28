import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import { isAdmin, isMobileAllowedRole, isWarehouseOperator } from '@/constants/roles';
import { colors, softShadow } from '@/constants/theme';
import { useSession } from '@/context/AuthContext';

export default function TabLayout() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return null;
  }

  if (!user || !isMobileAllowedRole(user.role)) {
    return <Redirect href="/login" />;
  }

  const isAdministrator = isAdmin(user);
  const isWarehouse = isWarehouseOperator(user);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingTop: 6,
          paddingBottom: 8,
          ...softShadow,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        sceneStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isAdministrator ? 'Finanzas' : isWarehouse ? 'Bodega' : 'Ruta',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={
                isAdministrator
                  ? focused
                    ? 'cash'
                    : 'cash-outline'
                  : isWarehouse
                    ? focused
                      ? 'cube'
                      : 'cube-outline'
                    : focused
                      ? 'navigate-circle'
                      : 'navigate-circle-outline'
              }
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="approvals"
        options={{
          title: 'Aprobar',
          href: isAdministrator ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'}
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="critical_alerts"
        options={{
          title: 'Alertas',
          href: isAdministrator ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={String(color)}
              name={focused ? 'warning' : 'warning-outline'}
              size={22}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="orders_delivery"
        options={{
          title: 'Entregas',
          href: null,
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={String(color)} name={focused ? 'settings' : 'settings-outline'} size={22} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={String(color)} name={focused ? 'person' : 'person-outline'} size={22} />
          ),
        }}
      />
    </Tabs>
  );
}
