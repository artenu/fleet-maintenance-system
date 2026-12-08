// src/components/auditSchedule/monthlyBoard/PendingAuditCard.tsx
import { Button, Card } from "@/components/common";
import type {
  MonthlyAuditPermissions,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import {
  getNextAuditAction,
  isMonthlyAuditOverdue,
} from "@/utils/auditSchedule";
import AuditDayPicker from "./AuditDayPicker";
import AuditStepIndicator from "./AuditStepIndicator";
import {
  SCHEDULE_TONE_CLASSES,
  getActionLabel,
  getScheduleText,
  getStepLabel,
} from "./auditCardText";

export interface PendingAuditCardProps {
  row: MonthlyAuditRow;
  today: string;
  isCurrentMonth: boolean;
  permissions: MonthlyAuditPermissions;
  isPlanning: boolean;
  onTogglePlanning: (truckId: string) => void;
  onPickDate: (truckId: string, date: string | null) => void;
  onOpenDispensation: (row: MonthlyAuditRow) => void;
  onInspectTires?: (unitCode: string) => void;
  onFillBap?: (unitCode: string) => void;
}

/** Kartu satu truk yang auditnya belum selesai: langkah, jadwal, satu aksi utama */
export default function PendingAuditCard({
  row,
  today,
  isCurrentMonth,
  permissions,
  isPlanning,
  onTogglePlanning,
  onPickDate,
  onOpenDispensation,
  onInspectTires,
  onFillBap,
}: PendingAuditCardProps) {
  const { truck } = row;
  const schedule = getScheduleText(row, today, isCurrentMonth);
  const action = isCurrentMonth
    ? getNextAuditAction(row, today, permissions)
    : "NONE";
  const canManage =
    isCurrentMonth &&
    permissions.canRescheduleAudit &&
    !isMonthlyAuditOverdue(row, today);

  const runAction = () => {
    if (action === "DISPENSE") {
      onOpenDispensation(row);
    } else if (action === "PLAN") {
      onTogglePlanning(truck.id);
    } else if (action === "INSPECT_TIRES") {
      onInspectTires?.(truck.unitCode);
    } else if (action === "FILL_BAP") {
      onFillBap?.(truck.unitCode);
    }
  };

  return (
    <Card className="flex flex-wrap items-center gap-x-6 gap-y-3.5 px-[18px]! py-4!">
      <div className="w-[120px] shrink-0">
        <div className="text-[17px] font-extrabold text-slate-900">
          {truck.unitCode}
        </div>
        <div className="text-[13px] text-slate-500">{truck.plateNumber}</div>
      </div>

      <div className="flex flex-1 gap-[18px] whitespace-nowrap">
        <AuditStepIndicator
          state={row.tireStep.state}
          label={getStepLabel("Cek ban", row.tireStep)}
        />
        <AuditStepIndicator
          state={row.bapStep.state}
          label={getStepLabel("BAP", row.bapStep)}
        />
      </div>

      <div className="w-[200px] shrink-0">
        <div
          className={`text-sm font-bold ${SCHEDULE_TONE_CLASSES[schedule.tone]}`}
        >
          {schedule.text}
        </div>
        {schedule.note && (
          <div className="text-xs font-semibold text-blue-700">
            {schedule.note}
          </div>
        )}
        {canManage && (
          <div className="mt-0.5 flex gap-3 text-xs">
            {row.plannedDate && action !== "PLAN" && (
              <button
                type="button"
                onClick={() => onTogglePlanning(truck.id)}
                className="cursor-pointer font-semibold text-slate-500 hover:text-slate-900 hover:underline"
              >
                Ubah jadwal
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDispensation(row)}
              className="cursor-pointer font-semibold text-slate-500 hover:text-slate-900 hover:underline"
            >
              Tunda
            </button>
          </div>
        )}
      </div>

      <div className="shrink-0 text-right">
        {action !== "NONE" && (
          <Button
            variant={
              action === "DISPENSE"
                ? "primary"
                : action === "PLAN"
                  ? "outline"
                  : "secondary"
            }
            onClick={runAction}
            className={
              action === "PLAN"
                ? "border-amber-300! bg-amber-50! text-amber-800! hover:bg-amber-100!"
                : ""
            }
          >
            {getActionLabel(action, row)}
          </Button>
        )}
      </div>

      {isPlanning && (
        <AuditDayPicker
          today={today}
          dueDate={row.dueDate}
          plannedDate={row.plannedDate}
          onPick={(date) => onPickDate(truck.id, date)}
          onCancel={() => onTogglePlanning(truck.id)}
        />
      )}
    </Card>
  );
}
