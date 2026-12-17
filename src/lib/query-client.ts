// src/lib/query-client.ts
import { ApiError } from "@/lib/api-client";
import { MutationCache, QueryClient } from "@tanstack/react-query";

const NON_RETRYABLE_STATUS_CODES = new Set([400, 401, 403, 404, 409, 422, 429]);

function shouldRetryRequest(failureCount: number, error: unknown): boolean {
  if (
    error instanceof ApiError &&
    NON_RETRYABLE_STATUS_CODES.has(error.status)
  ) {
    return false;
  }
  return failureCount < 1;
}

/** Refresh berkala untuk halaman yang sering diubah beberapa orang (berhenti saat tab tidak aktif) */
export const LIVE_REFETCH_MS = 30 * 1000;

export const queryClient: QueryClient = new QueryClient({
  // 409 = data di layar sudah basi → ambil ulang semua query yang sedang tampil
  mutationCache: new MutationCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries();
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: shouldRetryRequest,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: { retry: false },
  },
});
