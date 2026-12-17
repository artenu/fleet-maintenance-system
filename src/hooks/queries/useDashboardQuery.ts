// src/hooks/queries/useDashboardQuery.ts
import { useQuery } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { LIVE_REFETCH_MS } from "@/lib/query-client";
import { dashboardService } from "@/services/dashboardService";
import type { FleetDashboardDto } from "@/types/apiDtos";

export function useFleetDashboardQuery(enabled = true) {
  return useQuery<FleetDashboardDto, ApiError>({
    queryKey: queryKeys.fleetHealth.fleet(),
    queryFn: () => dashboardService.fleet(),
    enabled,
    refetchInterval: LIVE_REFETCH_MS,
  });
}
