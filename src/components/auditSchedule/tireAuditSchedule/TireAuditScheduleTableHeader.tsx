// src/components/auditSchedule/TireAuditScheduleTableHeader.tsx
import { TableHead, TableHeader } from "@/components/common";
import { AUDIT_SCHEDULE_TABLE_COLUMNS } from "@/constants/auditSchedule";
import type {
  AuditScheduleSortKey,
  TireAuditScheduleTableHeaderProps,
} from "@/types/TireAuditScheduleView";

export default function TireAuditScheduleTableHeader({
  getSortDirection,
  onSort,
}: TireAuditScheduleTableHeaderProps) {
  return (
    <TableHeader>
      <tr>
        {AUDIT_SCHEDULE_TABLE_COLUMNS.map((col) => {
          if (
            !col.sortable ||
            col.key === "combinedAudit" ||
            col.key === "actions"
          ) {
            return (
              <TableHead key={col.key} className={col.className}>
                {col.label}
              </TableHead>
            );
          }

          const sortKey: AuditScheduleSortKey = col.key;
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
