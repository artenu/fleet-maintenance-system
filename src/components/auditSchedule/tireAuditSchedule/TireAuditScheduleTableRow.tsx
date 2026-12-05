// src/components/auditSchedule/TireAuditScheduleTableRow.tsx
import { CheckCircle2, ClipboardCheck, Clock, Disc, User } from "lucide-react";
import { Badge, Button, TableCell, TableRow } from "@/components/common";
import { getAuditStatusBadge } from "@/constants/auditSchedule";
import type { TireAuditScheduleTableRowProps } from "@/types/TireAuditScheduleView";
import {
  getAuditStatus,
  getDaysUntilDue,
  getDueCountdownLabel,
  isCombinedAuditComplete,
} from "@/utils/auditSchedule";

export default function TireAuditScheduleTableRow({
  truck,
  canRescheduleAudit,
  canInspectTires,
  canSubmitBap,
  onOpenReschedule,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: TireAuditScheduleTableRowProps) {
  const { auditSchedule } = truck;
  const status = getAuditStatus(auditSchedule);
  const daysLeft = getDaysUntilDue(auditSchedule);
  const tireDone = Boolean(auditSchedule.tireInspectionCompletedAt);
  const surveyorDone = Boolean(auditSchedule.vehicleInspectionCompletedAt);
  const combinedDone = isCombinedAuditComplete(auditSchedule);
  const canReschedule =
    status === "OVERDUE" || status === "DUE_SOON" || status === "RESCHEDULED";

  return (
    <TableRow
      onClick={
        onNavigateTireInspection
          ? () => onNavigateTireInspection(truck.id)
          : undefined
      }
      title={
        onNavigateTireInspection
          ? `Klik baris untuk membuka Digital Twin ${truck.unitCode}`
          : undefined
      }>
      <TableCell>
        <strong className="text-slate-900 font-black block">
          {truck.unitCode}
        </strong>
        <span className="text-[11px] text-slate-500 font-medium">
          {truck.plateNumber}
        </span>
      </TableCell>

      <TableCell className="text-slate-700 font-semibold">
        <div className="flex items-center gap-1.5">
          <User size={12} className="text-slate-400" />
          <span>{truck.driver}</span>
        </div>
      </TableCell>

      <TableCell>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {tireDone ? (
              <Badge variant="success" className="text-[10px]">
                ✔ Ban ({auditSchedule.tireInspectionCompletedAt})
              </Badge>
            ) : canInspectTires ? (
              <Button
                size="sm"
                variant="outline"
                icon={Disc}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateTireInspection?.(truck.id);
                }}
                className="py-0.5 px-2 text-[10px] border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100">
                Cek Ban
              </Button>
            ) : (
              <Badge variant="warning" className="text-[10px]">
                Ban ⏳
              </Badge>
            )}

            {surveyorDone ? (
              <Badge variant="success" className="text-[10px]">
                ✔ Form BAP ({auditSchedule.vehicleInspectionCompletedAt})
              </Badge>
            ) : canSubmitBap ? (
              <Button
                size="sm"
                variant="outline"
                icon={ClipboardCheck}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateSurveyorInspection?.(truck.unitCode);
                }}
                className="py-0.5 px-2 text-[10px] border-blue-300 text-blue-800 bg-blue-50 hover:bg-blue-100">
                Isi Form BAP
              </Button>
            ) : (
              <Badge variant="info" className="text-[10px]">
                BAP ⏳
              </Badge>
            )}
          </div>
          <span
            className={`block text-[10px] font-bold ${
              combinedDone
                ? "text-emerald-700"
                : tireDone || surveyorDone
                  ? "text-amber-700"
                  : "text-slate-400"
            }`}>
            {combinedDone
              ? "2/2 Audit Gabungan Lengkap"
              : tireDone || surveyorDone
                ? "1/2 Parsial — Lengkapi sisa pemeriksaan"
                : "0/2 Belum diinspeksi bulan ini"}
          </span>
        </div>
      </TableCell>

      <TableCell className="text-slate-500 font-medium">
        {auditSchedule.lastAuditDate ?? "-"}
      </TableCell>

      <TableCell>
        <span className="font-black text-slate-900 block">
          {auditSchedule.nextAuditSchedule ?? "-"}
        </span>
        <span
          className={`text-[11px] font-bold ${
            status === "OVERDUE"
              ? "text-rose-600"
              : status === "DUE_SOON"
                ? "text-amber-600"
                : "text-slate-400"
          }`}>
          {getDueCountdownLabel(daysLeft)}
        </span>
      </TableCell>

      <TableCell>{getAuditStatusBadge(status)}</TableCell>

      <TableCell className="text-slate-600 font-medium">
        {auditSchedule.surveyorName}
      </TableCell>

      <TableCell className="text-right">
        <div className="flex flex-col items-end gap-1.5">
          {auditSchedule.rescheduledTo && (
            <span
              className="inline-flex items-center gap-1 font-bold text-blue-700 text-[11px]"
              title={auditSchedule.rescheduleReason || undefined}>
              <Clock size={12} /> Diundur s/d {auditSchedule.rescheduledTo}
            </span>
          )}
          {canReschedule ? (
            canRescheduleAudit ? (
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenReschedule(truck);
                }}>
                {status === "RESCHEDULED"
                  ? "Perpanjang Lagi"
                  : "Izin Reschedule"}
              </Button>
            ) : (
              <span className="text-[11px] font-semibold text-amber-700">
                Menunggu Kepala Mekanik
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 text-[11px]">
              <CheckCircle2 size={12} /> Terjadwal Aman
            </span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
