// src/components/tireHistory/MutationFeed.tsx
import { TIRE_EVENT_KIND_STYLES } from "@/constants/tireDetail";
import { diffInDays, formatWeekdayDayMonth } from "@/utils/dateLabels";
import type { MutationEntry } from "@/utils/tireDetail";
import MutationCard from "./MutationCard";

interface MutationFeedProps {
  entries: MutationEntry[];
  today: string;
  onSelectTire: (tireId: string) => void;
}

/** "Hari ini · Senin, 28 Des", "Kemarin · ...", lainnya "Sabtu, 26 Des" (+tahun jika beda) */
function getDayHeading(date: string, today: string): string {
  const day = formatWeekdayDayMonth(date);
  const offset = diffInDays(date, today);
  if (offset === 0) {
    return `Hari ini · ${day}`;
  }
  if (offset === 1) {
    return `Kemarin · ${day}`;
  }
  return date.slice(0, 4) === today.slice(0, 4)
    ? day
    : `${day} ${date.slice(0, 4)}`;
}

function groupByDay(entries: MutationEntry[]): Array<[string, MutationEntry[]]> {
  const groups = new Map<string, MutationEntry[]>();
  entries.forEach((entry) => {
    const list = groups.get(entry.date) ?? [];
    list.push(entry);
    groups.set(entry.date, list);
  });
  return Array.from(groups.entries());
}

/** Feed aktivitas per hari dengan garis timeline di kiri */
export default function MutationFeed({
  entries,
  today,
  onSelectTire,
}: MutationFeedProps) {
  return (
    <div className="flex flex-col gap-3">
      {groupByDay(entries).map(([date, items]) => (
        <section key={date} className="flex flex-col gap-3">
          <div className="flex items-center gap-3 pt-2">
            <h2 className="whitespace-nowrap text-sm font-extrabold text-slate-800">
              {getDayHeading(date, today)}
            </h2>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          {items.map((entry) => (
            <div key={entry.id} className="flex gap-4">
              <div className="flex w-3 flex-col items-center">
                <span
                  className={`mt-6 h-2.5 w-2.5 rounded-full ${TIRE_EVENT_KIND_STYLES[entry.kind].dotClassName}`}
                />
                <span className="mt-1 w-0.5 flex-1 bg-slate-200" />
              </div>
              <div className="flex-1">
                <MutationCard entry={entry} onSelectTire={onSelectTire} />
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
