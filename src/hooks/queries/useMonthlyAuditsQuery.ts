// src/hooks/queries/useMonthlyAuditsQuery.ts
import { useQuery } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { monthlyAuditService } from "@/services/monthlyAuditService";
import type { ComplianceItemDto, MonthlyAuditDto } from "@/types/apiDtos";

/** Audit satu bulan ("YYYY-MM") untuk semua truk */
export function useMonthlyAuditsQuery(period: string, enabled = true) {
  return useQuery<MonthlyAuditDto[], ApiError>({
    queryKey: queryKeys.monthlyAudits.month(period),
    queryFn: () => monthlyAuditService.listByMonth(period),
    enabled,
  });
}

/** Kepatuhan audit per truk, N bulan terakhir */
export function useAuditComplianceQuery(months: number, enabled = true) {
  return useQuery<ComplianceItemDto[], ApiError>({
    queryKey: queryKeys.monthlyAudits.compliance(months),
    queryFn: () => monthlyAuditService.compliance(months),
    enabled,
  });
}
