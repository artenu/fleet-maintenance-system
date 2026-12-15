// src/hooks/apiData/useApiActions.ts
// Aksi tulis halaman redesign ke BE (rencana audit, dispensasi, status akhir ban) + toast
import {
  useDisposeTireMutation,
  useExtendAuditMutation,
  usePlanAuditMutation,
  useRecordTireSaleMutation,
} from "@/hooks/mutations";
import type { ApiError } from "@/lib/api-client";
import type {
  AuditDispensationInput,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import type { TireDisposalPayload } from "@/types/TireLifecycleView";

type AddToast = (
  type: "success" | "warning" | "info",
  title: string,
  description?: string,
) => void;

export function useApiActions(addToast: AddToast) {
  const plan = usePlanAuditMutation();
  const extend = useExtendAuditMutation();
  const dispose = useDisposeTireMutation();
  const recordSale = useRecordTireSaleMutation();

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

  const disposeTire = (payload: TireDisposalPayload) => {
    const { tireId, serialNumber, disposition, disposedAt, reason } = payload;
    const title = `Status Akhir Ban ${serialNumber} Ditetapkan`;
    const base = { disposition, disposedAt, reason };
    const handleError = onError("Status akhir ban gagal disimpan");

    if (disposition === "SOLD") {
      recordSale.mutate(
        {
          tireId,
          payload: {
            ...base,
            salePrice: payload.salePrice?.toFixed(2),
            buyerName: payload.buyerName,
            files: payload.proofFiles ?? [],
          },
        },
        {
          onSuccess: () =>
            addToast("info", title, `Ban tercatat resmi DIJUAL ke ${payload.buyerName || "Pembeli"}.`),
          onError: handleError,
        },
      );
      return;
    }
    dispose.mutate(
      { tireId, payload: base },
      {
        onSuccess: () =>
          addToast("warning", title, "Ban tercatat resmi DIAFKIRKAN / DIMUSNAHKAN dari armada."),
        onError: handleError,
      },
    );
  };

  return { planAudit, extendAudit, disposeTire };
}
