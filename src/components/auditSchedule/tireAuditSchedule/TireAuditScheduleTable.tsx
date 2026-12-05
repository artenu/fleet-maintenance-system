// src/components/auditSchedule/TireAuditScheduleTable.tsx
import { Filter } from "lucide-react";
import {
  Card,
  Table,
  TablePagination,
  TableToolbar,
} from "@/components/common";
import { Select } from "@/components/forms";
import {
  AUDIT_SCHEDULE_SORT_COMPARATORS,
  AUDIT_STATUS_FILTER_OPTIONS,
} from "@/constants/auditSchedule";
import { usePermissions } from "@/hooks/auth";
import { useClientTable } from "@/hooks/common";
import type {
  AuditScheduleSortKey,
  AuditStatusFilter,
  TireAuditScheduleTableProps,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import TireAuditScheduleTableBody from "./TireAuditScheduleTableBody";
import TireAuditScheduleTableHeader from "./TireAuditScheduleTableHeader";

/**
 * Komponen Tabel Jadwal Audit Fisik Rutin Truk (Gabungan Inspeksi Ban + Form Surveyor BAP)
 */
export default function TireAuditScheduleTable({
  filteredTrucks,
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusFilterChange,
  onOpenReschedule,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: TireAuditScheduleTableProps) {
  const { canRescheduleAudit, canInspectTires, canSubmitBap } =
    usePermissions();

  const {
    paginatedData,
    getSortDirection,
    toggleSort,
    page,
    limit,
    total,
    totalPages,
    setPage,
    setLimit,
  } = useClientTable<TruckFleetTireItem, AuditScheduleSortKey>({
    data: filteredTrucks,
    initialLimit: 10,
    sortComparators: AUDIT_SCHEDULE_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        title="Daftar Jadwal Audit Fisik Unit Truk"
        description={
          <>
            Siklus Audit Berjalan: <strong>Oktober / November 2026</strong>
          </>
        }
        searchValue={searchTerm}
        onSearchChange={onSearchTermChange}
        searchPlaceholder="Cari plat, supir, PIC..."
        filters={
          <div className="w-48">
            <Select
              icon={Filter}
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(e.target.value as AuditStatusFilter)
              }
              options={AUDIT_STATUS_FILTER_OPTIONS}
            />
          </div>
        }
      />

      <Table>
        <TireAuditScheduleTableHeader
          getSortDirection={getSortDirection}
          onSort={toggleSort}
        />
        <TireAuditScheduleTableBody
          rows={paginatedData}
          canRescheduleAudit={canRescheduleAudit}
          canInspectTires={canInspectTires}
          canSubmitBap={canSubmitBap}
          onOpenReschedule={onOpenReschedule}
          onNavigateTireInspection={onNavigateTireInspection}
          onNavigateSurveyorInspection={onNavigateSurveyorInspection}
        />
      </Table>

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={setLimit}
        itemLabel="unit"
      />
    </Card>
  );
}
