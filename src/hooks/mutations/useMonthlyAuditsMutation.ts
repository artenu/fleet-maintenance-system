// src/hooks/mutations/useMonthlyAuditsMutation.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { monthlyAuditService } from "@/services/monthlyAuditService";
import type {
  ExtendAuditDto,
  MonthlyAuditDto,
  PlanAuditDto,
} from "@/types/apiDtos";

export interface PlanAuditVariables {
  auditId: string;
  payload: PlanAuditDto;
}

export interface ExtendAuditVariables {
  auditId: string;
  payload: ExtendAuditDto;
}

function useInvalidateAudits() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyAudits.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.fleetHealth.all }),
    ]);
}

/** Atur / hapus rencana hari audit */
export function usePlanAuditMutation() {
  const invalidate = useInvalidateAudits();
  return useMutation<MonthlyAuditDto, ApiError, PlanAuditVariables>({
    mutationFn: ({ auditId, payload }) =>
      monthlyAuditService.plan(auditId, payload),
    onSuccess: async () => {
      await invalidate();
    },
  });
}

/** Dispensasi: perpanjang batas audit N hari */
export function useExtendAuditMutation() {
  const invalidate = useInvalidateAudits();
  return useMutation<MonthlyAuditDto, ApiError, ExtendAuditVariables>({
    mutationFn: ({ auditId, payload }) =>
      monthlyAuditService.extend(auditId, payload),
    onSuccess: async () => {
      await invalidate();
    },
  });
}
