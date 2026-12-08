// src/constants/auditSchedule/unitHistoryConstants.ts
import type {
  AuditComplianceTier,
  AuditMonthStatus,
  CurrentAuditState,
} from "@/types/TireAuditScheduleView";

export const UNIT_HISTORY_MONTH_COUNT = 6;

export const UNIT_HISTORY_RANGE_OPTIONS = [
  { value: "3", label: "3 bulan terakhir" },
  { value: "6", label: "6 bulan terakhir" },
  { value: "12", label: "12 bulan terakhir" },
];

export const MONTH_STATUS_STYLES: Record<
  AuditMonthStatus,
  { symbol: string; className: string; label: string }
> = {
  ON_TIME: {
    symbol: "✓",
    className: "bg-emerald-600 border-emerald-600 text-white",
    label: "Selesai tepat waktu",
  },
  DISPENSED: {
    symbol: "D",
    className: "bg-blue-500 border-blue-500 text-white",
    label: "Selesai dengan dispensasi",
  },
  LATE: {
    symbol: "!",
    className: "bg-amber-500 border-amber-500 text-white",
    label: "Selesai terlambat",
  },
  MISSED: {
    symbol: "✕",
    className: "bg-red-600 border-red-600 text-white",
    label: "Tidak diaudit",
  },
  CURRENT: {
    symbol: "",
    className: "bg-white border-slate-300 text-slate-400",
    label: "Bulan berjalan",
  },
  NO_DATA: {
    symbol: "–",
    className: "bg-slate-50 border-slate-200 text-slate-300",
    label: "Belum terdaftar",
  },
};

export const LEGEND_MONTH_STATUSES: AuditMonthStatus[] = [
  "ON_TIME",
  "DISPENSED",
  "LATE",
  "MISSED",
  "CURRENT",
];

export const COMPLIANCE_TIER_STYLES: Record<
  AuditComplianceTier,
  { label: string; badgeClassName: string; dotClassName: string; barClassName: string }
> = {
  KURANG_TERKONTROL: {
    label: "Kurang terkontrol",
    badgeClassName: "bg-red-100 text-red-800",
    dotClassName: "bg-red-600",
    barClassName: "bg-red-600",
  },
  CUKUP_TERKONTROL: {
    label: "Cukup terkontrol",
    badgeClassName: "bg-amber-100 text-amber-800",
    dotClassName: "bg-amber-600",
    barClassName: "bg-amber-600",
  },
  TERKONTROL_BAIK: {
    label: "Terkontrol baik",
    badgeClassName: "bg-emerald-100 text-emerald-800",
    dotClassName: "bg-emerald-600",
    barClassName: "bg-emerald-600",
  },
};

export const TIER_FILTER_ORDER: AuditComplianceTier[] = [
  "KURANG_TERKONTROL",
  "CUKUP_TERKONTROL",
  "TERKONTROL_BAIK",
];

export const CURRENT_AUDIT_STYLES: Record<
  CurrentAuditState,
  { label: string; className: string }
> = {
  DONE: { label: "Selesai", className: "bg-emerald-100 text-emerald-800" },
  IN_PROGRESS: { label: "Berjalan", className: "bg-slate-100 text-slate-700" },
  DISPENSED: { label: "Ditunda", className: "bg-blue-100 text-blue-800" },
  NOT_STARTED: {
    label: "Belum dimulai",
    className: "bg-amber-100 text-amber-800",
  },
  OVERDUE: { label: "Lewat batas", className: "bg-red-100 text-red-800" },
};
