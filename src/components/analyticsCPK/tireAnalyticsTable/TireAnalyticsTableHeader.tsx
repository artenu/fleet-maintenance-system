// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsTableHeader.tsx
import { TableHead, TableHeader } from "@/components/common";
import { BRAND_ANALYTICS_TABLE_COLUMNS } from "@/constants/analyticsCPK";
import type {
  BrandAnalyticsSortKey,
  BrandAnalyticsTableHeaderProps,
} from "@/types/TireAnalyticsView";

/**
 * Header kolom sortable untuk tabel peringkat efisiensi merk & CPK ban
 */
export default function TireAnalyticsTableHeader({
  canViewFinancials,
  getSortDirection,
  onSort,
}: BrandAnalyticsTableHeaderProps) {
  const visibleColumns = BRAND_ANALYTICS_TABLE_COLUMNS.filter(
    (col) => !col.financialOnly || canViewFinancials,
  );

  return (
    <TableHeader>
      <tr>
        {visibleColumns.map((col) => {
          if (!col.sortable || col.key === "recommendedAxle") {
            return (
              <TableHead key={col.key} className={col.className}>
                {col.label}
              </TableHead>
            );
          }

          const sortKey: BrandAnalyticsSortKey = col.key;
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
