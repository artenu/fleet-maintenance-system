// src/hooks/mutations/useTiresMutation.ts
// TanStack Mutation write hooks (POST/PATCH/DELETE) separated from queries in src/hooks/queries/
import {
  useMutation,
  useQueryClient,
  type QueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  tireService,
  type AfkirTirePayload,
  type MountTirePayload,
} from "@/services/tireService";
import { type TireAsset } from "@/types/TireManagement/tires";

async function invalidateTireDomainQueries(
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.tires.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.fleetHealth.all }),
  ]);
}

export interface MountTireVariables {
  tireId: string;
  payload: MountTirePayload;
}

export function useMountTireMutation(
  options?: UseMutationOptions<TireAsset, ApiError, MountTireVariables>,
) {
  const queryClient = useQueryClient();

  return useMutation<TireAsset, ApiError, MountTireVariables>({
    mutationFn: ({ tireId, payload }) => tireService.mount(tireId, payload),
    ...options,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await invalidateTireDomainQueries(queryClient);
      if (options?.onSuccess) {
        await options.onSuccess(data, variables, onMutateResult, context);
      }
    },
  });
}

export interface AfkirTireVariables {
  tireId: string;
  payload: AfkirTirePayload;
}

export function useAfkirTireMutation(
  options?: UseMutationOptions<TireAsset, ApiError, AfkirTireVariables>,
) {
  const queryClient = useQueryClient();

  return useMutation<TireAsset, ApiError, AfkirTireVariables>({
    mutationFn: ({ tireId, payload }) => tireService.afkir(tireId, payload),
    ...options,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await invalidateTireDomainQueries(queryClient);
      if (options?.onSuccess) {
        await options.onSuccess(data, variables, onMutateResult, context);
      }
    },
  });
}
