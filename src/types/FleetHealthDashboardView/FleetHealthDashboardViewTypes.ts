// src/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes.ts
import type {
  TruckFleetTireItem,
  ChassisTrailerAsset,
  TireAsset,
} from "@/types/TireManagement/tires";
import type {
  ButtonVariant,
  SortDirection,
} from "@/types/components/common/commonTypes";

/**
 * Prop interface untuk komponen FleetHealthDashboardView
 */
export interface FleetHealthDashboardViewProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  warehouseTires: TireAsset[];
  onSelectTruck: (truckId: string) => void;
  onNavigateCoupling: () => void;
  onNavigateUpdateTires: (plateNumber: string) => void;
  onNavigateScheduling?: () => void;
  onNavigateInventory?: () => void;
}

/**
 * Tab filter status kelaikan armada pada dashboard
 */
export type FleetFilterTab = "ALL" | "FIT" | "GROUNDED" | "BOBTAIL";

/**
 * Hasil analisis kelaikan satu rangkaian armada truk & sasis
 */
export interface FleetAnalysisItem {
  truck: TruckFleetTireItem;
  attachedChassis: ChassisTrailerAsset | undefined;
  tiresCount: number;
  criticalTiresCount: number;
  minPercent: number;
  isAuditOverdue: boolean;
  isGrounded: boolean;
}

/**
 * Statistik agregat ringkasan kesehatan armada global
 */
export interface FleetHealthSummaryStats {
  totalTrucks: number;
  fitCount: number;
  groundedCount: number;
  overdueAuditsCount: number;
  totalChassis: number;
  attachedChassisCount: number;
  standbyChassisCount: number;
}

/**
 * Parameter input untuk hook useFleetHealthDashboard
 */
export interface UseFleetHealthDashboardProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
}

/**
 * Return type untuk hook useFleetHealthDashboard
 */
export interface UseFleetHealthDashboardReturn {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: FleetFilterTab;
  setStatusFilter: (filter: FleetFilterTab) => void;
  fleetAnalysis: FleetAnalysisItem[];
  filteredAnalysis: FleetAnalysisItem[];
  stats: FleetHealthSummaryStats;
}

/**
 * Prop interface untuk komponen FleetHealthTable
 */
export interface FleetHealthTableProps {
  filteredAnalysis: FleetAnalysisItem[];
  statusFilter: FleetFilterTab;
  onStatusFilterChange: (status: FleetFilterTab) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  stats: FleetHealthSummaryStats;
  onSelectTruck: (truckId: string) => void;
  onNavigateCoupling: () => void;
  onNavigateUpdateTires: (plateNumber: string) => void;
  onNavigateScheduling?: () => void;
}

/**
 * Kolom tabel Fleet Health yang mendukung sorting
 */
export type FleetSortKey =
  | "unit"
  | "chassis"
  | "odometer"
  | "tireHealth"
  | "audit"
  | "status";

/**
 * Konfigurasi kolom header tabel Fleet Health
 */
export interface FleetTableColumn {
  key: FleetSortKey | "actions";
  label: string;
  sortable: boolean;
  className?: string;
}

/**
 * Konfigurasi pill tab filter status armada
 */
export interface FleetFilterTabConfig {
  id: FleetFilterTab;
  activeVariant: ButtonVariant;
  inactiveVariant: ButtonVariant;
  inactiveClassName: string;
  getLabel: (stats: FleetHealthSummaryStats) => string;
}

export interface FleetHealthStatusFiltersProps {
  statusFilter: FleetFilterTab;
  onStatusFilterChange: (status: FleetFilterTab) => void;
  stats: FleetHealthSummaryStats;
}

export interface FleetHealthTableHeaderProps {
  getSortDirection: (key: FleetSortKey) => SortDirection | null;
  onSort: (key: FleetSortKey) => void;
}

export interface FleetHealthTableRowProps {
  item: FleetAnalysisItem;
  canCoupleChassis: boolean;
  onSelectTruck: (truckId: string) => void;
  onNavigateCoupling: () => void;
  onNavigateScheduling?: () => void;
}

export interface FleetHealthTableBodyProps {
  rows: FleetAnalysisItem[];
  canCoupleChassis: boolean;
  onSelectTruck: (truckId: string) => void;
  onNavigateCoupling: () => void;
  onNavigateScheduling?: () => void;
}
