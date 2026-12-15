// src/hooks/queries/useUsersQuery.ts
import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import {
  auditLogService,
  type AuditLogFilters,
} from "@/services/auditLogService";
import { userService } from "@/services/userService";
import type { PaginatedResult } from "@/types/api";
import type { AuditLogDto, DivisionHeadDto, UserDto } from "@/types/apiDtos";

export const AUDIT_LOG_PAGE_SIZE = 25;

export function useUsersQuery(
  enabled: boolean,
): UseQueryResult<UserDto[], ApiError> {
  return useQuery<UserDto[], ApiError>({
    queryKey: queryKeys.users.lists(),
    queryFn: () => userService.list(),
    enabled,
  });
}

/** Kepala aktif per divisi */
export function useDivisionHeadsQuery(
  enabled: boolean,
): UseQueryResult<DivisionHeadDto[], ApiError> {
  return useQuery<DivisionHeadDto[], ApiError>({
    queryKey: queryKeys.users.heads(),
    queryFn: () => userService.divisionHeads(),
    enabled,
  });
}

export function useAuditLogsQuery(
  filters: AuditLogFilters,
  page: number,
): UseQueryResult<PaginatedResult<AuditLogDto>, ApiError> {
  return useQuery<PaginatedResult<AuditLogDto>, ApiError>({
    queryKey: queryKeys.auditLogs.list({ ...filters, page }),
    queryFn: () => auditLogService.list(filters, page, AUDIT_LOG_PAGE_SIZE),
    placeholderData: keepPreviousData,
    // log bertambah dari semua halaman lain, jadi selalu ambil yang terbaru
    staleTime: 0,
  });
}
