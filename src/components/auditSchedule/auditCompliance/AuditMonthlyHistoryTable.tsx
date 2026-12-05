// src/components/auditSchedule/AuditMonthlyHistoryTable.tsx
import { Filter, History } from "lucide-react";
import {
  Badge,
  Card,
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TablePagination,
  TableRow,
  TableToolbar,
} from "@/components/common";
import { Select } from "@/components/forms";
import {
  AUDIT_HISTORY_SORT_COMPARATORS,
  AUDIT_HISTORY_TABLE_COLUMNS,
} from "@/constants/auditSchedule";
import { useClientTable } from "@/hooks/common";
import type {
  AuditHistorySortKey,
  AuditMonthlyHistoryTableProps,
  MonthlyAuditHistoryRecord,
} from "@/types/TireAuditScheduleView";

export default function AuditMonthlyHistoryTable({
  truckList,
  historyRecords,
  historyTruckFilter,
  onChangeHistoryTruckFilter,
  onNavigateTireInspection,
}: AuditMonthlyHistoryTableProps) {
  const {
    searchQuery,
    setSearchQuery,
    paginatedData,
    getSortDirection,
    toggleSort,
    page,
    limit,
    total,
    totalPages,
    setPage,
    setLimit,
  } = useClientTable<MonthlyAuditHistoryRecord, AuditHistorySortKey>({
    data: historyRecords,
    initialLimit: 10,
    searchFields: (rec) => [
      rec.periodLabel,
      rec.unitCode,
      rec.plateNumber,
      rec.surveyorName,
    ],
    sortComparators: AUDIT_HISTORY_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        title={
          <span className="inline-flex items-center gap-2">
            <History size={18} className="text-slate-700" />
            <span>
              Historical Pelaksanaan Audit Bulanan (Ban &amp; Form Surveyor)
            </span>
          </span>
        }
        description={`Menampilkan ${historyRecords.length} catatan audit bulanan gabungan`}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari periode, unit, surveyor..."
        filters={
          <div className="w-56">
            <Select
              icon={Filter}
              value={historyTruckFilter}
              onChange={(e) => onChangeHistoryTruckFilter(e.target.value)}
              options={[
                { value: "ALL", label: "Semua Unit Truk" },
                ...truckList.map((t) => ({
                  value: t.id,
                  label: `${t.unitCode} (${t.plateNumber})`,
                })),
              ]}
            />
          </div>
        }
      />

      <Table>
        <TableHeader>
          <tr>
            {AUDIT_HISTORY_TABLE_COLUMNS.map((col) => {
              if (
                !col.sortable ||
                col.key === "tireStatus" ||
                col.key === "bapStatus"
              ) {
                return (
                  <TableHead key={col.key} className={col.className}>
                    {col.label}
                  </TableHead>
                );
              }

              const sortKey: AuditHistorySortKey = col.key;
              return (
                <TableHead
                  key={col.key}
                  sortable
                  sortDirection={getSortDirection(sortKey)}
                  onSort={() => toggleSort(sortKey)}
                  className={col.className}>
                  {col.label}
                </TableHead>
              );
            })}
          </tr>
        </TableHeader>
        <TableBody>
          {paginatedData.map((rec) => (
            <TableRow
              key={rec.id}
              onClick={
                onNavigateTireInspection
                  ? () => onNavigateTireInspection(rec.truckId)
                  : undefined
              }
              title={
                onNavigateTireInspection
                  ? `Klik baris untuk membuka Digital Twin ${rec.unitCode}`
                  : undefined
              }>
              <TableCell className="font-bold text-slate-800">
                {rec.periodLabel}
              </TableCell>
              <TableCell>
                <strong className="text-slate-900 block">{rec.unitCode}</strong>
                <span className="text-[11px] text-slate-500">
                  {rec.plateNumber}
                </span>
              </TableCell>
              <TableCell>
                {rec.tireInspectionCompletedAt ? (
                  <Badge variant="success" className="text-[10px]">
                    ✔ {rec.tireInspectionCompletedAt}
                  </Badge>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    Belum selesai
                  </span>
                )}
              </TableCell>
              <TableCell>
                {rec.vehicleInspectionCompletedAt ? (
                  <Badge variant="success" className="text-[10px]">
                    ✔ {rec.vehicleInspectionCompletedAt}
                  </Badge>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    Belum selesai
                  </span>
                )}
              </TableCell>
              <TableCell className="text-slate-600 font-medium">
                {rec.dueDate}
              </TableCell>
              <TableCell>
                {rec.completedAt ? (
                  rec.isOnTime ? (
                    <Badge variant="success">Tepat Waktu</Badge>
                  ) : (
                    <Badge variant="warning">
                      Selesai (+{rec.daysDelay} hr / {rec.rescheduleCount}x
                      disp.)
                    </Badge>
                  )
                ) : rec.daysDelay > 0 ? (
                  <Badge variant="danger">Lewat {rec.daysDelay} hari</Badge>
                ) : (
                  <Badge variant="neutral">Dalam Proses</Badge>
                )}
              </TableCell>
              <TableCell className="text-slate-600">
                {rec.surveyorName}
              </TableCell>
            </TableRow>
          ))}

          {paginatedData.length === 0 && (
            <TableEmptyRow
              colSpan={7}
              message="Tidak ada riwayat audit yang cocok dengan pencarian Anda."
            />
          )}
        </TableBody>
      </Table>

      <TablePagination
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={setLimit}
        itemLabel="riwayat"
      />
    </Card>
  );
}
