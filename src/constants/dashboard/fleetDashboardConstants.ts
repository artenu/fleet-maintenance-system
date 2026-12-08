// src/constants/dashboard/fleetDashboardConstants.ts
import type {
  DashboardActionTone,
  DashboardActionUrgency,
  TireIssueLevel,
  TruckReadiness,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

/** Urutan tampil: paling berbahaya dulu */
export const READINESS_ORDER: TruckReadiness[] = [
  "READY",
  "CHECK",
  "UNFIT",
  "WORKSHOP",
];

export const READINESS_SORT_RANK: Record<TruckReadiness, number> = {
  UNFIT: 0,
  CHECK: 1,
  WORKSHOP: 2,
  READY: 3,
};

export const READINESS_STYLES: Record<
  TruckReadiness,
  {
    label: string;
    dotClassName: string;
    barClassName: string;
    badgeClassName: string;
  }
> = {
  READY: {
    label: "Siap jalan",
    dotClassName: "bg-emerald-600",
    barClassName: "bg-emerald-600",
    badgeClassName: "bg-emerald-50 text-emerald-700",
  },
  CHECK: {
    label: "Perlu dicek",
    dotClassName: "bg-amber-600",
    barClassName: "bg-amber-600",
    badgeClassName: "bg-amber-50 text-amber-800",
  },
  UNFIT: {
    label: "Tidak layak jalan",
    dotClassName: "bg-red-600",
    barClassName: "bg-red-600",
    badgeClassName: "bg-red-50 text-red-700",
  },
  WORKSHOP: {
    label: "Di bengkel",
    dotClassName: "bg-slate-500",
    barClassName: "bg-slate-500",
    badgeClassName: "bg-slate-100 text-slate-700",
  },
};

export const ACTION_GROUPS: {
  urgency: DashboardActionUrgency;
  label: string;
  className: string;
}[] = [
  {
    urgency: "URGENT",
    label: "Mendesak · hari ini",
    className: "bg-red-50 text-red-700",
  },
  {
    urgency: "WEEK",
    label: "Minggu ini",
    className: "bg-amber-50 text-amber-800",
  },
];

export const ACTION_TONE_DOT: Record<DashboardActionTone, string> = {
  danger: "bg-red-600",
  warning: "bg-amber-600",
  neutral: "bg-slate-500",
};

export const TIRE_LEVEL_WHEEL_CLASSES: Record<TireIssueLevel | "OK", string> = {
  OK: "bg-emerald-600 text-white",
  WARNING: "bg-amber-500 text-white",
  DANGER: "bg-red-600 text-white",
};

/** Tabel "Semua truk": jumlah baris sebelum "Tampilkan n truk lainnya" */
export const TRUCK_TABLE_INITIAL_COUNT = 6;

/** Audit "mendekati batas" jika sisa ≤ N hari */
export const AUDIT_DUE_SOON_DAYS = 7;

/** Jumlah kejadian di timeline modal truk */
export const TRUCK_TIMELINE_LIMIT = 10;
