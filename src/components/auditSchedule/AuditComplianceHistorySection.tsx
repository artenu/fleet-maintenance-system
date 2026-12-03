// src/components/auditSchedule/AuditComplianceHistorySection.tsx
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  History,
  Disc,
  ClipboardCheck,
  Filter,
} from "lucide-react";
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
import { Select } from "@/components/forms";
import { getComplianceTierBadge } from "@/constants/auditSchedule";
import { usePermissions } from "@/hooks/auth";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import type {
  MonthlyAuditHistoryRecord,
  TruckAuditComplianceSummary,
} from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";

interface AuditComplianceHistorySectionProps {
  truckList: TruckFleetTireItem[];
  complianceSummaries: TruckAuditComplianceSummary[];
  historyRecords: MonthlyAuditHistoryRecord[];
  historyTruckFilter: string;
  onChangeHistoryTruckFilter: (truckId: string) => void;
  onNavigateTireInspection?: (truckId: string) => void;
  onNavigateSurveyorInspection?: (unitCode: string) => void;
}

/**
 * Seksi Historical & Skor Kontrol Audit Bulanan (MOM 21-11-2026 #4):
 * 1. Ringkasan Unit yang Sudah vs Belum Diinspeksi Bulan Ini (Ban + Form Surveyor)
 * 2. Skor Kontrol Jadwal Audit Bulanan per Unit Truk
 * 3. Log Histori Audit Bulanan Gabungan (6 Bulan Terakhir)
 */
