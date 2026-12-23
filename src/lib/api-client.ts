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

  retryAfterSeconds?: number;

  constructor(
    status: number,
    message: string,
    errors?: FieldError[],
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** "Validasi gagal" saja tidak membantu: tambahkan alasan dari BE, mis. "Validasi gagal: Ban X: sisa PO 2" */
export function withFieldErrors(message: string, errors?: FieldError[]): string {
  const reasons = [...new Set((errors ?? []).map((error) => error.message).filter(Boolean))];
  if (reasons.length === 0) {
    return message;
  }
  return `${message}: ${reasons.join("; ")}`;
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1";

export const API_ORIGIN = (() => {
  try {
    // Base relatif ("/api/v1") berarti API satu alamat dengan aplikasi
    return new URL(API_BASE_URL, window.location.origin).origin;
  } catch {
    return "http://localhost:3001";
  }
})();

export function resolveApiUrl(pathOrUrl: string): string {
  if (!pathOrUrl) {
    return "";
  }
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  return new URL(pathOrUrl, API_ORIGIN).href;
}

/** Build production selalu memakai BE, kecuali flag mock diisi "true" dengan sengaja. */
export const USE_API_MOCK = import.meta.env.PROD
  ? import.meta.env.VITE_USE_MOCK === "true"
  : import.meta.env.VITE_USE_MOCK !== "false";

/**
 * Halaman redesign (Jadwal Audit, Historical Unit, Log Mutasi, Historical Ban,
 * Dashboard Armada) mengambil data dari BE. Default: data mock di dev, BE di production.
 */
export const USE_API_DATA = import.meta.env.PROD
  ? import.meta.env.VITE_USE_API !== "false"
  : import.meta.env.VITE_USE_API === "true";

type AccessTokenGetter = () => string | null;
type AccessTokenRefresher = () => Promise<string | null>;
type UnauthorizedHandler = () => void;

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retryAfterRefresh?: boolean;
}

let getAccessToken: AccessTokenGetter = () => null;
let refreshAccessToken: AccessTokenRefresher | null = null;
let onUnauthorized: UnauthorizedHandler = () => {
  // Handled by AuthProvider callback to clear in-memory session cleanly
};

let pendingRefreshPromise: Promise<string | null> | null = null;

/**
 * Register auth callbacks from the in-memory auth state.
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
  withCredentials: true, // Send httpOnly fms_refresh cookie (Artenu v2.3 Section 10.1)
  headers: {
    Accept: "application/json",
  },
});

/** Header Retry-After (detik) → angka, undefined kalau tidak valid */
function parseRetryAfter(value: unknown): number | undefined {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return undefined;
  }
  return Math.ceil(seconds);
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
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

    const requestUrl = originalConfig?.url ?? "";
    const isAuthAttemptEndpoint =
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/login");

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._retryAfterRefresh &&
      !isAuthAttemptEndpoint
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

    const fallbackMessage =
      status === 0
        ? "Tidak dapat terhubung ke server API. Pastikan backend berjalan."
        : error.message || "Terjadi kesalahan jaringan";
    const message = withFieldErrors(data?.message ?? fallbackMessage, data?.errors);
    return Promise.reject(
      new ApiError(
        status,
        message,
        data?.errors,
        parseRetryAfter(error.response?.headers["retry-after"]),
      ),
    );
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

/**
 * Map backend 422 `errors[]` array into a field-keyed error dictionary for forms.
 */
export function mapApiFieldErrors(error: unknown): Record<string, string> {
  const fieldMap: Record<string, string> = {};
  if (!(error instanceof ApiError) || !error.errors) {
    return fieldMap;
  }
  for (const item of error.errors) {
    if (item.field && !fieldMap[item.field]) {
      fieldMap[item.field] = item.message;
    }
  }
  return fieldMap;
}

export function isStaleDataError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 409 &&
    (error.errors ?? []).some((item) => item.field === "expectedUpdatedAt")
  );
}
