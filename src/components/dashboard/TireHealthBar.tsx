// src/components/dashboard/TireHealthBar.tsx
import type { TruckTireSummary } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import {
  getTireBarSegments,
  getTireCellText,
  TEXT_TONE_CLASSES,
} from "@/utils/dashboard";

const SEGMENTS = [
  { key: "ok", className: "bg-emerald-600" },
  { key: "warning", className: "bg-amber-600" },
  { key: "danger", className: "bg-red-600" },
  { key: "missing", className: "bg-slate-200" },
] as const;

/** Bar ban terpasang (hijau/kuning/merah/kosong) + teks ringkas */
export default function TireHealthBar({ tires }: { tires: TruckTireSummary }) {
  const segments = getTireBarSegments(tires);
  const label = getTireCellText(tires);
  return (
    <div className="flex w-[180px] flex-col gap-1.5">
      <div className="flex h-2 gap-px overflow-hidden rounded-full bg-slate-100">
        {SEGMENTS.filter((s) => segments[s.key] > 0).map((s) => (
          <span
            key={s.key}
            className={s.className}
            style={{ flexGrow: segments[s.key] }}
          />
        ))}
      </div>
      <span className={`text-xs font-bold ${TEXT_TONE_CLASSES[label.tone]}`}>
        {label.text}
      </span>
    </div>
  );
}
