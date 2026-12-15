// src/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes.ts
// Dashboard Armada (desain 4b): kesiapan hari ini, perlu tindakan, semua truk
import type {
  ChassisTrailerAsset,
  TireAsset,
  TruckFleetTireItem,
  WheelPosition,
} from "@/types/TireManagement/tires";
import type { MonthlyAuditRow } from "@/types/TireAuditScheduleView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";

export interface FleetHealthDashboardViewProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  warehouseTires: TireAsset[];
  lifecycleRecords: TireLifecycleRecord[];
  inspections?: LatestVehicleInspection[]; // data BE (default: mock BAP)
  auditRows?: Map<string, MonthlyAuditRow>; // data BE (default: hitung dari mock)
  onOpenDigitalTwin: (unitCode: string) => void;
  onOpenBap: (unitCode: string) => void;
  onNavigateScheduling: () => void;
  onNavigateTireHistory: () => void;
}

/**
 * Ringkasan BAP terakhir per truk (subset BE `VehicleInspectionResponseDto` + `FitnessDto`)
 */
export interface LatestVehicleInspection {
  id: string;
  truckId: string;
  inspectionNumber: string;
  inspectedAt: string;
  isFitForDispatch: boolean;
  totalDefects: number;
  mainDefect: string | null; // temuan utama jika tidak layak
  surveyorName: string;
}

/** Status hari ini satu truk */
export type TruckReadiness = "READY" | "CHECK" | "UNFIT" | "WORKSHOP";

export type TireIssueLevel = "DANGER" | "WARNING";

export type TireIssueKind =
  "CONDITION" | "KM" | "PUNCTURE" | "EXPIRY" | "RETREAD" | "RULE";

/** Satu masalah ban terpasang: "H2 kondisi 18%", "C7 2× tambal" */
export interface TireIssue {
  position: WheelPosition;
  tire: TireAsset;
  level: TireIssueLevel;
  kind: TireIssueKind;
  problem: string;
}

export interface TruckTireSummary {
  activeCount: number; // jumlah posisi roda aktif (tanpa serep)
  installedCount: number;
  headStatus: Partial<Record<WheelPosition, TireIssueLevel | "OK">>;
  dangerIssues: TireIssue[];
  warningIssues: TireIssue[];
}

export interface TruckReadinessResult {
  status: TruckReadiness;
  reason: string; // pendek, untuk tabel
  detail: string; // lebih lengkap, untuk kepala modal
}

/** Satu baris tabel "Semua truk" */
export interface FleetTruckRow {
  truck: TruckFleetTireItem;
  chassis: ChassisTrailerAsset | null;
  tires: TruckTireSummary;
  bap: LatestVehicleInspection | null;
  audit: MonthlyAuditRow;
  readiness: TruckReadinessResult;
}

export type DashboardActionUrgency = "URGENT" | "WEEK";

export type DashboardActionTone = "danger" | "warning" | "neutral";

export type DashboardActionTarget =
  | { kind: "TRUCK"; unitCode: string }
  | { kind: "BAP"; unitCode: string }
  | { kind: "AUDIT" }
  | { kind: "TIRES" };

/** Satu baris "Perlu tindakan" — satu tombol per baris */
export interface DashboardAction {
  id: string;
  urgency: DashboardActionUrgency;
  tone: DashboardActionTone;
  title: string;
  detail: string;
  actionLabel: string;
  target: DashboardActionTarget;
}

export interface TireStockSummary {
  readyCount: number;
  newCount: number;
  retreadCount: number;
  dangerCount: number;
  expiringCount: number;
  needCount: number;
  remaining: number; // stok - kebutuhan (negatif = kurang)
}

export interface FleetAuditSummary {
  monthKey: string;
  doneCount: number;
  totalCount: number;
  dueDate: string;
  daysLeft: number;
}

/** Item timeline di modal detail truk */
export interface TruckTimelineEntry {
  id: string;
  date: string;
  dotClassName: string;
  label: string;
  text: string;
  meta: string;
}
