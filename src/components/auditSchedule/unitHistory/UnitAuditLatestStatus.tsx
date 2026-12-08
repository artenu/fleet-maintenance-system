// src/components/auditSchedule/unitHistory/UnitAuditLatestStatus.tsx
import { FactCard } from "@/components/common";
import type { UnitAuditCompliance } from "@/types/TireAuditScheduleView";
import { formatWeekdayDayMonth, getMonthShortLabel } from "@/utils/dateLabels";
import AuditStepIndicator from "../monthlyBoard/AuditStepIndicator";
import { getStepLabel } from "../monthlyBoard/auditCardText";
import MonthStatusSquare from "./MonthStatusSquare";
import {
  formatDelayDays,
  getAttentionText,
  getCurrentAuditSubText,
  getMonthEntryTitle,
} from "./unitHistoryText";
import { CURRENT_AUDIT_STYLES } from "@/constants/auditSchedule";

function getLastCompleted(item: UnitAuditCompliance) {
  return [...item.months].reverse().find((entry) => entry.row?.isDone) ?? null;
}

/** Tab "Status terakhir": 4 fakta + kotak peringatan jika kurang terkontrol */
export default function UnitAuditLatestStatus({
  item,
}: {
  item: UnitAuditCompliance;
}) {
  const current = item.current;
  const lastDone = getLastCompleted(item);

  return (
    <div className="flex flex-col gap-3 pt-5">
      <div className="grid grid-cols-2 gap-3">
        <FactCard
          label="Audit bulan ini"
          value={CURRENT_AUDIT_STYLES[item.currentState].label}
          sub={getCurrentAuditSubText(item)}
        >
          <div className="flex gap-3.5 pt-1">
            <AuditStepIndicator
              state={current.tireStep.state}
              label={getStepLabel("Cek ban", current.tireStep)}
            />
            <AuditStepIndicator state={current.bapStep.state} label="BAP" />
          </div>
        </FactCard>
        <FactCard
          label="Audit terakhir selesai"
          value={
            lastDone?.row
              ? formatWeekdayDayMonth(lastDone.row.completedAt)
              : "Belum ada"
          }
          sub={
            lastDone ? getMonthEntryTitle(lastDone).split(" · ")[0] : undefined
          }
        />
        <FactCard
          label={`Tepat waktu (${item.months.length} bulan)`}
          value={
            item.onTimeRatePercent === null ? "–" : `${item.onTimeRatePercent}%`
          }
          sub={`${item.onTimeCount} dari ${item.closedMonthCount} bulan yang sudah ditutup`}
        >
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.months.map((entry) => (
              <span
                key={entry.monthKey}
                className="flex flex-col items-center gap-1"
              >
                <MonthStatusSquare status={entry.status} />
                <span className="text-[10px] font-bold text-slate-500">
                  {getMonthShortLabel(entry.monthKey)}
                </span>
              </span>
            ))}
          </div>
        </FactCard>
        <FactCard
          label="Dispensasi & keterlambatan"
          value={`${item.dispensationCount}× dispensasi`}
          sub={`Rata-rata telat ${formatDelayDays(item.avgDelayDays)} · ${item.missedCount} bulan tidak diaudit`}
        />
      </div>
      {item.tier === "KURANG_TERKONTROL" && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          <strong>Perlu perhatian:</strong> {getAttentionText(item)}
        </div>
      )}
    </div>
  );
}
