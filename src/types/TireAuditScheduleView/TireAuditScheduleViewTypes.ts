// src/types/TireAuditScheduleView/TireAuditScheduleViewTypes.ts
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";

/**
 * Prop interface untuk komponen TireAuditScheduleView
 */
export interface TireAuditScheduleViewProps {
  truckList: TruckFleetTireItem[];
  onPlanAudit: (row: MonthlyAuditRow, plannedDate: string | null) => void;
  onRescheduleTruck: (
    row: MonthlyAuditRow,
    input: AuditDispensationInput,
  ) => void;
  onNavigateTireInspection?: (unitCode: string) => void;
  onNavigateSurveyorInspection?: (unitCode: string) => void;
}

export type AuditComplianceTier =
  "TERKONTROL_BAIK" | "CUKUP_TERKONTROL" | "KURANG_TERKONTROL";

/**
 * Riwayat audit bulanan gabungan (Ban + Form Surveyor BAP) per unit per bulan (`monthly_audits`)
 */
export interface MonthlyAuditHistoryRecord {
  id: string;
  truckId: string;
  unitCode: string;
  plateNumber: string;
  periodMonth: string; // "YYYY-MM", misal "2026-11"
  periodLabel: string; // misal "November 2026"
  dueDate: string;
  tireInspectionCompletedAt: string | null;
  vehicleInspectionCompletedAt: string | null;
  completedAt: string | null;
  rescheduleCount: number;
  daysDelay: number; // 0 jika tepat waktu atau lebih awal; >0 jika lewat jatuh tempo
  isOnTime: boolean;
  surveyorName: string;
}

/**
 * Prop interface untuk komponen RescheduleAuditModal di components/auditSchedule
 */
export interface RescheduleAuditModalProps {
  targetTruck: TruckFleetTireItem | null;
  currentDueDate: string | null;
  newDueDate: string | null;
  rescheduleReason?: string;
  onRescheduleReasonChange: (reason: string) => void;
  onClose: () => void;
  onConfirm: (e: React.SubmitEvent<HTMLFormElement>) => void;
  extendDays: number;
  onExtendDaysChange: (days: number) => void;
}

/**
 * Status kepatuhan audit — TIDAK disimpan di data,
 * selalu dihitung dari tanggal via getAuditStatus()
 */
export type AuditStatus =
  "PENDING" | "COMPLETED" | "DUE_SOON" | "RESCHEDULED" | "OVERDUE";

export interface AuditSchedule {
  period: string;
  lastAuditDate: string | null; // null jika belum pernah diaudit
  nextAuditSchedule: string | null; // null jika belum pernah diaudit
  surveyorName: string;
  rescheduledTo?: string | null; // Jatuh tempo baru (jika ada dispensasi)
  rescheduleReason?: string | null;
  rescheduleCount?: number;
  // Status penyelesaian audit gabungan bulanan (MOM 21 #4):
  tireInspectionCompletedAt?: string | null;
  vehicleInspectionCompletedAt?: string | null;
  vehicleInspectionId?: string | null;
  plannedDate?: string | null; // Rencana hari audit (diatur Kepala Mekanik / Admin)
  // Tidak ada field auditStatus (selalu dihitung dari tanggal)
}

/**
 * Model audit per bulan kalender (sama dengan BE `monthly_audits`):
 * satu audit per truk per bulan, batas = akhir bulan (atau tanggal dispensasi).
 */
export type AuditStepState = "DONE" | "PARTIAL" | "TODO";

export interface AuditStepProgress {
  state: AuditStepState;
  doneCount: number | null;
  totalCount: number | null;
}

export type MonthlyAuditNextAction =
  "DISPENSE" | "PLAN" | "INSPECT_TIRES" | "FILL_BAP" | "NONE";

export interface MonthlyAuditRow {
  truck: TruckFleetTireItem;
  monthKey: string; // "YYYY-MM"
  tireStep: AuditStepProgress;
  bapStep: AuditStepProgress;
  isDone: boolean;
  completedAt: string | null;
  dueDate: string;
  isDispensed: boolean;
  dispensationReason: string | null;
  plannedDate: string | null;
  rescheduleCount: number;
  daysDelay: number; // Hari terlambat (selesai setelah batas / lewat batas belum selesai)
  isOnTime: boolean;
  surveyorName: string;
  vehicleInspectionId: string | null;
  auditId?: string; // id `monthly_audits` (hanya data API)
}

/** Dispensasi: batas baru (mock) atau jumlah hari perpanjangan (API) */
export interface AuditDispensationInput {
  reason: string;
  newDueDate: string;
  extendDays: number;
}

export interface MonthlyAuditPermissions {
  canRescheduleAudit: boolean;
  canInspectTires: boolean;
  canSubmitBap: boolean;
}

/**
 * Historical Unit: status audit per bulan untuk strip 6 bulan
 * ON_TIME ✓ · DISPENSED D · LATE ! · MISSED ✕ · CURRENT (bulan berjalan) · NO_DATA (belum terdaftar)
 */
export type AuditMonthStatus =
  "ON_TIME" | "DISPENSED" | "LATE" | "MISSED" | "CURRENT" | "NO_DATA";

export interface AuditMonthEntry {
  monthKey: string;
  status: AuditMonthStatus;
  row: MonthlyAuditRow | null;
}

export type CurrentAuditState =
  "DONE" | "IN_PROGRESS" | "DISPENSED" | "NOT_STARTED" | "OVERDUE";

export interface UnitAuditCompliance {
  truck: TruckFleetTireItem;
  months: AuditMonthEntry[]; // urut lama ➔ baru
  closedMonthCount: number;
  onTimeCount: number;
  onTimeRatePercent: number | null;
  tier: AuditComplianceTier | null;
  dispensationCount: number;
  avgDelayDays: number;
  missedCount: number;
  current: MonthlyAuditRow;
  currentState: CurrentAuditState;
}

export type ComplianceTierFilter = "ALL" | AuditComplianceTier;
