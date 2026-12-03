// src/components/auditSchedule/TireAuditScheduleTable.tsx
import type {
  TireAuditScheduleTableProps,
  AuditStatusFilter,
} from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";

// 🧱 Komponen Reusable Design System
import {
  Card,
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/common";
import { SearchInput, Select } from "@/components/forms";
import { usePermissions } from "@/hooks/auth";
import {
  AUDIT_STATUS_FILTER_OPTIONS,
  getAuditStatusBadge,
} from "@/constants/auditSchedule";
import {
  getAuditStatus,
  getDaysUntilDue,
  getDueCountdownLabel,
  isCombinedAuditComplete,
} from "@/utils/auditSchedule";

import {
  Filter,
  User,
  Clock,
  CheckCircle2,
  Disc,
  ClipboardCheck,
} from "lucide-react";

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
  return (
    <Card className="space-y-4">
      {/* Toolbar Header & Pencarian */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900">
            Daftar Jadwal Audit Fisik Unit Truk
          </h3>
          <p className="text-xs text-slate-500">
            Siklus Audit Berjalan: <strong>Oktober / November 2026</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="w-56">
            <SearchInput
              placeholder="Cari plat, supir, PIC..."
              value={searchTerm}
              onChange={onSearchTermChange}
            />
          </div>

          {/* Filter Status */}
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
        </div>
      </div>

      {/* Tabel Data Jadwal */}
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Kode & Plat</TableHead>
            <TableHead>Driver</TableHead>
            <TableHead>Audit Bulan Ini (Ban + BAP)</TableHead>
            <TableHead>Audit Terakhir</TableHead>
            <TableHead>Jatuh Tempo</TableHead>
            <TableHead>Status Kepatuhan</TableHead>
            <TableHead>Surveyor</TableHead>
            <TableHead className="text-right">Aksi Kepala Mekanik</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {filteredTrucks.length > 0 ? (
            filteredTrucks.map((truck) => {
              const { auditSchedule } = truck;
              const status = getAuditStatus(auditSchedule);
              const daysLeft = getDaysUntilDue(auditSchedule);
              const tireDone = Boolean(auditSchedule.tireInspectionCompletedAt);
              const surveyorDone = Boolean(
                auditSchedule.vehicleInspectionCompletedAt,
              );
              const combinedDone = isCombinedAuditComplete(auditSchedule);
              const canReschedule =
                status === "OVERDUE" ||
                status === "DUE_SOON" ||
                status === "RESCHEDULED";

              return (
                <TableRow key={truck.id}>
                  <TableCell>
                    <strong className="text-slate-900 font-black block">
                      {truck.unitCode}
                    </strong>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {truck.plateNumber}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-700 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <User size={12} className="text-slate-400" />
                      <span>{truck.driver}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tireDone ? (
                          <Badge variant="success" className="text-[10px]">
                            ✔ Ban ({auditSchedule.tireInspectionCompletedAt})
                          </Badge>
                        ) : canInspectTires ? (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={Disc}
                            onClick={() => onNavigateTireInspection?.(truck.id)}
                            className="py-0.5 px-2 text-[10px] border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100">
                            Cek Ban
                          </Button>
                        ) : (
                          <Badge variant="warning" className="text-[10px]">
                            Ban ⏳
                          </Badge>
                        )}

                        {surveyorDone ? (
                          <Badge variant="success" className="text-[10px]">
                            ✔ Form BAP (
                            {auditSchedule.vehicleInspectionCompletedAt})
                          </Badge>
                        ) : canSubmitBap ? (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={ClipboardCheck}
                            onClick={() =>
                              onNavigateSurveyorInspection?.(truck.unitCode)
                            }
                            className="py-0.5 px-2 text-[10px] border-blue-300 text-blue-800 bg-blue-50 hover:bg-blue-100">
                            Isi Form BAP
                          </Button>
                        ) : (
                          <Badge variant="info" className="text-[10px]">
                            BAP ⏳
                          </Badge>
                        )}
                      </div>
                      <span
                        className={`block text-[10px] font-bold ${
                          combinedDone
                            ? "text-emerald-700"
                            : tireDone || surveyorDone
                              ? "text-amber-700"
                              : "text-slate-400"
                        }`}>
                        {combinedDone
                          ? "2/2 Audit Gabungan Lengkap"
                          : tireDone || surveyorDone
                            ? "1/2 Parsial — Lengkapi sisa pemeriksaan"
                            : "0/2 Belum diinspeksi bulan ini"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-500 font-medium">
                    {auditSchedule.lastAuditDate ?? "-"}
                  </TableCell>
                  <TableCell>
                    <span className="font-black text-slate-900 block">
                      {auditSchedule.nextAuditSchedule ?? "-"}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        status === "OVERDUE"
                          ? "text-rose-600"
                          : status === "DUE_SOON"
                            ? "text-amber-600"
                            : "text-slate-400"
                      }`}>
                      {getDueCountdownLabel(daysLeft)}
                    </span>
                  </TableCell>
                  <TableCell>{getAuditStatusBadge(status)}</TableCell>
                  <TableCell className="text-slate-600 font-medium">
                    {auditSchedule.surveyorName}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      {auditSchedule.rescheduledTo && (
                        <span
                          className="inline-flex items-center gap-1 font-bold text-blue-700 text-[11px]"
                          title={auditSchedule.rescheduleReason || undefined}>
                          <Clock size={12} /> Diundur s/d{" "}
                          {auditSchedule.rescheduledTo}
                        </span>
                      )}
                      {canReschedule ? (
                        canRescheduleAudit ? (
                          <Button
                            size="sm"
                            onClick={() => onOpenReschedule(truck)}>
                            {status === "RESCHEDULED"
                              ? "Perpanjang Lagi"
                              : "Izin Reschedule"}
                          </Button>
                        ) : (
                          <span className="text-[11px] font-semibold text-amber-700">
                            Menunggu Kepala Mekanik
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 text-[11px]">
                          <CheckCircle2 size={12} /> Terjadwal Aman
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                colSpan={8}
                className="py-10 text-center text-slate-400 italic">
                Tidak ada unit yang cocok dengan kriteria filter audit.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
