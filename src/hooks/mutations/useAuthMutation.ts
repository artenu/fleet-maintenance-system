// src/hooks/mutations/useAuthMutation.ts
import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { authService } from "@/services/authService";
import {
  type AuthTokenResponse,
  type LoginPayload,
} from "@/types/auth/auth";

export function useLoginMutation(
  options?: UseMutationOptions<AuthTokenResponse, ApiError, LoginPayload>,
) {
  const queryClient = useQueryClient();

  return useMutation<AuthTokenResponse, ApiError, LoginPayload>({
    mutationFn: (payload) => authService.login(payload),
    ...options,
    onSuccess: async (data, variables, onMutateResult, context) => {
      // Clear stale cache from any prior role/session before loading authenticated data
      queryClient.clear();
      if (options?.onSuccess) {
        await options.onSuccess(data, variables, onMutateResult, context);
      }
    },
  });
}

export function useLogoutMutation(
  options?: UseMutationOptions<null, ApiError, undefined>,
) {
  const queryClient = useQueryClient();

  return useMutation<null, ApiError, undefined>({
    mutationFn: () => authService.logout(),
    ...options,
    onSettled: async (data, error, variables, onMutateResult, context) => {
      queryClient.clear();
      if (options?.onSettled) {
        await options.onSettled(data, error, variables, onMutateResult, context);
      }
    },
  });
}
