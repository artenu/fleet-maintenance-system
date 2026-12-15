// src/constants/analyticsCPK/analyticsTableConstants.ts
import type {
  BrandAnalyticsItem,
  BrandAnalyticsSortKey,
  BrandAnalyticsTableColumn,
  TruckCostAnalyticsItem,
  TruckCostSortBy,
  TruckCostSortKey,
  TruckCostTableColumn,
} from "@/types/TireAnalyticsView";

const EFFICIENCY_ORDER: Record<BrandAnalyticsItem["efficiencyRating"], number> =
  {
    EXCELLENT: 3,
    GOOD: 2,
    AVERAGE: 1,
    NO_DATA: 0,
  };

/** Nilai kosong dianggap terbesar (di bawah saat urut naik) */
const compareNullable = (a: number | null, b: number | null): number =>
  (a ?? Number.MAX_SAFE_INTEGER) - (b ?? Number.MAX_SAFE_INTEGER);

export const BRAND_ANALYTICS_TABLE_COLUMNS: BrandAnalyticsTableColumn[] = [
  { key: "brand", label: "Merk & Tipe Ban", sortable: true },
  { key: "tier", label: "Klasifikasi Tier", sortable: true },
  {
    key: "price",
    label: "Biaya rata-rata / ban",
    sortable: true,
    financialOnly: true,
  },
  { key: "mileage", label: "Rata-rata Jarak Tempuh", sortable: true },
  {
    key: "cpk",
    label: "Nilai CPK (Biaya / KM)",
    sortable: true,
    financialOnly: true,
  },
  { key: "tires", label: "Jumlah Ban", sortable: true },
  {
    key: "efficiency",
    label: "Dibanding armada",
    sortable: true,
    financialOnly: true,
    className: "text-right",
  },
];

export const BRAND_ANALYTICS_SORT_COMPARATORS: Record<
  BrandAnalyticsSortKey,
  (a: BrandAnalyticsItem, b: BrandAnalyticsItem) => number
> = {
  brand: (a, b) => a.brandName.localeCompare(b.brandName),
  tier: (a, b) => a.tier.localeCompare(b.tier),
  price: (a, b) => compareNullable(a.averageCost, b.averageCost),
  tires: (a, b) => a.tireCount - b.tireCount,
  mileage: (a, b) => a.averageKmRun - b.averageKmRun,
  cpk: (a, b) => compareNullable(a.cpkValue, b.cpkValue),
  efficiency: (a, b) =>
    EFFICIENCY_ORDER[a.efficiencyRating] - EFFICIENCY_ORDER[b.efficiencyRating],
};

export const TRUCK_SORT_OPTIONS: Array<{
  value: TruckCostSortBy;
  label: string;
}> = [
  { value: "COST_DESC", label: "Biaya Ban Tertinggi (Beban Terbesar)" },
  { value: "ODO_DESC", label: "Masa Pakai / Odometer Terpanjang" },
  { value: "CPK_DESC", label: "CPK Unit Tertinggi (Biaya/KM)" },
  { value: "UNIT_ASC", label: "Kode Unit Truk (A-Z)" },
];

export const TRUCK_COST_TABLE_COLUMNS: TruckCostTableColumn[] = [
  { key: "unit", label: "Kode & Nopol Unit", sortable: true },
  { key: "chassis", label: "Tipe Sasis & Kapasitas", sortable: true },
  { key: "driver", label: "Pengemudi", sortable: true },
  { key: "odometer", label: "Jam Terbang (Odometer)", sortable: true },
  {
    key: "tireCost",
    label: "Total Biaya Ban Terpasang",
    sortable: true,
    financialOnly: true,
  },
  { key: "avgTireAge", label: "Rata-rata Usia Ban", sortable: true },
  {
    key: "evaluation",
    label: "Status Evaluasi",
    sortable: false,
    className: "text-right",
  },
];

export const TRUCK_COST_SORT_COMPARATORS: Record<
  TruckCostSortKey,
  (a: TruckCostAnalyticsItem, b: TruckCostAnalyticsItem) => number
> = {
  unit: (a, b) => a.unitCode.localeCompare(b.unitCode),
  chassis: (a, b) => a.chassisType.localeCompare(b.chassisType),
  driver: (a, b) => a.driver.localeCompare(b.driver),
  odometer: (a, b) => a.currentOdometer - b.currentOdometer,
  tireCost: (a, b) => a.totalTireCost - b.totalTireCost,
  avgTireAge: (a, b) => a.averageTireKmRun - b.averageTireKmRun,
};
