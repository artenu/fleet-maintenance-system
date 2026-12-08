// src/components/tireInventory/TireInventoryTableHeader.tsx
import { TableHead, TableHeader } from "@/components/common";
import { INVENTORY_TABLE_COLUMNS } from "@/constants/inventory/tireInventory";
import type {
  InventorySortKey,
  TireInventoryTableHeaderProps,
} from "@/types/TireInventoryView";

export default function TireInventoryTableHeader({
  canViewFinancials,
  getSortDirection,
  onSort,
}: TireInventoryTableHeaderProps) {
  const visibleColumns = INVENTORY_TABLE_COLUMNS.filter(
    (col) => !col.financialOnly || canViewFinancials,
  );

  return (
    <TableHeader>
      <tr>
        {visibleColumns.map((col) => {
          if (!col.sortable || col.key === "size" || col.key === "actions") {
            return (
              <TableHead key={col.key} className={col.className}>
                {col.label}
              </TableHead>
            );
          }

          const sortKey: InventorySortKey = col.key;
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
