// src/components/auditSchedule/AuditComplianceRankingTable.tsx
import { ShieldCheck } from "lucide-react";
import {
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
import {
  COMPLIANCE_RANKING_COLUMNS,
  COMPLIANCE_RANKING_SORT_COMPARATORS,
  getComplianceTierBadge,
} from "@/constants/auditSchedule";
import { useClientTable } from "@/hooks/common";
import type {
  AuditComplianceRankingTableProps,
  ComplianceRankingSortKey,
  TruckAuditComplianceSummary,
} from "@/types/TireAuditScheduleView";

export default function AuditComplianceRankingTable({
  complianceSummaries,
  onNavigateTireInspection,
}: AuditComplianceRankingTableProps) {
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
  } = useClientTable<TruckAuditComplianceSummary, ComplianceRankingSortKey>({
    data: complianceSummaries,
    initialLimit: 10,
    searchFields: (item) => [
      item.truck.unitCode,
      item.truck.plateNumber,
      item.truck.driver,
    ],
    sortComparators: COMPLIANCE_RANKING_SORT_COMPARATORS,
  });

  return (
    <Card className="space-y-4">
      <TableToolbar
        title={
          <span className="inline-flex items-center gap-2">
            <ShieldCheck size={18} className="text-blue-600" />
            <span>Peringkat Unit Truk Terkontrol Jadwal Audit Bulanan</span>
          </span>
        }
        description="Evaluasi ketepatan waktu inspeksi ban & form surveyor lintas bulan serta frekuensi dispensasi"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari unit, plat, supir..."
      />

      <Table>
        <TableHeader>
          <tr>
            {COMPLIANCE_RANKING_COLUMNS.map((col) => {
              if (!col.sortable || col.key === "monthlyProgress") {
                return (
                  <TableHead key={col.key} className={col.className}>
                    {col.label}
                  </TableHead>
                );
              }

              const sortKey: ComplianceRankingSortKey = col.key;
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
          {paginatedData.map((item) => {
            const barColor =
              item.onTimeRatePercent >= 80
                ? "bg-emerald-500"
                : item.onTimeRatePercent >= 50
                  ? "bg-blue-500"
                  : "bg-rose-500";

            return (
              <TableRow
                key={item.truck.id}
                onClick={
                  onNavigateTireInspection
                    ? () => onNavigateTireInspection(item.truck.id)
                    : undefined
                }
                title={
                  onNavigateTireInspection
                    ? `Klik baris untuk membuka Digital Twin ${item.truck.unitCode}`
                    : undefined
                }>
                <TableCell>
                  <strong className="text-slate-900 font-black block">
                    {item.truck.unitCode}
                  </strong>
                  <span className="text-[11px] text-slate-500">
                    {item.truck.plateNumber} • {item.truck.driver}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span
                      className={
                        item.tireDoneThisMonth
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }>
                      Ban {item.tireDoneThisMonth ? "✔" : "⏳"}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span
                      className={
                        item.surveyorDoneThisMonth
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }>
                      BAP {item.surveyorDoneThisMonth ? "✔" : "⏳"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="w-40 space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{item.onTimeRatePercent}%</span>
                      <span className="text-slate-400 font-normal">
                        ({item.onTimeCount}/{item.totalCycles} bln)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${item.onTimeRatePercent}%` }}
                      />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center font-bold text-slate-700">
                  {item.totalReschedules}x
                </TableCell>
                <TableCell className="text-center font-bold text-slate-700">
                  {item.avgDelayDays} hari
                </TableCell>
                <TableCell>{getComplianceTierBadge(item.tier)}</TableCell>
              </TableRow>
            );
          })}

          {paginatedData.length === 0 && (
            <TableEmptyRow
              colSpan={6}
              message="Tidak ada unit truk yang cocok dengan pencarian Anda."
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
        itemLabel="unit"
      />
    </Card>
  );
}
