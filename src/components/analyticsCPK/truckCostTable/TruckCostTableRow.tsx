// src/components/analyticsCPK/truckCostTable/TruckCostTableRow.tsx
import { Badge, TableCell, TableRow } from "@/components/common";
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import type {
  TruckCostAnalyticsItem,
  TruckCostTableRowProps,
} from "@/types/TireAnalyticsView";

/**
 * Menentukan badge evaluasi status efisiensi truk tanpa nested ternary di JSX
 */
function getEvaluationBadgeConfig(truck: TruckCostAnalyticsItem): {
  variant: BadgeVariant;
  label: string;
} {
  if (truck.isHighestCost) {
    return { variant: "danger", label: "Beban Tertinggi" };
  }
  if (truck.isLongestServiceLife) {
    return { variant: "info", label: "Masa Pakai Terpanjang" };
  }
  if (truck.totalTires === 0) {
    return { variant: "warning", label: "Unit Standby" };
  }
  return { variant: "success", label: "Normal Efisien" };
}

/**
 * Satu baris data biaya ban & jam terbang truk pada TruckCostAnalyticsTable
 */
export default function TruckCostTableRow({
  truck,
  canViewFinancials,
}: TruckCostTableRowProps) {
  const evaluationBadge = getEvaluationBadgeConfig(truck);
  const rowHighlightClass = truck.isHighestCost
    ? "bg-rose-50/40"
    : truck.isLongestServiceLife
      ? "bg-sky-50/30"
      : undefined;

  return (
    <TableRow className={rowHighlightClass}>
      <TableCell>
        <div className="flex flex-col">
          <span className="font-black text-slate-900">{truck.unitCode}</span>
          <span className="text-[11px] text-slate-500">
            {truck.plateNumber}
          </span>
        </div>
      </TableCell>

      <TableCell>
        <div className="flex flex-col text-xs">
          <span className="font-semibold text-slate-700">
            {truck.chassisType === "3_AXLE"
              ? "3 Sumbu (18 Ban)"
              : "2 Sumbu (14 Ban)"}
          </span>
          <span className="text-[11px] text-slate-400">
            Trailer {truck.capacity}
          </span>
        </div>
      </TableCell>

      <TableCell className="font-medium text-slate-700 text-xs">
        {truck.driver}
      </TableCell>

      <TableCell>
        <div className="flex items-center gap-1.5">
          <span className="font-black text-slate-900 text-xs">
            {truck.currentOdometer.toLocaleString("id-ID")} KM
          </span>
          {truck.isLongestServiceLife && (
            <Badge
              variant="info"
              className="text-[10px] py-0.5 px-1.5 font-bold">
              #1 Odometer
            </Badge>
          )}
        </div>
      </TableCell>

      {canViewFinancials && (
        <TableCell>
          <div className="flex items-center gap-1.5">
            <span className="font-black text-rose-600 text-xs">
              Rp {truck.totalTireCost.toLocaleString("id-ID")}
            </span>
            {truck.isHighestCost && (
              <Badge
                variant="danger"
                className="text-[10px] py-0.5 px-1.5 font-bold">
                #1 Beban Biaya
              </Badge>
            )}
          </div>
        </TableCell>
      )}

      <TableCell className="text-xs text-slate-700 font-semibold">
        {truck.totalTires > 0 ? (
          `${truck.averageTireKmRun.toLocaleString("id-ID")} KM (${truck.totalTires} Ban)`
        ) : (
          <span className="italic text-slate-400">0 Ban Aktif</span>
        )}
      </TableCell>

      <TableCell className="text-right">
        <Badge variant={evaluationBadge.variant} className="text-xs">
          {evaluationBadge.label}
        </Badge>
      </TableCell>
    </TableRow>
  );
}
