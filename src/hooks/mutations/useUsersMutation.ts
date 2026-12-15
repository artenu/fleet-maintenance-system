// src/hooks/mutations/useUsersMutation.ts
// Write hooks: pengguna (Admin Sistem). Semua aksi juga menambah log aktivitas.
import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { userService } from "@/services/userService";
import type { CreateUserDto, UpdateUserDto, UserDto } from "@/types/apiDtos";

function useUserMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
): UseMutationResult<TData, ApiError, TVariables> {
  const queryClient = useQueryClient();
  return useMutation<TData, ApiError, TVariables>({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(
        [queryKeys.users.all, queryKeys.auditLogs.all].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

export function useCreateUserMutation() {
  return useUserMutation<UserDto, CreateUserDto>((payload) =>
    userService.create(payload),
  );
}

export function useUpdateUserMutation() {
  return useUserMutation<UserDto, { id: string; payload: UpdateUserDto }>(
    ({ id, payload }) => userService.update(id, payload),
  );
}

export function useSetUserActiveMutation() {
  return useUserMutation<UserDto, { id: string; isActive: boolean }>(
    ({ id, isActive }) => userService.setActive(id, isActive),
  );
}

export function useResetPasswordMutation() {
  return useUserMutation<null, { id: string; password: string }>(
    ({ id, password }) => userService.resetPassword(id, password),
  );
}
