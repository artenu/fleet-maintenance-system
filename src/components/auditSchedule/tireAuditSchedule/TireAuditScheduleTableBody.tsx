// src/components/auditSchedule/TireAuditScheduleTableBody.tsx
import { TableBody, TableEmptyRow } from "@/components/common";
import type { TireAuditScheduleTableBodyProps } from "@/types/TireAuditScheduleView";
import TireAuditScheduleTableRow from "./TireAuditScheduleTableRow";

export default function TireAuditScheduleTableBody({
  rows,
  canRescheduleAudit,
  canInspectTires,
  canSubmitBap,
  onOpenReschedule,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: TireAuditScheduleTableBodyProps) {
  return (
    <TableBody>
      {rows.map((truck) => (
        <TireAuditScheduleTableRow
          key={truck.id}
          truck={truck}
          canRescheduleAudit={canRescheduleAudit}
          canInspectTires={canInspectTires}
          canSubmitBap={canSubmitBap}
          onOpenReschedule={onOpenReschedule}
          onNavigateTireInspection={onNavigateTireInspection}
          onNavigateSurveyorInspection={onNavigateSurveyorInspection}
        />
      ))}

      {rows.length === 0 && (
        <TableEmptyRow
          colSpan={8}
          message="Tidak ada unit yang cocok dengan kriteria filter audit."
        />
      )}
    </TableBody>
  );
}
