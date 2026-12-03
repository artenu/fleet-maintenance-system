// src/components/digitalTwin/install/CandidateTirePreviewCard.tsx
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/common";
import type { CandidateTirePreviewCardProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { RetreadStatus } from "@/types/TireManagement/tires";

const RETREAD_BADGE_LABELS: Record<RetreadStatus, string> = {
  R0: "R0 (Baru Asli)",
  R1: "R1 (Vulkanisir 1)",
  R2: "R2",
  R3: "R3",
  AFKIR: "AFKIR",
};

interface ValidationBannerItem {
  key: string;
  severity: "danger" | "warning";
  message: string;
}

/**
 * Kartu ringkasan spesifikasi kandidat ban & peringatan validasi Golden Rule
 */
export default function CandidateTirePreviewCard({
  candidateTire,
  targetPosition,
  currentOdometer,
  isSteerViolation,
  isSteerR1Warning,
  isCandidateAfkirOrOverPunctured,
}: CandidateTirePreviewCardProps) {
  const specs = [
    {
      label: "Tekanan Angin",
      value: `${candidateTire.pressurePsi || 120} PSI`,
      mono: false,
    },
    {
      label: "Tebal Tapak",
      value: `${candidateTire.treadDepthMm || 14} mm`,
      mono: false,
    },
    {
      label: "Odo Pasang",
      value: `${currentOdometer.toLocaleString("id-ID")} KM`,
      mono: true,
    },
  ];

  const validationBanners: ValidationBannerItem[] = [];
  if (isSteerViolation) {
    validationBanners.push({
      key: "steer-violation",
      severity: "danger",
      message: `Pelanggaran Golden Rule: Gandar Kemudi (Steer ${targetPosition}) hanya boleh ban Baru (R0) atau 1x Vulkanisir (R1)!`,
    });
  }
  if (isSteerR1Warning && !isSteerViolation) {
    validationBanners.push({
      key: "steer-r1-warning",
      severity: "warning",
      message: `Peringatan Validasi Steer (${targetPosition}): Ban ini sudah 1x vulkanisir (R1). Memasang ban vulkanisir di kemudi depan head truck berisiko lebih tinggi — pastikan kondisi karkas prima atau utamakan Ban Baru (R0).`,
    });
  }
  if (isCandidateAfkirOrOverPunctured) {
    validationBanners.push({
      key: "afkir-blocked",
      severity: "danger",
      message:
        "DILARANG PASANG: Ban ini berstatus AFKIR atau sudah bocor/tambal ≥ 3x dan tidak layak beroperasi di armada!",
    });
  }

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between border-b border-blue-200/60 pb-2">
        <div>
          <span className="font-extrabold text-xs text-blue-950 block">
            No. Seri: {candidateTire.serialNumber}
          </span>
          <span className="text-[11px] text-blue-800 font-medium">
            {candidateTire.brand} • {candidateTire.size}
          </span>
        </div>
        <Badge variant="info" className="font-black">
          {RETREAD_BADGE_LABELS[candidateTire.retreadStatus] ??
            candidateTire.retreadStatus}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 text-[11px] text-blue-900">
        {specs.map((item) => (
          <div
            key={item.label}
            className="bg-white/80 p-2 rounded-lg border border-blue-100">
            <span className="text-[9px] text-slate-500 block uppercase font-bold">
              {item.label}
            </span>
            <strong
              className={`text-slate-900 ${item.mono ? "font-mono" : ""}`}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {validationBanners.map((banner) => {
        const isDanger = banner.severity === "danger";
        const Icon = isDanger ? ShieldAlert : AlertTriangle;

        return (
          <div
            key={banner.key}
            className={`flex items-start gap-2 p-2.5 rounded-lg border text-[11px] font-bold ${
              isDanger
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : "bg-amber-50 border-amber-300 text-amber-900"
            }`}>
            <Icon
              size={16}
              className={`${
                isDanger ? "text-rose-600" : "text-amber-600"
              } shrink-0 mt-0.5`}
            />
            <span>{banner.message}</span>
          </div>
        );
      })}
    </div>
  );
}
