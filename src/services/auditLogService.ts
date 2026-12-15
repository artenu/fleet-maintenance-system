// src/services/auditLogService.ts
// Pure Axios service: /audit-logs (Admin Sistem & Direktur, hanya baca)
import { apiClient, unwrapPaginatedResponse } from "@/lib/api-client";
import type {
  ApiSuccessResponse,
  PaginatedResult,
  PaginationMeta,
} from "@/types/api";
import type { AuditLogDto, AuditLogModuleDto } from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

export interface AuditLogFilters {
  module?: AuditLogModuleDto;
  userId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

async function fetchPage(
  filters: AuditLogFilters,
  page: number,
  limit: number,
): Promise<PaginatedResult<AuditLogDto>> {
  const response = await apiClient.get<
    ApiSuccessResponse<AuditLogDto[], PaginationMeta>
  >("/audit-logs", { params: { ...filters, page, limit } });
  return unwrapPaginatedResponse(response);
}

export const auditLogService = {
  list: fetchPage,

  /** Semua baris sesuai filter (untuk unduhan; maks. 5.000 baris) */
  listAll(filters: AuditLogFilters): Promise<AuditLogDto[]> {
    return fetchAllPages((page, limit) => fetchPage(filters, page, limit));
  },
};
