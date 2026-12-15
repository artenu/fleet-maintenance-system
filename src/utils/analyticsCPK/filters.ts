// src/utils/analyticsCPK/filters.ts
import type {
  AnalyticsSortBy,
  BrandAnalyticsItem,
  TruckCostAnalyticsItem,
  TruckCostSortBy,
} from "@/types/TireAnalyticsView";

/** Nilai kosong selalu di bawah */
const orLast = (value: number | null): number =>
  value ?? Number.POSITIVE_INFINITY;

const BRAND_SORTERS: Record<
  AnalyticsSortBy,
  (a: BrandAnalyticsItem, b: BrandAnalyticsItem) => number
> = {
  CPK_ASC: (a, b) => orLast(a.cpkValue) - orLast(b.cpkValue) || 0,
  KM_DESC: (a, b) => b.averageKmRun - a.averageKmRun,
  PRICE_ASC: (a, b) => orLast(a.averageCost) - orLast(b.averageCost) || 0,
};

const TRUCK_SORTERS: Record<
  TruckCostSortBy,
  (a: TruckCostAnalyticsItem, b: TruckCostAnalyticsItem) => number
> = {
  COST_DESC: (a, b) => b.totalTireCost - a.totalTireCost,
  ODO_DESC: (a, b) => b.currentOdometer - a.currentOdometer,
  CPK_DESC: (a, b) => b.truckCpk - a.truckCpk,
  UNIT_ASC: (a, b) => a.unitCode.localeCompare(b.unitCode),
};

export function selectBrands(
  brands: BrandAnalyticsItem[],
  search: string,
  tier: string,
  sortBy: AnalyticsSortBy,
): BrandAnalyticsItem[] {
  const keyword = search.trim().toLowerCase();
  return brands
    .filter(
      (brand) =>
        brand.brandName.toLowerCase().includes(keyword) &&
        (tier === "ALL" || brand.tier === tier),
    )
    .sort(BRAND_SORTERS[sortBy]);
}

export function selectTrucks(
  trucks: TruckCostAnalyticsItem[],
  search: string,
  sortBy: TruckCostSortBy,
): TruckCostAnalyticsItem[] {
  const keyword = search.trim().toLowerCase();
  return trucks
    .filter((truck) =>
      [truck.unitCode, truck.plateNumber, truck.driver, truck.brand].some(
        (text) => text.toLowerCase().includes(keyword),
      ),
    )
    .sort(TRUCK_SORTERS[sortBy]);
}