export default function AuditComplianceHistorySection({
  truckList,
  complianceSummaries,
  historyRecords,
  historyTruckFilter,
  onChangeHistoryTruckFilter,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: AuditComplianceHistorySectionProps) {
  const { canInspectTires, canSubmitBap } = usePermissions();
  const completedUnits = complianceSummaries.filter(
    (c) => c.completedThisMonth,
  );
  const pendingUnits = complianceSummaries.filter((c) => !c.completedThisMonth);

  return (
    <div className="space-y-5">
      {/* 1. Ringkasan Status Inspeksi Bulan Ini (Sudah vs Belum Lengkap) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="space-y-3 border-emerald-200 bg-emerald-50/30">
          <div className="flex items-center justify-between border-b border-emerald-200/70 pb-2.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600" />
              <h3 className="text-sm font-black text-emerald-950">
                Unit Sudah Diinspeksi Bulan Ini (Lengkap 2/2)
              </h3>
            </div>
            <Badge variant="success">{completedUnits.length} Unit</Badge>
          </div>

          {completedUnits.length > 0 ? (
            <div className="space-y-2">
              {completedUnits.map((item) => (
                <div
                  key={item.truck.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white p-3 text-xs">
                  <div>
                    <strong className="text-slate-900 font-black">
                      {item.truck.unitCode} ({item.truck.plateNumber})
                    </strong>
                    <span className="block text-[11px] text-slate-500">
                      Supir: {item.truck.driver} • PIC:{" "}
                      {item.truck.auditSchedule.surveyorName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="success" className="text-[10px]">
                      Ban ✔ (
                      {item.truck.auditSchedule.tireInspectionCompletedAt})
                    </Badge>
                    <Badge variant="success" className="text-[10px]">
                      BAP ✔ (
                      {item.truck.auditSchedule.vehicleInspectionCompletedAt})
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic py-4 text-center">
              Belum ada unit truk yang menyelesaikan kedua inspeksi bulan ini.
            </p>
          )}
        </Card>

        <Card className="space-y-3 border-amber-200 bg-amber-50/30">
          <div className="flex items-center justify-between border-b border-amber-200/70 pb-2.5">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-600" />
              <h3 className="text-sm font-black text-amber-950">
                Unit Belum Lengkap Bulan Ini (Butuh Tindak Lanjut)
              </h3>
            </div>
            <Badge variant="warning">{pendingUnits.length} Unit</Badge>
          </div>

          {pendingUnits.length > 0 ? (
            <div className="space-y-2">
              {pendingUnits.map((item) => (
                <div
                  key={item.truck.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white p-3 text-xs">
                  <div>
                    <strong className="text-slate-900 font-black">
                      {item.truck.unitCode} ({item.truck.plateNumber})
                    </strong>
                    <span className="block text-[11px] text-slate-500">
                      Jatuh Tempo:{" "}
                      {item.truck.auditSchedule.rescheduledTo ||
                        item.truck.auditSchedule.nextAuditSchedule ||
                        "-"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.tireDoneThisMonth ? (
                      <Badge variant="success" className="text-[10px]">
                        Ban ✔
                      </Badge>
                    ) : canInspectTires ? (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Disc}
                        onClick={() =>
                          onNavigateTireInspection?.(item.truck.id)
                        }
                        className="py-0.5 px-2 text-[10px] border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100">
                        Cek Ban
                      </Button>
                    ) : (
                      <Badge variant="warning" className="text-[10px]">
                        Ban ⏳
                      </Badge>
                    )}

                    {item.surveyorDoneThisMonth ? (
                      <Badge variant="success" className="text-[10px]">
                        Form BAP ✔
                      </Badge>
                    ) : canSubmitBap ? (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={ClipboardCheck}
                        onClick={() =>
                          onNavigateSurveyorInspection?.(item.truck.unitCode)
                        }
                        className="py-0.5 px-2 text-[10px] border-blue-300 text-blue-800 bg-blue-50 hover:bg-blue-100">
                        Isi Form BAP
                      </Button>
                    ) : (
                      <Badge variant="info" className="text-[10px]">
                        Form BAP ⏳
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-700 font-bold py-4 text-center">
              Seluruh unit truk telah menyelesaikan audit gabungan bulan ini!
            </p>
          )}
        </Card>
      </div>

      {/* 2. Skor Kontrol & Kepatuhan Jadwal Bulanan per Unit Truk */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-blue-600" />
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Peringkat Unit Truk Terkontrol Jadwal Audit Bulanan
              </h3>
              <p className="text-xs text-slate-500">
                Evaluasi ketepatan waktu inspeksi ban &amp; form surveyor lintas
                bulan serta frekuensi dispensasi
              </p>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <tr>
              <TableHead>Unit &amp; Plat Nomor</TableHead>
              <TableHead>Bulan Ini (Ban / BAP)</TableHead>
              <TableHead>Skor Tepat Waktu</TableHead>
              <TableHead className="text-center">Dispensasi</TableHead>
              <TableHead className="text-center">Rata-rata Telat</TableHead>
              <TableHead>Tingkat Kontrol</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {complianceSummaries.map((item) => {
              const barColor =
                item.onTimeRatePercent >= 80
                  ? "bg-emerald-500"
                  : item.onTimeRatePercent >= 50
                    ? "bg-blue-500"
                    : "bg-rose-500";

              return (
                <TableRow key={item.truck.id}>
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
          </TableBody>
        </Table>
      </Card>

      {/* 3. Log Riwayat Audit Bulanan Lintas Periode */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <History size={18} className="text-slate-700" />
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Historical Pelaksanaan Audit Bulanan (Ban &amp; Form Surveyor)
              </h3>
              <p className="text-xs text-slate-500">
                Menampilkan {historyRecords.length} catatan audit bulanan
                gabungan
              </p>
            </div>
          </div>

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
        </div>

        <Table>
          <TableHeader>
            <tr>
              <TableHead>Periode</TableHead>
              <TableHead>Unit &amp; Plat</TableHead>
              <TableHead>Inspeksi Ban</TableHead>
              <TableHead>Form Surveyor (BAP)</TableHead>
              <TableHead>Jatuh Tempo</TableHead>
              <TableHead>Status Ketepatan</TableHead>
              <TableHead>Surveyor PIC</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {historyRecords.map((rec) => (
              <TableRow key={rec.id}>
                <TableCell className="font-bold text-slate-800">
                  {rec.periodLabel}
                </TableCell>
                <TableCell>
                  <strong className="text-slate-900 block">
                    {rec.unitCode}
                  </strong>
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
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
