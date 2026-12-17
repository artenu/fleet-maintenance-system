// src/components/tireInventory/TireTableCells.tsx
// Isi sel yang dipakai bersama oleh tabel Stok Ban dan Area Afkir
import type { ReactNode } from "react";
import type { TireAsset } from "@/types/TireManagement/tires";
import { getConditionText } from "@/utils/tireManagement";

interface TwoLineTextProps {
  title: ReactNode;
  detail?: ReactNode;
  detailClassName?: string;
}

export function TwoLineText({
  title,
  detail,
  detailClassName = "text-slate-500",
}: TwoLineTextProps) {
  return (
    <div className="flex flex-col gap-0.5 whitespace-nowrap">
      <span className="text-sm font-semibold text-slate-900">{title}</span>
      {detail && (
        <span className={`text-[13px] ${detailClassName}`}>{detail}</span>
      )}
    </div>
  );
}

interface TireIdentityProps {
  serialNumber: string;
  detail: string;
}

export function TireIdentity({ serialNumber, detail }: TireIdentityProps) {
  return (
    <div className="flex flex-col gap-0.5 whitespace-nowrap">
      <strong className="text-[15px] font-extrabold text-slate-900">
        {serialNumber}
      </strong>
      <span className="text-[13px] text-slate-500">{detail}</span>
    </div>
  );
}

interface StatusDotTextProps {
  label: string;
  detail?: string;
  dotClassName: string;
  isOverdue?: boolean;
}

/** Titik warna + nama status, keterangan di baris kedua */
export function StatusDotText({
  label,
  detail,
  dotClassName,
  isOverdue = false,
}: StatusDotTextProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="flex items-center gap-2 whitespace-nowrap text-sm font-bold text-slate-900">
        <span className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`} />
        {label}
      </span>
      {detail && (
        <span
          className={`pl-4 text-[13px] ${
            isOverdue ? "font-bold text-amber-700" : "text-slate-500"
          }`}>
          {detail}
        </span>
      )}
    </div>
  );
}

/** Bar kondisi netral; teks saja jika ban belum diukur / perlu inspeksi ulang */
export function TireConditionCell({ tire }: { tire: TireAsset }) {
  if (tire.conditionState) {
    return (
      <span className="text-sm font-semibold text-slate-600">
        {getConditionText(tire)}
      </span>
    );
  }
  const percent = Math.min(100, Math.max(0, tire.lastInspectionPercent));
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-[72px] overflow-hidden rounded-full bg-slate-200">
        <div className="h-1.5 bg-slate-600" style={{ width: `${percent}%` }} />
      </div>
      <span className="text-sm font-bold text-slate-900">
        {getConditionText(tire)}
      </span>
    </div>
  );
}
