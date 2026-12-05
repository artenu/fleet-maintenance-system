// src/components/analyticsCPK/truckCostTable/TruckCostTableBody.tsx
import { TableBody, TableEmptyRow } from "@/components/common";
import type { TruckCostTableBodyProps } from "@/types/TireAnalyticsView";
import TruckCostTableRow from "./TruckCostTableRow";

/**
 * Body tabel perbandingan biaya & masa pakai antar truk dengan empty state RBAC-aware
 */
export default function TruckCostTableBody({
  rows,
  canViewFinancials,
}: TruckCostTableBodyProps) {
  return (
    <TableBody>
      {rows.map((truck) => (
        <TruckCostTableRow
          key={truck.id}
          truck={truck}
          canViewFinancials={canViewFinancials}
        />
      ))}

      {rows.length === 0 && (
        <TableEmptyRow
          colSpan={canViewFinancials ? 7 : 6}
          message="Tidak ada data truk yang cocok dengan kata kunci pencarian."
        />
      )}
    </TableBody>
  );
}
