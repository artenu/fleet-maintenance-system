// src/types/TireAuditScheduleView/TireAuditScheduleViewTypes.ts
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";

/**
 * Prop interface untuk komponen TireAuditScheduleView
 */
export interface TireAuditScheduleViewProps {
  truckList: TruckFleetTireItem[];
  onRescheduleTruck: (truckId: string, reason: string, newDate: string) => void;
  onNavigateTireInspection?: (truckId: string) => void;
  onNavigateSurveyorInspection?: (unitCode: string) => void;
  initialTab?: "SCHEDULE" | "COMPLIANCE_HISTORY";
}

/**
 * Filter opsi status jadwal audit
 */
export type AuditStatusFilter =
  | "ALL"
  | "OVERDUE"
  | "RESCHEDULED"
  | "PENDING"
  | "DUE_SOON"
  | "COMPLETED";

/**
 * Props untuk hook useAuditSchedule
 */
export interface UseAuditScheduleProps {
  truckList: TruckFleetTireItem[];
  onRescheduleTruck: (truckId: string, reason: string, newDate: string) => void;
}

/**
 * Metrik agregat status jadwal audit
 */
export interface AuditScheduleMetrics {
  totalTrucks: number;
  overdueCount: number;
  dueSoonCount: number;
  rescheduledCount: number;
  completedCount: number;
  completedThisMonthCount: number;
  wellControlledCount: number;
}

export type AuditComplianceTier =
  | "TERKONTROL_BAIK"
  | "CUKUP_TERKONTROL"
  | "KURANG_TERKONTROL";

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
 * Ringkasan skor kepatuhan jadwal audit bulanan per unit truk
 */
export interface TruckAuditComplianceSummary {
  truck: TruckFleetTireItem;
  totalCycles: number;
  onTimeCount: number;
  completedThisMonth: boolean;
  tireDoneThisMonth: boolean;
  surveyorDoneThisMonth: boolean;
  onTimeRatePercent: number;
  totalReschedules: number;
  avgDelayDays: number;
  tier: AuditComplianceTier;
}

/**
 * Prop interface untuk komponen TireAuditScheduleTable di components/auditSchedule
 */
export interface TireAuditScheduleTableProps {
  filteredTrucks: TruckFleetTireItem[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  statusFilter: AuditStatusFilter;
  onStatusFilterChange: (filter: AuditStatusFilter) => void;
  onOpenReschedule: (truck: TruckFleetTireItem) => void;
  onNavigateTireInspection?: (truckId: string) => void;
  onNavigateSurveyorInspection?: (unitCode: string) => void;
}

/**
 * Prop interface untuk komponen RescheduleAuditModal di components/auditSchedule
 */
export interface RescheduleAuditModalProps {
  targetTruck: TruckFleetTireItem | null;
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
  | "PENDING"
  | "COMPLETED"
  | "DUE_SOON"
  | "RESCHEDULED"
  | "OVERDUE";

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
  // Tidak ada field auditStatus (selalu dihitung dari tanggal)
}
