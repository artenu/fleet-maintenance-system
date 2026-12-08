// src/components/tireDetail/TireEventTimeline.tsx
import { TIRE_EVENT_KIND_STYLES } from "@/constants/tireDetail";
import type {
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import { formatWeekdayDayMonth } from "@/utils/dateLabels";
import {
  formatKm,
  getEventKind,
  sortEventsNewestFirst,
} from "@/utils/tireDetail";
import TireEventSentence from "./TireEventSentence";

interface TireEventTimelineProps {
  record: TireLifecycleRecord;
  canViewFinancials: boolean;
}

/** Catatan kecil di bawah kalimat: km · petugas (· catatan untuk afkir/tambal) */
function getEventMeta(event: TireLifecycleEvent): string {
  const parts: string[] = [];
  if (event.odometerKm) {
    parts.push(formatKm(event.odometerKm));
  }
  if (event.actorName) {
    parts.push(event.actorName);
  }
  const showNotes = [
    "MARKED_AFKIR",
    "PUNCTURE_REPAIRED",
    "OVERRIDE_APPROVED",
    "DISPOSED_SCRAPPED",
  ];
  if (showNotes.includes(event.eventType) && event.notes) {
    parts.push(event.notes);
  }
  return parts.join(" · ");
}

/** Timeline perjalanan ban: terbaru di atas, tag "Terbaru" */
export default function TireEventTimeline({
  record,
  canViewFinancials,
}: TireEventTimelineProps) {
  const events = sortEventsNewestFirst(record.events);
  if (events.length === 0) {
    return (
      <p className="pt-5 text-sm text-slate-500">
        Belum ada kejadian tercatat.
      </p>
    );
  }

  return (
    <div className="flex flex-col pt-5">
      {events.map((event, index) => {
        const kind = TIRE_EVENT_KIND_STYLES[getEventKind(event.eventType)];
        return (
          <div key={event.id} className="flex gap-4">
            <div className="flex w-3.5 flex-col items-center">
              <span
                className={`mt-[3px] h-3.5 w-3.5 rounded-full ${kind.dotClassName}`}
              />
              {index < events.length - 1 && (
                <span className="mt-1 w-0.5 flex-1 bg-slate-200" />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1.5 pb-5">
              <div className="flex items-center gap-2.5">
                <span className="text-[13px] font-extrabold text-slate-600">
                  {formatWeekdayDayMonth(event.eventDate)}{" "}
                  {event.eventDate.slice(0, 4)}
                </span>
                {index === 0 && (
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    Terbaru
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1 text-[15px] text-slate-900">
                <strong className="mr-1">{kind.label}</strong>·{" "}
                <TireEventSentence
                  event={event}
                  record={record}
                  canViewFinancials={canViewFinancials}
                />
              </div>
              {getEventMeta(event) && (
                <span className="text-[13px] text-slate-500">
                  {getEventMeta(event)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
