// src/components/digitalTwin/FleetReadinessBanner.tsx
import { CHASSIS_TYPE_INFO } from "@/constants/truck";
import { AlertOctagon, CheckCircle2, Link2 } from "lucide-react";
import { Badge } from "@/components/common";
import type { FleetReadinessBannerProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

export default function FleetReadinessBanner({
  unitCode,
  plateNumber,
  isGrounded,
  criticalTiresCount,
  missingTiresCount = 0,
  readinessPercent,
  hasNoTires = false,
  attachedChassisCode,
  chassisType = "2_AXLE",
  chassisLengthCategory,
}: FleetReadinessBannerProps) {
  return (
    <div
      className={`rounded-xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-3 transition-all shadow-2xs ${
        isGrounded
          ? "border-rose-300 bg-rose-50/80 text-rose-950"
          : "border-emerald-300 bg-emerald-50/80 text-emerald-950"
      }`}>
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow-xs ${
            isGrounded ? "bg-rose-600" : "bg-emerald-600"
          }`}>
          {isGrounded ? <AlertOctagon size={17} /> : <CheckCircle2 size={17} />}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={isGrounded ? "danger" : "success"}
              className="text-[10px]">
              {isGrounded ? "GROUNDED" : "SIAP JALAN"}
            </Badge>
            <strong className="text-xs font-black tracking-tight text-slate-900">
              {unitCode} ({plateNumber})
            </strong>

            {attachedChassisCode ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white/80 border border-slate-200 rounded-md px-2 py-0.5">
                <Link2 size={11} className="text-blue-600" />
                {attachedChassisCode} • {chassisLengthCategory} (
                {CHASSIS_TYPE_INFO[chassisType].totalTires} Ban)
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-slate-500 bg-white/80 border border-slate-200 rounded-md px-2 py-0.5">
                Bobtail (6 Ban)
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-600 mt-0.5 truncate">
            {isGrounded ? (
              hasNoTires ? (
                "Belum ada ban terpasang (0%) — lengkapi ban sebelum terbit Surat Jalan."
              ) : (
                <>
                  {criticalTiresCount > 0 && (
                    <strong className="text-rose-700">
                      {criticalTiresCount} ban kritis
                    </strong>
                  )}
                  {criticalTiresCount > 0 && missingTiresCount > 0 && " • "}
                  {missingTiresCount > 0 && (
                    <strong className="text-rose-700">
                      {missingTiresCount} slot kosong
                    </strong>
                  )}
                  {" — tahan di pool hingga seluruh roda layak."}
                </>
              )
            ) : (
              "Semua ban dalam batas aman — siap diterbitkan Surat Jalan."
            )}
          </p>
        </div>
      </div>

      <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 border border-slate-200 shadow-2xs shrink-0">
        <span className="text-[10px] text-slate-500 font-bold uppercase">
          Kesiapan
        </span>
        <strong
          className={`text-sm font-black ${
            isGrounded ? "text-rose-600" : "text-emerald-600"
          }`}>
          {readinessPercent}%
        </strong>
      </div>
    </div>
  );
}
