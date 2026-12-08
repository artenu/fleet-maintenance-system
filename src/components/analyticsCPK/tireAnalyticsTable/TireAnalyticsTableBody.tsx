// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsTableBody.tsx
import { TableBody, TableEmptyRow } from "@/components/common";
import type { TireAnalyticsTableBodyProps } from "@/types/TireAnalyticsView";
import TireAnalyticsTableRow from "./TireAnalyticsTableRow";

/**
 * Body tabel analitik merk & CPK dengan empty state RBAC-aware
 */
export default function TireAnalyticsTableBody({
  rows,
  canViewFinancials,
}: TireAnalyticsTableBodyProps) {
  return (
    <TableBody>
      {rows.map((item) => (
        <TireAnalyticsTableRow
          key={item.id}
          item={item}
          canViewFinancials={canViewFinancials}
        />
      ))}

      {rows.length === 0 && (
        <TableEmptyRow
          colSpan={canViewFinancials ? 7 : 5}
          message="Tidak ada data merk yang cocok dengan kata kunci pencarian."
        />
      )}
    </TableBody>
  );
}
