// src/components/auditSchedule/unitHistory/UnitAuditTimeline.tsx
import type { UnitAuditCompliance } from "@/types/TireAuditScheduleView";
import { getMonthLabel } from "@/utils/dateLabels";
import AuditStepIndicator from "../monthlyBoard/AuditStepIndicator";
import { getStepLabel } from "../monthlyBoard/auditCardText";
import MonthStatusSquare from "./MonthStatusSquare";
import { getMonthEntryMeta, getMonthEntryTitle } from "./unitHistoryText";

/** Timeline audit per bulan (terbaru di atas) */
export default function UnitAuditTimeline({
  item,
}: {
  item: UnitAuditCompliance;
}) {
  const entries = [...item.months].reverse();
  return (
    <div className="flex flex-col pt-5">
      {entries.map((entry, index) => (
        <div key={entry.monthKey} className="flex gap-3.5">
          <div className="flex w-[22px] flex-col items-center">
            <MonthStatusSquare status={entry.status} />
            {index < entries.length - 1 && (
              <span className="mt-1 w-0.5 flex-1 bg-slate-200" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1.5 pb-4">
            <span className="text-[13px] font-extrabold text-slate-600">
              {getMonthLabel(entry.monthKey)}
            </span>
            <span className="text-[15px] font-bold text-slate-900">
              {getMonthEntryTitle(entry)}
            </span>
            {entry.row && (
              <div className="flex gap-4">
                <AuditStepIndicator
                  state={entry.row.tireStep.state}
                  label={getStepLabel("Cek ban", entry.row.tireStep)}
                />
                <AuditStepIndicator
                  state={entry.row.bapStep.state}
                  label="BAP"
                />
              </div>
            )}
            <span className="text-[13px] text-slate-500">
              {getMonthEntryMeta(entry)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
