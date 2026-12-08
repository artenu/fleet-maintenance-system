// src/components/analyticsCPK/truckCostTable/TruckCostTableHeader.tsx
import { TableHead, TableHeader } from "@/components/common";
import { TRUCK_COST_TABLE_COLUMNS } from "@/constants/analyticsCPK";
import type {
  TruckCostSortKey,
  TruckCostTableHeaderProps,
} from "@/types/TireAnalyticsView";

/**
 * Header kolom sortable untuk tabel perbandingan biaya & odometer antar truk
 */
export default function TruckCostTableHeader({
  canViewFinancials,
  getSortDirection,
  onSort,
}: TruckCostTableHeaderProps) {
  const visibleColumns = TRUCK_COST_TABLE_COLUMNS.filter(
    (col) => !col.financialOnly || canViewFinancials,
  );

  return (
    <TableHeader>
      <tr>
        {visibleColumns.map((col) => {
          if (!col.sortable || col.key === "evaluation") {
            return (
              <TableHead key={col.key} className={col.className}>
                {col.label}
              </TableHead>
            );
          }

          const sortKey: TruckCostSortKey = col.key;
          return (
            <TableHead
              key={col.key}
              sortable
              sortDirection={getSortDirection(sortKey)}
              onSort={() => onSort(sortKey)}
              className={col.className}>
              {col.label}
            </TableHead>
          );
        })}
      </tr>
    </TableHeader>
  );
}
