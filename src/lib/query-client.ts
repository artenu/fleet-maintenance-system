// src/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";

const NON_RETRYABLE_STATUS_CODES = new Set([400, 401, 403, 404, 409, 422, 429]);

function shouldRetryRequest(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && NON_RETRYABLE_STATUS_CODES.has(error.status)) {
    return false;
  }
  return failureCount < 1;
}

/**
 * Shared TanStack QueryClient configured per Standarisasi Tech Stack Artenu v2.3 (Section 5.4).
 * Global staleTime and retry rules live here so feature hooks stay minimal.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: shouldRetryRequest,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
