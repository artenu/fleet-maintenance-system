// src/hooks/queries/useTiresQuery.ts
// TanStack Query read hooks (GET) separated from mutations in src/hooks/mutations/
import { useQuery } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { tireService } from "@/services/tireService";
import type {
  TireBrandDto,
  TireDto,
  TireEventDto,
  TireInspectionDto,
} from "@/types/apiDtos";
import type { TireLifecycleLocationStatus } from "@/types/TireLifecycleView";

interface ApiQueryOptions {
  enabled?: boolean;
}

/** Semua ban (dipakai Log Mutasi, Historical Ban, Dashboard) */
export function useAllTiresQuery({ enabled = true }: ApiQueryOptions = {}) {
  return useQuery<TireDto[], ApiError>({
    queryKey: queryKeys.tires.allRecords(),
    queryFn: () => tireService.listAll(),
    enabled,
  });
}

/** Semua event ban (timeline per ban & feed mutasi) */
export function useAllTireEventsQuery({
  enabled = true,
}: ApiQueryOptions = {}) {
  return useQuery<TireEventDto[], ApiError>({
    queryKey: queryKeys.tires.allEvents(),
    queryFn: () => tireService.listAllEvents(),
    enabled,
  });
}

/** Ban dengan satu status: RETREAD (PO vulkanisir), PENDING_DISPOSAL (dijual) */
export function useTiresByStatusQuery(
  status: TireLifecycleLocationStatus,
  { enabled = true }: ApiQueryOptions = {},
) {
  return useQuery<TireDto[], ApiError>({
    queryKey: queryKeys.tires.byStatus(status),
    queryFn: () => tireService.listByStatus(status),
    enabled,
  });
}

export function useTireBrandsQuery({ enabled = true }: ApiQueryOptions = {}) {
  return useQuery<TireBrandDto[], ApiError>({
    queryKey: queryKeys.tires.brands(),
    queryFn: tireService.brands,
    staleTime: Infinity,
    enabled,
  });
}

/** Inspeksi terakhir ban yang dipilih di Digital Twin (foto, cacat, catatan) */
export function useLatestTireInspectionQuery(tireId: string | null) {
  return useQuery<TireInspectionDto | null, ApiError>({
    queryKey: queryKeys.tires.latestInspection(tireId ?? ""),
    queryFn: () => tireService.latestInspection(tireId ?? ""),
    enabled: tireId !== null,
  });
}

/** Satu ban, selalu data terbaru (form edit butuh updatedAt) */
export function useTireQuery(tireId: string | null) {
  return useQuery<TireDto, ApiError>({
    queryKey: queryKeys.tires.detail(tireId ?? ""),
    queryFn: () => tireService.get(tireId ?? ""),
    enabled: tireId !== null,
    staleTime: 0,
  });
}
