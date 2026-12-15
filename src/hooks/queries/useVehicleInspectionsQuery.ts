import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { vehicleInspectionService } from "@/services/vehicleInspectionService";
import type { PaginatedResult } from "@/types/api";
import type {
  VehicleInspectionDto,
  VehicleInspectionStatusDto,
} from "@/types/apiDtos";

export const BAP_PAGE_SIZE = 15;

/** Riwayat BAP (terbaru dulu), satu halaman */
export function useVehicleInspectionsQuery(
  page: number,
  status?: VehicleInspectionStatusDto,
): UseQueryResult<PaginatedResult<VehicleInspectionDto>, ApiError> {
  const params = { page, limit: BAP_PAGE_SIZE, status };
  return useQuery<PaginatedResult<VehicleInspectionDto>, ApiError>({
    queryKey: queryKeys.vehicleInspections.list(params),
    queryFn: () => vehicleInspectionService.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Draft BAP terakhir satu truk (null = tidak ada) */
export function useBapDraftQuery(
  vehicleId: string | undefined,
  enabled: boolean,
): UseQueryResult<VehicleInspectionDto | null, ApiError> {
  const params = { vehicleId, status: "DRAFT" as const, limit: 1 };
  return useQuery<VehicleInspectionDto | null, ApiError>({
    queryKey: queryKeys.vehicleInspections.list(params),
    queryFn: async () =>
      (await vehicleInspectionService.list(params)).items[0] ?? null,
    enabled: enabled && Boolean(vehicleId),
  });
}
