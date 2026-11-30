// src/hooks/queries/useTiresQuery.ts
// TanStack Query read hooks (GET) separated from mutations in src/hooks/mutations/
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { tireService, type TireListParams } from "@/services/tireService";
import { type PaginatedResult } from "@/types/api";
import { type TireAsset } from "@/types/TireManagement/tires";

export function useTiresList(
  filters?: TireListParams,
  options?: Omit<
    UseQueryOptions<PaginatedResult<TireAsset>, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<PaginatedResult<TireAsset>, ApiError>({
    queryKey: queryKeys.tires.list(filters),
    queryFn: () => tireService.list(filters),
    ...options,
  });
}

export function useTireDetail(
  tireId: string,
  options?: Omit<UseQueryOptions<TireAsset, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<TireAsset, ApiError>({
    queryKey: queryKeys.tires.detail(tireId),
    queryFn: () => tireService.getById(tireId),
    enabled: Boolean(tireId),
    ...options,
  });
}
