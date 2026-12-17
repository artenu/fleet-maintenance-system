// src/components/vehicleInspection/confirmation/FitForDispatchCard.tsx
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Card, Badge, TextArea } from "@/components/common";
import type { BapMetrics } from "@/types/VehicleInspection";

export interface FitForDispatchCardProps {
  metrics: BapMetrics;
  overallNotes: string;
  onChangeOverallNotes: (notes: string) => void;
}

const BATTERY_STATE = {
  empty: { label: "Belum diisi", className: "text-slate-600" },
  bad: { label: "Ada kendala", className: "text-rose-700" },
  good: { label: "Aman", className: "text-emerald-700" },
};

function getBatteryState(metrics: BapMetrics): keyof typeof BATTERY_STATE {
  if (metrics.hasBatteryIssues) {
    return "bad";
  }
  return metrics.gaps.some((gap) => gap.tab === "BATTERY") ? "empty" : "good";
}

interface Verdict {
  title: string;
  badge: string;
  text: string;
  variant: "success" | "warning" | "neutral";
  cardClass: string;
  iconClass: string;
  icon: LucideIcon;
}

function getVerdict(metrics: BapMetrics): Verdict {
  const hasFindings = metrics.totalDefectsCount > 0 || metrics.hasBatteryIssues;
  if (metrics.isFitForOperation) {
    return {
      title: "UNIT LAYAK JALAN (FIT FOR DISPATCH)",
      badge: "Siap jalan",
      text: "Seluruh perlengkapan, dokumen legalitas, 50 komponen fisik, dan aki unit dalam kondisi aman.",
      variant: "success",
      cardClass: "bg-emerald-50/60 border-emerald-200",
      iconClass: "bg-emerald-600",
      icon: CheckCircle2,
    };
  }
  if (metrics.gaps.length > 0 && !hasFindings) {
    return {
      title: "PEMERIKSAAN BELUM LENGKAP",
      badge: "Belum dinilai",
      text: "Kelayakan jalan dinilai setelah semua bagian diisi.",
      variant: "neutral",
      cardClass: "bg-slate-50 border-slate-200",
      iconClass: "bg-slate-500",
      icon: ClipboardList,
    };
  }
  return {
    title: "UNIT BERSYARAT / BUTUH TINDAKAN MEKANIK",
    badge: "Perlu tindakan mekanik",
    text:
      metrics.totalDefectsCount > 0
        ? `Ada ${metrics.totalDefectsCount} temuan yang perlu ditangani sebelum unit jalan.`
        : "Aki perlu ditangani sebelum unit jalan.",
    variant: "warning",
    cardClass: "bg-amber-50/60 border-amber-200",
    iconClass: "bg-amber-600",
    icon: AlertTriangle,
  };
}

/**
 * Sub-komponen status kelayakan armada (Fit to Dispatch), rekapitulasi temuan defect, dan catatan akhir
 */
export default function FitForDispatchCard({
  metrics,
  overallNotes,
  onChangeOverallNotes,
}: FitForDispatchCardProps) {
  const verdict = getVerdict(metrics);
  const VerdictIcon = verdict.icon;
  const batteryState = getBatteryState(metrics);
  return (
    <Card className="space-y-3.5">
      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
        <ShieldCheck size={15} className="text-blue-600" />
        Status Kelayakan Operasional (Siap Jalan)
      </h4>

      {/* Banner Status Fit / Bersyarat */}
      <div
        className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
          verdict.cardClass
        }`}>
        <div className="flex items-center gap-3">
          <div
            className={`grid h-10 w-10 place-items-center rounded-xl text-white ${
              verdict.iconClass
            }`}>
            <VerdictIcon size={22} />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900">{verdict.title}</p>
            <p className="text-xs text-slate-600">{verdict.text}</p>
          </div>
        </div>

        <Badge
          variant={verdict.variant}
          className="text-xs font-bold py-1 px-3">
          {verdict.badge}
        </Badge>
      </div>

      {/* Rincian Angka Defect 4 Kolom */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 block">
            Cacat Komponen Fisik
          </span>
          <span className="text-sm font-black text-slate-900">
            {metrics.damagedComponentsCount} Item
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 block">
            Tools Hilang / Kosong
          </span>
          <span className="text-sm font-black text-slate-900">
            {metrics.missingToolsCount} Item
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 block">Tools Rusak</span>
          <span className="text-sm font-black text-slate-900">
            {metrics.damagedToolsCount} Item
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 block">Aki & gembok</span>
          <span
            className={`text-sm font-black ${
              BATTERY_STATE[batteryState].className
            }`}>
            {BATTERY_STATE[batteryState].label}
          </span>
        </div>
      </div>

      {/* Input Catatan Keseluruhan */}
      <TextArea
        label="Catatan Keseluruhan Hasil Pemeriksaan (Surveyor / Mekanik)"
        value={overallNotes}
        onChange={(e) => {
          onChangeOverallNotes(e.target.value);
        }}
        placeholder="Tuliskan catatan khusus kondisi sasis, keluhan supir, jadwal servis berkala berikutnya, atau instruksi perbaikan..."
        rows={3}
      />
    </Card>
  );
}
