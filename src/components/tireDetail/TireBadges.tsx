// src/components/tireDetail/TireBadges.tsx
import {
  TIRE_EVENT_KIND_STYLES,
  TIRE_LOCATION_STYLES,
  type TireEventKind,
} from "@/constants/tireDetail";
import type { TireLifecycleLocationStatus } from "@/types/TireLifecycleView";
import { getConditionBarClass } from "@/utils/tireDetail";

/** Titik warna + nama jenis kejadian */
export function TireEventKindLabel({ kind }: { kind: TireEventKind }) {
  const style = TIRE_EVENT_KIND_STYLES[kind];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-bold text-slate-700">
      <span className={`h-2.5 w-2.5 rounded-full ${style.dotClassName}`} />
      {style.label}
    </span>
  );
}

/** Badge status lokasi ban: Terpasang, Di gudang, ... */
export function TireLocationBadge({
  status,
}: {
  status: TireLifecycleLocationStatus;
}) {
  const style = TIRE_LOCATION_STYLES[status];
  return (
    <span
      className={`inline-flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-extrabold ${style.badgeClassName}`}
    >
      <span className={`h-[7px] w-[7px] rounded-full ${style.dotClassName}`} />
      {style.label}
    </span>
  );
}

interface ConditionBarProps {
  percent: number;
  label?: string;
  className?: string;
}

/** Bar kondisi fisik (hijau / kuning / merah) */
export function ConditionBar({
  percent,
  label,
  className = "w-[140px]",
}: ConditionBarProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label !== undefined && (
        <div className="flex justify-between text-sm">
          <strong className="text-slate-900">{percent}%</strong>
          <span className="text-xs font-bold text-slate-500">{label}</span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-1.5 ${getConditionBarClass(percent)}`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>
    </div>
  );
}
