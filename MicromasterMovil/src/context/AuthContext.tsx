import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { isMobileAllowedRole } from '@/constants/roles';
import { initApiBaseUrl, isApiFailure, setUnauthorizedHandler } from '@/services/api';
import { authService } from '@/services/auth.service';
import { offlineService } from '@/services/offline.service';
import { clearSessionStorage, tokenStorage, userStorage } from '@/services/storage';
import type { User } from '@/types/models';
import { pickToken, pickUser } from '@/utils/payload';

interface AuthContextValue {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useSession(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useSession debe usarse dentro de <SessionProvider />');
  }
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.me();
      const fresh = pickUser(data);
      if (fresh) {
        if (!isMobileAllowedRole(fresh.role)) {
          await clearSessionStorage();
          setUser(null);
          return;
        }
        setUser(fresh);
        await userStorage.set(fresh);
      }
    } catch (err) {
      if (isApiFailure(err) && (err.status === 401 || err.status === 403)) {
        await clearSessionStorage();
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    setUnauthorizedHandler(() => {
      if (!cancelled) setUser(null);
    });

    (async () => {
      try {
        await initApiBaseUrl();
        const [token, cachedUser] = await Promise.all([tokenStorage.get(), userStorage.get()]);
        if (cancelled) return;
        if (!token) {
          setUser(null);
          return;
        }
        if (cachedUser && !isMobileAllowedRole(cachedUser.role)) {
          await clearSessionStorage();
          setUser(null);
          return;
        }
        setUser(cachedUser);
        await refreshUser();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, [refreshUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await authService.login(email, password);
    const token = pickToken(data);
    if (!token) {
      throw new Error('La respuesta del servidor no incluye un token de acceso.');
    }

    await tokenStorage.set(token);

    let nextUser = pickUser(data);
    if (!nextUser) {
      const meResponse = await authService.me();
      nextUser = pickUser(meResponse.data);
    }

    if (!nextUser) {
      await clearSessionStorage();
      setUser(null);
      throw new Error('No se pudo obtener el perfil del usuario autenticado.');
    }

    if (!isMobileAllowedRole(nextUser.role)) {
      await authService.logout().catch(() => undefined);
      await clearSessionStorage();
      setUser(null);
      throw new Error('Tu rol opera exclusivamente en la plataforma Web de MicroMaster.');
    }

    await offlineService.handleUserSessionStart(nextUser.id);
    await userStorage.set(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
    }
    await offlineService.clearDriverCache({ clearOutbox: false });
    await clearSessionStorage();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      isAuthenticated: !!user,
      user,
      signIn,
      signOut,
      refreshUser,
    }),
    [isLoading, user, signIn, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
