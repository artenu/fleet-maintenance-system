import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { workOrderService } from "@/services/workOrderService";
import type { WorkOrderDto } from "@/types/apiDtos";
import { LIVE_REFETCH_MS } from "@/lib/query-client";

/** Semua SPK bengkel (yang masih terbuka di atas) */
export function useWorkOrdersQuery(): UseQueryResult<WorkOrderDto[], ApiError> {
  return useQuery<WorkOrderDto[], ApiError>({
    queryKey: queryKeys.workOrders.list(),
    queryFn: () => workOrderService.listAll(),
    refetchInterval: LIVE_REFETCH_MS,
  });
}
