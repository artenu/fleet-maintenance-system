// src/components/dashboard/TruckTimeline.tsx
import type { TruckTimelineEntry } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { formatWeekdayDayMonth } from "@/utils/dateLabels";

/** Timeline kejadian truk: terbaru di atas */
export default function TruckTimeline({
  entries,
}: {
  entries: TruckTimelineEntry[];
}) {
  if (entries.length === 0) {
    return (
      <p className="pt-5 text-sm text-slate-500">
        Belum ada kejadian tercatat.
      </p>
    );
  }
  return (
    <div className="flex flex-col pt-5">
      {entries.map((entry, index) => (
        <div key={entry.id} className="flex gap-4">
          <div className="flex w-3.5 flex-col items-center">
            <span
              className={`mt-[3px] h-3.5 w-3.5 rounded-full ${entry.dotClassName}`}
            />
            {index < entries.length - 1 && (
              <span className="mt-1 w-0.5 flex-1 bg-slate-200" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1 pb-5">
            <span className="text-[13px] font-extrabold text-slate-600">
              {formatWeekdayDayMonth(entry.date)} {entry.date.slice(0, 4)}
            </span>
            <span className="text-[15px] text-slate-900">
              <strong>{entry.label}</strong> · {entry.text}
            </span>
            {entry.meta && (
              <span className="text-[13px] text-slate-500">{entry.meta}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
