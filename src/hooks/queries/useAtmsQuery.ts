import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { atmsService } from "@/services";
import type { AtmsStatusDto } from "@/types/apiDtos";

/** Apakah ATMS terhubung + hasil sinkron terakhir */
export function useAtmsStatusQuery(
  enabled = true,
): UseQueryResult<AtmsStatusDto, ApiError> {
  return useQuery<AtmsStatusDto, ApiError>({
    queryKey: queryKeys.atms.status(),
    queryFn: () => atmsService.status(),
    enabled,
  });
}
