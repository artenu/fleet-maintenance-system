// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsTableRow.tsx
import { Zap } from "lucide-react";
import { TableCell, TableRow } from "@/components/common";
import {
  getCPKEfficiencyBadge,
  getCPKTierBadge,
} from "@/constants/analyticsCPK";
import type { TireAnalyticsTableRowProps } from "@/types/TireAnalyticsView";

/**
 * Satu baris data performa merk ban & nilai CPK
 */
export default function TireAnalyticsTableRow({
  item,
  canViewFinancials,
}: TireAnalyticsTableRowProps) {
  return (
    <TableRow>
      <TableCell className="font-black text-slate-900 tracking-wide">
        {item.brandName}
      </TableCell>
      <TableCell>{getCPKTierBadge(item.tier)}</TableCell>
      {canViewFinancials && (
        <TableCell className="font-semibold text-slate-700">
          {item.averageCost === null
            ? "-"
            : `Rp ${item.averageCost.toLocaleString("id-ID")}`}
        </TableCell>
      )}
      <TableCell className="font-black text-slate-900">
        {item.averageKmRun.toLocaleString("id-ID")} KM
      </TableCell>
      {canViewFinancials && (
        <TableCell>
          <span className="inline-flex items-center gap-1 font-black text-xs text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
            <Zap size={12} className="text-amber-500 fill-amber-500" />
            {item.cpkValue === null
              ? "Belum ada data"
              : `Rp ${item.cpkValue.toLocaleString("id-ID")} / KM`}
          </span>
        </TableCell>
      )}
      <TableCell className="text-xs font-semibold text-slate-700">
        {item.tireCount} ban
        <span className="block font-medium text-slate-500">
          {item.usedCount} sudah jalan
        </span>
      </TableCell>
      {canViewFinancials && (
        <TableCell className="text-right">
          {getCPKEfficiencyBadge(item.efficiencyRating)}
        </TableCell>
      )}
    </TableRow>
  );
}
