// src/components/dashboard/ReadinessBadge.tsx
import { READINESS_STYLES } from "@/constants/dashboard";
import type { TruckReadiness } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

/** Pil status hari ini: "● Tidak layak jalan" */
export default function ReadinessBadge({ status }: { status: TruckReadiness }) {
  const style = READINESS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${style.badgeClassName}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dotClassName}`} />
      {style.label}
    </span>
  );
}
