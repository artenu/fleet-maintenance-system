// src/context/AuthContext.tsx
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { configureApiAuth, USE_API_MOCK } from "@/lib/api-client";
import { queryClient } from "@/lib/query-client";
import { authService } from "@/services/authService";
import {
  type AuthTokenResponse,
  type AuthUser,
  mapApiUserToAuthUser,
  mockCurrentSurveyor,
} from "@/types/auth/auth";
import {
  AuthContext,
  type AuthContextValue,
} from "./authContextInstance";

// Module-level in-memory token ref (Artenu v2.3 Section 10.1: NEVER store JWT in localStorage)
let inMemoryAccessToken: string | null = null;
let pendingSingleFlightRefresh: Promise<AuthTokenResponse | null> | null = null;
let initialBootRefreshPromise: Promise<AuthTokenResponse | null> | null = null;

async function runSharedRefresh(): Promise<AuthTokenResponse | null> {
  if (!pendingSingleFlightRefresh) {
    pendingSingleFlightRefresh = authService
      .refresh()
      .catch(() => null)
      .finally(() => {
        pendingSingleFlightRefresh = null;
      });
  }
  return pendingSingleFlightRefresh;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    USE_API_MOCK ? mockCurrentSurveyor : null,
  );
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(
    () => !USE_API_MOCK,
  );

  const setAuthSession = useCallback((response: AuthTokenResponse) => {
    inMemoryAccessToken = response.accessToken;
    initialBootRefreshPromise = null;
    setAccessToken(response.accessToken);
    setUser(mapApiUserToAuthUser(response.user));
  }, []);

  const clearAuthSession = useCallback(() => {
    inMemoryAccessToken = null;
    initialBootRefreshPromise = null;
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }, []);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    const refreshed = await runSharedRefresh();
    if (!refreshed) {
      return null;
    }
    inMemoryAccessToken = refreshed.accessToken;
    setAccessToken(refreshed.accessToken);
    setUser(mapApiUserToAuthUser(refreshed.user));
    return refreshed.accessToken;
  }, []);

  useEffect(() => {
    configureApiAuth({
      getAccessToken: () => inMemoryAccessToken,
      refreshAccessToken,
      onUnauthorized: clearAuthSession,
    });
  }, [refreshAccessToken, clearAuthSession]);

  useEffect(() => {
    if (USE_API_MOCK) {
      return;
    }

    let isMounted = true;

    if (!initialBootRefreshPromise) {
      initialBootRefreshPromise = runSharedRefresh();
    }

    void initialBootRefreshPromise.then((refreshed) => {
      if (!isMounted) {
        return;
      }
      if (refreshed) {
        setAuthSession(refreshed);
      }
      setIsInitializing(false);
    });

    return () => {
      isMounted = false;
    };
  }, [setAuthSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user),
      isInitializing,
      setAuthSession,
      clearAuthSession,
    }),
    [user, accessToken, isInitializing, setAuthSession, clearAuthSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
