// src/components/dashboard/FleetHealthTableHeader.tsx
import { TableHead, TableHeader } from "@/components/common";
import { FLEET_TABLE_COLUMNS } from "@/constants/dashboard/fleetHealthTableConstants";
import type { FleetHealthTableHeaderProps } from "@/types/FleetHealthDashboardView";

export default function FleetHealthTableHeader({
  getSortDirection,
  onSort,
}: FleetHealthTableHeaderProps) {
  return (
    <TableHeader>
      <tr>
        {FLEET_TABLE_COLUMNS.map((col) => {
          if (!col.sortable || col.key === "actions") {
            return (
              <TableHead key={col.key} className={col.className}>
                {col.label}
              </TableHead>
            );
          }

          const sortKey = col.key;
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
