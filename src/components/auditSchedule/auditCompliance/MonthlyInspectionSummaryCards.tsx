// src/components/auditSchedule/MonthlyInspectionSummaryCards.tsx
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Disc,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/common";
import type { MonthlyInspectionSummaryCardsProps } from "@/types/TireAuditScheduleView";

export default function MonthlyInspectionSummaryCards({
  complianceSummaries,
  canInspectTires,
  canSubmitBap,
  onNavigateTireInspection,
  onNavigateSurveyorInspection,
}: MonthlyInspectionSummaryCardsProps) {
  const completedUnits = complianceSummaries.filter(
    (c) => c.completedThisMonth,
  );
  const pendingUnits = complianceSummaries.filter((c) => !c.completedThisMonth);

  return (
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
                    Ban ✔ ({item.truck.auditSchedule.tireInspectionCompletedAt})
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
                      onClick={() => onNavigateTireInspection?.(item.truck.id)}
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
  );
}
