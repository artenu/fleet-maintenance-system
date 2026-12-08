// src/components/dashboard/FleetReadinessCard.tsx
import { Card } from "@/components/common";
import { READINESS_ORDER, READINESS_STYLES } from "@/constants/dashboard";
import type { TruckReadiness } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

interface FleetReadinessCardProps {
  counts: Record<TruckReadiness, number>;
  total: number;
  updatedAt: string;
}

/** Bar tersegmen kesiapan armada + legenda angka */
export default function FleetReadinessCard({
  counts,
  total,
  updatedAt,
}: FleetReadinessCardProps) {
  return (
    <Card className="flex flex-col gap-4 px-6!">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900">
          Kesiapan armada hari ini
        </h2>
        <span className="text-xs text-slate-500">
          {total} truk · diperbarui {updatedAt}
        </span>
      </div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-slate-100">
        {READINESS_ORDER.filter((status) => counts[status] > 0).map(
          (status) => (
            <span
              key={status}
              className={READINESS_STYLES[status].barClassName}
              style={{ flexGrow: counts[status] }}
              title={`${READINESS_STYLES[status].label}: ${counts[status]}`}
            />
          ),
        )}
      </div>
      <div className="flex flex-wrap gap-x-9 gap-y-2">
        {READINESS_ORDER.map((status) => (
          <span key={status} className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${READINESS_STYLES[status].dotClassName}`}
            />
            <span className="text-sm text-slate-600">
              {READINESS_STYLES[status].label}
            </span>
            <strong className="ml-1 text-xl font-extrabold text-slate-900">
              {counts[status]}
            </strong>
          </span>
        ))}
      </div>
    </Card>
  );
}
