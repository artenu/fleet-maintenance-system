// src/hooks/auditSchedule/useAuditScheduleApi.ts
// Halaman Jadwal Audit di mode API: simpan rencana audit + dispensasi ke BE
import { useExtendAuditMutation, usePlanAuditMutation } from "@/hooks/mutations";
import type { ApiError } from "@/lib/api-client";
import type {
  AuditDispensationInput,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";

type AddToast = (
  type: "success" | "warning" | "info",
  title: string,
  description?: string,
) => void;

export function useAuditScheduleApi(addToast: AddToast) {
  const plan = usePlanAuditMutation();
  const extend = useExtendAuditMutation();

  const onError = (title: string) => (error: ApiError) => {
    addToast("warning", title, error.message);
  };

  const planAudit = (row: MonthlyAuditRow, plannedDate: string | null) => {
    if (!row.auditId) {
      return;
    }
    plan.mutate(
      { auditId: row.auditId, payload: { plannedDate } },
      {
        onSuccess: () =>
          addToast(
            "success",
            plannedDate ? "Jadwal audit tersimpan" : "Jadwal audit dihapus",
          ),
        onError: onError("Jadwal audit gagal disimpan"),
      },
    );
  };

  const extendAudit = (
    row: MonthlyAuditRow,
    { reason, extendDays }: AuditDispensationInput,
  ) => {
    if (!row.auditId) {
      return;
    }
    extend.mutate(
      { auditId: row.auditId, payload: { extendDays, reason } },
      {
        onSuccess: (audit) =>
          addToast(
            "success",
            `Dispensasi ${row.truck.unitCode} tersimpan`,
            `Batas audit baru: ${audit.effectiveDueDate}`,
          ),
        onError: onError("Dispensasi gagal disimpan"),
      },
    );
  };

  return { planAudit, extendAudit };
}
