// src/types/TireAnalyticsView/TireAnalyticsViewTypes.ts
import type {
  BrandTier,
  ChassisType,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { SortDirection } from "@/types/components/common/commonTypes";

/**
 * Item data analitik performa dan CPK suatu merk ban
 */
export interface BrandAnalyticsItem {
  id: string;
  brandName: string;
  tier: BrandTier;
  averageCost: number | null; // Harga beli + vulkanisir rata-rata per ban (null = tidak tercatat / tanpa akses)
  averageKmRun: number; // Rata-rata KM ban yang sudah jalan
  cpkValue: number | null; // Cost-Per-Kilometer (Rp / KM)
  tireCount: number;
  usedCount: number; // Ban yang sudah menempuh jarak (dasar hitungan)
  efficiencyRating: EfficiencyRating;
}

/** Dibanding rata-rata CPK armada; NO_DATA = KM masih sedikit atau harga kosong */
export type EfficiencyRating = "EXCELLENT" | "GOOD" | "AVERAGE" | "NO_DATA";

/**
 * Pilihan pengurutan pada tabel analitik CPK
 */
export type AnalyticsSortBy = "CPK_ASC" | "KM_DESC" | "PRICE_ASC";

/**
 * Metrik agregat analitik performa dan ROI ban
 */
export interface AnalyticsMetrics {
  totalSample: number;
  avgCpk: number | null;
  bestValueBrandName: string | null;
  bestValueCpk: number | null;
  highestCostTruck: TruckCostAnalyticsItem | null;
  longestServiceLifeTruck: TruckCostAnalyticsItem | null;
}

/**
 * Prop interface untuk komponen TireAnalyticsTable di components/analyticsCPK
 */
export interface TireAnalyticsTableProps {
  analyticsList: BrandAnalyticsItem[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  tierFilter: string;
  onTierFilterChange: (tier: string) => void;
  sortBy: AnalyticsSortBy;
  onSortByChange: (sortBy: AnalyticsSortBy) => void;
}

/**
 * Props utama untuk tampilan TireAnalyticsView
 */
export interface TireAnalyticsViewProps {
  truckList: TruckFleetTireItem[];
  records: TireLifecycleRecord[];
}

/**
 * Data analitik biaya dan jam terbang untuk masing-masing unit truk
 */
export interface TruckCostAnalyticsItem {
  id: string;
  unitCode: string;
  plateNumber: string;
  brand: string;
  driver: string;
  chassisType: ChassisType;
  capacity: string;
  currentOdometer: number;
  totalTires: number;
  totalTireCost: number; // Total nilai aset ban aktif terpasang (Rp)
  averageTireKmRun: number; // Rata-rata KM pemakaian ban aktif
  truckCpk: number; // Estimasi biaya ban per KM tempuh (Rp/KM)
  isHighestCost?: boolean;
  isLongestServiceLife?: boolean;
}

/**
 * Pilihan pengurutan pada tabel analitik truk
 */
export type TruckCostSortBy =
  | "COST_DESC"
  | "ODO_DESC"
  | "CPK_DESC"
  | "UNIT_ASC";

/**
 * Prop interface untuk komponen TruckCostAnalyticsTable
 */
export interface TruckCostAnalyticsTableProps {
  truckRankings: TruckCostAnalyticsItem[];
  highestCostTruck: TruckCostAnalyticsItem | null;
  longestServiceLifeTruck: TruckCostAnalyticsItem | null;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  sortBy: TruckCostSortBy;
  onSortByChange: (sortBy: TruckCostSortBy) => void;
}

export type BrandAnalyticsSortKey =
  | "brand"
  | "tier"
  | "price"
  | "tires"
  | "mileage"
  | "cpk"
  | "efficiency";

export interface BrandAnalyticsTableColumn {
  key: BrandAnalyticsSortKey;
  label: string;
  sortable: boolean;
  className?: string;
  financialOnly?: boolean;
}

export type TruckCostSortKey =
  | "unit"
  | "chassis"
  | "driver"
  | "odometer"
  | "tireCost"
  | "avgTireAge";

export interface TruckCostTableColumn {
  key: TruckCostSortKey | "evaluation";
  label: string;
  sortable: boolean;
  className?: string;
  financialOnly?: boolean;
}

export interface TruckCostSpotlightCardsProps {
  highestCostTruck: TruckCostAnalyticsItem | null;
  longestServiceLifeTruck: TruckCostAnalyticsItem | null;
  canViewFinancials: boolean;
}

export interface BrandAnalyticsTableHeaderProps {
  canViewFinancials: boolean;
  getSortDirection: (key: BrandAnalyticsSortKey) => SortDirection | null;
  onSort: (key: BrandAnalyticsSortKey) => void;
}

export interface TruckCostTableHeaderProps {
  canViewFinancials: boolean;
  getSortDirection: (key: TruckCostSortKey) => SortDirection | null;
  onSort: (key: TruckCostSortKey) => void;
}

export interface TruckCostTableRowProps {
  truck: TruckCostAnalyticsItem;
  canViewFinancials: boolean;
}

export interface TruckCostTableBodyProps {
  rows: TruckCostAnalyticsItem[];
  canViewFinancials: boolean;
}

export interface TireAnalyticsFiltersProps {
  tierFilter: string;
  onTierFilterChange: (tier: string) => void;
  sortBy: AnalyticsSortBy;
  onSortByChange: (sortBy: AnalyticsSortBy) => void;
}

export interface TireAnalyticsTableRowProps {
  item: BrandAnalyticsItem;
  canViewFinancials: boolean;
}

export interface TireAnalyticsTableBodyProps {
  rows: BrandAnalyticsItem[];
  canViewFinancials: boolean;
}
