// src/lib/api-client.ts
import axios, {
  type AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import {
  type ApiErrorResponse,
  type ApiSuccessResponse,
  type FieldError,
  type PaginatedResult,
  type PaginationMeta,
} from "@/types/api";

/**
 * Standardized API error class compatible with TS strict mode & erasableSyntaxOnly
 * (Standarisasi Tech Stack Artenu v2.3 Sections 5.1 & 5.6).
 */
export class ApiError extends Error {
  status: number;
  errors?: FieldError[];

  constructor(status: number, message: string, errors?: FieldError[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

export const USE_API_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

type AccessTokenGetter = () => string | null;
type AccessTokenRefresher = () => Promise<string | null>;
type UnauthorizedHandler = () => void;

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retryAfterRefresh?: boolean;
}

let getAccessToken: AccessTokenGetter = () => null;
let refreshAccessToken: AccessTokenRefresher | null = null;
let onUnauthorized: UnauthorizedHandler = () => {
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
};

let pendingRefreshPromise: Promise<string | null> | null = null;

/**
 * Register auth callbacks from the in-memory auth store (e.g. Zustand without persist).
 */
export function configureApiAuth(handlers: {
  getAccessToken: AccessTokenGetter;
  refreshAccessToken?: AccessTokenRefresher;
  onUnauthorized?: UnauthorizedHandler;
}): void {
  getAccessToken = handlers.getAccessToken;
  refreshAccessToken = handlers.refreshAccessToken ?? null;
  if (handlers.onUnauthorized) {
    onUnauthorized = handlers.onUnauthorized;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  withCredentials: true, // Send httpOnly refresh token cookie (Artenu v2.3 Section 10.1)
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

async function runSingleFlightRefresh(): Promise<string | null> {
  if (!refreshAccessToken) {
    return null;
  }
  if (!pendingRefreshPromise) {
    pendingRefreshPromise = refreshAccessToken().finally(() => {
      pendingRefreshPromise = null;
    });
  }
  return pendingRefreshPromise;
}

apiClient.interceptors.response.use(
  (res: AxiosResponse) => res,
  async (error: AxiosError<Partial<ApiErrorResponse>>) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;
    const originalConfig = error.config as RetryableRequestConfig | undefined;

    const isRefreshEndpoint =
      originalConfig?.url?.includes("/auth/refresh") ?? false;

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._retryAfterRefresh &&
      !isRefreshEndpoint
    ) {
      originalConfig._retryAfterRefresh = true;
      try {
        const nextToken = await runSingleFlightRefresh();
        if (nextToken) {
          originalConfig.headers.set("Authorization", `Bearer ${nextToken}`);
          return apiClient.request(originalConfig);
        }
      } catch {
        // Fall through to unauthorized cleanup below
      }
      onUnauthorized();
    }

    const message = data?.message ?? error.message ?? "Terjadi kesalahan jaringan";
    return Promise.reject(new ApiError(status, message, data?.errors));
  },
);

/**
 * Unwrap standard Artenu v2.3 response envelope `{ success, message, data }`.
 */
export function unwrapApiData<T>(
  response: AxiosResponse<ApiSuccessResponse<T>>,
): T {
  return response.data.data;
}

/**
 * Unwrap paginated Artenu v2.3 list response `{ success, message, data, meta }`.
 */
export function unwrapPaginatedResponse<T>(
  response: AxiosResponse<ApiSuccessResponse<T[], PaginationMeta>>,
): PaginatedResult<T> {
  const payload = response.data;
  return {
    items: payload.data,
    meta: payload.meta ?? {
      page: 1,
      limit: payload.data.length,
      total: payload.data.length,
    },
    message: payload.message,
  };
}
