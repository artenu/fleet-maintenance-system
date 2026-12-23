// src/types/VehicleInspection/vehicleInspectionTypes.ts
import type {
  ChassisTrailerAsset,
  ChassisType,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { PhysicalCheckItem } from "./physicalCheckTypes";

/**
 * Status kondisi kelengkapan alat & dokumen (Seksi 1)
 * (B) Baik, (R) Rusak, (H) Hilang, (T) Tidak Ada
 */
export type ToolDocStatus = "B" | "R" | "H" | "T";

/**
 * Status kondisi fisik komponen body, kabin, lampu & sasis (Seksi 2 & 3)
 * (B) Baik, (RM) Rusak Minor, (RB) Rusak Berat, (H) Hilang
 */
export type ComponentConditionStatus = "B" | "RM" | "RB" | "H";

/**
 * Item perlengkapan tools atau dokumen legalitas
 */
export interface ToolDocItem {
  id: string;
  name: string;
  hasExpiryDate?: boolean;
  expiryDate?: string;
  /** null = belum diisi */
  status: ToolDocStatus | null;
  notes?: string;
}

/** Satu aki */
export interface BatterySlotData {
  brand: string;
  serialNumber: string;
  /** null = belum diisi */
  condition: ComponentConditionStatus | null;
  notes: string;
}

/**
 * Data pemeriksaan aki unit
 */
export interface BatteryCheckData {
  battery1: BatterySlotData;
  battery2: BatterySlotData;
  /** null = belum diisi */
  caseLockedWithChain: boolean | null;
  notes: string;
}

/**
 * Header data identitas unit truk yang diinspeksi
 */
export interface VehicleInspectionHeader {
  unitCode: string;
  plateNumber: string;
  chassisCode: string;
  chassisLengthCategory: "20FT" | "40FT";
  chassisType: ChassisType;
  odometer: number;
  driverName: string;
  mechanicName: string;
  inspectorName: string;
  inspectorNik: string;
  inspectionDate: string;
  inspectionTime: string;
  location: string;
}

/**
 * Tab navigasi form inspeksi fisik
 */
export type InspectionTab =
  | "HEADER"
  | "TOOLS"
  | "PHYSICAL"
  | "BATTERY"
  | "CONFIRMATION";

/**
 * Filter seksi fisik body
 */
export type PhysicalSectionFilter =
  | "ALL"
  | "FRONT"
  | "RIGHT_SIDE"
  | "LEFT_SIDE"
  | "CABIN"
  | "LIGHTS"
  | "CHASSIS";

/**
 * Props untuk hook useVehicleInspection
 */
export interface UseVehicleInspectionProps {
  initialUnitCode: string;
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  isApi: boolean;
  notify: Notify;
  onSubmitted?: (
    unitCode: string,
    bapNumber: string,
    inspectionDate: string,
  ) => void;
  /** Diisi = form mode revisi BAP yang sudah dikirim / disetujui */
  revision?: VehicleInspectionDto;
  /** Revisi tersimpan atau dibatalkan */
  onRevisionDone?: () => void;
}

/** Seluruh isian form BAP untuk satu unit */
export interface BapFormState {
  header: VehicleInspectionHeader;
  toolDocs: ToolDocItem[];
  physicalChecks: PhysicalCheckItem[];
  battery: BatteryCheckData;
  driverPhotoUrl: string | null;
  overallNotes: string;
}

/** Satu hal yang masih kosong, dan langkah tempat mengisinya */
export interface BapGap {
  tab: InspectionTab;
  text: string;
}

export interface BapMetrics {
  /** Yang belum diisi; kosong = BAP boleh dikirim */
  gaps: BapGap[];
  totalDefectsCount: number;
  damagedComponentsCount: number;
  missingToolsCount: number;
  damagedToolsCount: number;
  hasBatteryIssues: boolean;
  isFitForOperation: boolean;
  hasDriverPhoto: boolean;
}

export interface VehicleInspectionViewProps {
  initialUnitCode: string;
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  isApi: boolean;
  notify: Notify;
  onNavigateToTireInspection?: (truckId: string) => void;
  onNavigateToScheduling?: () => void;
  /** Hanya mode mock: tandai audit selesai di state lokal */
  onSubmitted?: UseVehicleInspectionProps["onSubmitted"];
}

export interface MonthlyAuditProgressBannerProps {
  truck?: TruckFleetTireItem;
  onNavigateToTireInspection?: (truckId: string) => void;
  onNavigateToScheduling?: () => void;
}

export interface VehicleInspectionHeaderBannerProps {
  inspectionDate: string;
  isSubmitted: boolean;
  onChangeInspectionDate: (date: string) => void;
  onPrint: () => void;
}

export interface InspectionStepTabsProps {
  activeTab: InspectionTab;
  gaps: BapGap[];
  onSelectTab: (tab: InspectionTab) => void;
}

export interface InspectionStepNavigationProps {
  activeTab: InspectionTab;
  onSelectTab: (tab: InspectionTab) => void;
}

export interface BapSubmittedBannerProps {
  bapNumber: string;
  onPrint: () => void;
  onNext: () => void;
}
