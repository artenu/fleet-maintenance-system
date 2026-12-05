// src/components/auditSchedule/AuditComplianceHistorySection.tsx
import { usePermissions } from "@/hooks/auth";
import type { AuditComplianceHistorySectionProps } from "@/types/TireAuditScheduleView";
import AuditComplianceRankingTable from "./AuditComplianceRankingTable";
import AuditMonthlyHistoryTable from "./AuditMonthlyHistoryTable";
import MonthlyInspectionSummaryCards from "./MonthlyInspectionSummaryCards";

/**
 * Seksi Historical & Skor Kontrol Audit Bulanan (MOM 21-11-2026 #4):
 * 1. Ringkasan Unit yang Sudah vs Belum Diinspeksi Bulan Ini (Ban + Form Surveyor)
 * 2. Skor Kontrol Jadwal Audit Bulanan per Unit Truk
 * 3. Log Histori Audit Bulanan Gabungan (6 Bulan Terakhir)
 */
export default function AuditComplianceHistorySection({
  truckList,
  complianceSummaries,
  historyRecords,
  historyTruckFilter,
  onChangeHistoryTruckFilter,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: AuditComplianceHistorySectionProps) {
  const { canInspectTires, canSubmitBap } = usePermissions();

  return (
    <div className="space-y-5">
      <MonthlyInspectionSummaryCards
        complianceSummaries={complianceSummaries}
        canInspectTires={canInspectTires}
        canSubmitBap={canSubmitBap}
        onNavigateTireInspection={onNavigateTireInspection}
        onNavigateSurveyorInspection={onNavigateSurveyorInspection}
      />

      <AuditComplianceRankingTable
        complianceSummaries={complianceSummaries}
        onNavigateTireInspection={onNavigateTireInspection}
      />

      <AuditMonthlyHistoryTable
        truckList={truckList}
        historyRecords={historyRecords}
        historyTruckFilter={historyTruckFilter}
        onChangeHistoryTruckFilter={onChangeHistoryTruckFilter}
        onNavigateTireInspection={onNavigateTireInspection}
      />
    </div>
  );
}
