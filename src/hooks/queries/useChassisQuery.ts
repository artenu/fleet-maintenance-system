import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { chassisService } from "@/services/chassisService";
import type { ChassisDto } from "@/types/apiDtos";

/** Semua sasis: tergandeng, standby di pool, dan di bengkel */
export function useAllChassisQuery(
  enabled = true,
): UseQueryResult<ChassisDto[], ApiError> {
  return useQuery<ChassisDto[], ApiError>({
    queryKey: queryKeys.chassis.lists(),
    queryFn: () => chassisService.listAll(),
    enabled,
  });
}
