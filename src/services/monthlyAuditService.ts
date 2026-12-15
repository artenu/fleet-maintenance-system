// src/services/monthlyAuditService.ts
// Pure Axios service module matching NestJS /api/v1/monthly-audits
import {
  apiClient,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "@/lib/api-client";
import type { ApiSuccessResponse, PaginationMeta } from "@/types/api";
import type {
  ComplianceItemDto,
  ExtendAuditDto,
  MonthlyAuditDto,
  PlanAuditDto,
} from "@/types/apiDtos";
import { fetchAllPages } from "./fetchAllPages";

export const monthlyAuditService = {
  /** Audit satu bulan ("YYYY-MM"), semua truk */
  listByMonth(period: string): Promise<MonthlyAuditDto[]> {
    return fetchAllPages(async (page, limit) => {
      const response = await apiClient.get<
        ApiSuccessResponse<MonthlyAuditDto[], PaginationMeta>
      >("/monthly-audits", { params: { period, page, limit } });
      return unwrapPaginatedResponse(response);
    });
  },

  async compliance(months: number): Promise<ComplianceItemDto[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<ComplianceItemDto[]>
    >("/monthly-audits/compliance", { params: { months } });
    return unwrapApiData(response);
  },

  async plan(auditId: string, payload: PlanAuditDto): Promise<MonthlyAuditDto> {
    const response = await apiClient.post<ApiSuccessResponse<MonthlyAuditDto>>(
      `/monthly-audits/${auditId}/plan`,
      payload,
    );
    return unwrapApiData(response);
  },

  async extend(
    auditId: string,
    payload: ExtendAuditDto,
  ): Promise<MonthlyAuditDto> {
    const response = await apiClient.post<ApiSuccessResponse<MonthlyAuditDto>>(
      `/monthly-audits/${auditId}/extend`,
      payload,
    );
    return unwrapApiData(response);
  },
};
