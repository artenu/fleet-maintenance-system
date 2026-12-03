// src/hooks/queries/useAuthQuery.ts
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { type ApiError, USE_API_MOCK } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { authService } from "@/services/authService";
import {
  type AuthUser,
  mapApiUserToAuthUser,
} from "@/types/auth/auth";

export function useAuthMeQuery(
  enabled: boolean,
  options?: Omit<UseQueryOptions<AuthUser, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<AuthUser, ApiError>({
    queryKey: queryKeys.auth.me(),
    queryFn: async () => {
      const apiUser = await authService.getMe();
      return mapApiUserToAuthUser(apiUser);
    },
    enabled: enabled && !USE_API_MOCK,
    ...options,
  });
}
