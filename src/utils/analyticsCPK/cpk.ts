// src/utils/analyticsCPK/cpk.ts
// CPK (Rp / KM) dari data ban yang tercatat: harga beli + ongkos vulkanisir dibagi KM seumur hidup. Fungsi murni.
import { getBrandProfile } from "@/constants/truck/tireRules";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import type {
  AnalyticsMetrics,
  BrandAnalyticsItem,
  EfficiencyRating,
  TruckCostAnalyticsItem,
} from "@/types/TireAnalyticsView";
import { calculateCpk } from "@/utils/tireManagement/tireCalculations";

/** Di bawah rata-rata ini CPK belum bisa dinilai: ban baru dipakai sebentar */
export const MIN_AVERAGE_KM = 10_000;
/** ±10% dari rata-rata armada dianggap setara */
const RATING_TOLERANCE = 0.1;

interface CpkTotals {
  cost: number;
  km: number;
}

/** Harga beli + semua ongkos vulkanisir; null = harga tidak tercatat / tidak boleh dilihat */
export function getTireCost(record: TireLifecycleRecord): number | null {
  if (!record.purchasePrice) {
    return null;
  }
  return record.events
    .filter((event) => event.eventType === "RETREADED")
    .reduce((sum, event) => sum + (event.amount ?? 0), record.purchasePrice);
}

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

const average = (values: number[]): number | null =>
  values.length > 0 ? Math.round(sum(values) / values.length) : null;

const isNumber = (value: number | null): value is number => value !== null;

/** Hanya ban yang harganya diketahui dan sudah menempuh jarak */
function getCpkTotals(records: TireLifecycleRecord[]): CpkTotals {
  return records.reduce<CpkTotals>(
    (totals, record) => {
      const cost = getTireCost(record);
      if (cost === null || record.accumulatedKm <= 0) {
        return totals;
      }
      return {
        cost: totals.cost + cost,
        km: totals.km + record.accumulatedKm,
      };
    },
    { cost: 0, km: 0 },
  );
}

/** Rp / KM gabungan; null = belum ada data */
export function getCpk(records: TireLifecycleRecord[]): number | null {
  const { cost, km } = getCpkTotals(records);
  return km > 0 ? calculateCpk(cost, km) : null;
}

/** Dibandingkan dengan rata-rata armada, bukan angka patokan tetap */
export function rateCpk(
  cpk: number | null,
  fleetCpk: number | null,
  averageKm: number,
): EfficiencyRating {
  if (cpk === null || fleetCpk === null || averageKm < MIN_AVERAGE_KM) {
    return "NO_DATA";
  }
  if (cpk < fleetCpk * (1 - RATING_TOLERANCE)) {
    return "EXCELLENT";
  }
  return cpk > fleetCpk * (1 + RATING_TOLERANCE) ? "AVERAGE" : "GOOD";
}

function groupByBrand(
  records: TireLifecycleRecord[],
): Map<string, TireLifecycleRecord[]> {
  const groups = new Map<string, TireLifecycleRecord[]>();
  records.forEach((record) => {
    groups.set(record.brand, [...(groups.get(record.brand) ?? []), record]);
  });
  return groups;
}

export function buildBrandAnalytics(
  records: TireLifecycleRecord[],
): BrandAnalyticsItem[] {
  const fleetCpk = getCpk(records);
  return [...groupByBrand(records)].map(([brandName, tires]) => {
    const used = tires.filter((tire) => tire.accumulatedKm > 0);
    const averageKmRun =
      average(used.map((tire) => tire.accumulatedKm)) ?? 0;
    const cpkValue = getCpk(tires);
    return {
      id: brandName,
      brandName,
      tier: tires[0].brandTier ?? getBrandProfile(brandName).tier,
      averageCost: average(tires.map(getTireCost).filter(isNumber)),
      averageKmRun,
      cpkValue,
      tireCount: tires.length,
      usedCount: used.length,
      efficiencyRating: rateCpk(cpkValue, fleetCpk, averageKmRun),
    };
  });
}

function toTruckCost(
  truck: TruckFleetTireItem,
  recordById: Map<string, TireLifecycleRecord>,
): TruckCostAnalyticsItem {
  const records = truck.tires
    .map((tire) => recordById.get(tire.id))
    .filter((record): record is TireLifecycleRecord => record !== undefined);
  return {
    id: truck.id,
    unitCode: truck.unitCode,
    plateNumber: truck.plateNumber,
    brand: truck.brand,
    driver: truck.driver,
    chassisType: truck.chassisType,
    capacity: truck.capacity,
    currentOdometer: truck.currentOdometer,
    totalTires: truck.tires.length,
    totalTireCost: sum(records.map(getTireCost).filter(isNumber)),
    averageTireKmRun: average(records.map((r) => r.accumulatedKm)) ?? 0,
    truckCpk: getCpk(records) ?? 0,
  };
}

/** Item dengan nilai terbesar; null jika semuanya 0 */
function findTop<T>(items: T[], valueOf: (item: T) => number): T | null {
  return items.reduce<T | null>((top, item) => {
    const isHigher = valueOf(item) > (top ? valueOf(top) : 0);
    return isHigher ? item : top;
  }, null);
}

export const findHighestCost = (trucks: TruckCostAnalyticsItem[]) =>
  findTop(trucks, (truck) => truck.totalTireCost);

export const findLongestService = (trucks: TruckCostAnalyticsItem[]) =>
  findTop(trucks, (truck) => truck.currentOdometer);

export function buildTruckCosts(
  truckList: TruckFleetTireItem[],
  records: TireLifecycleRecord[],
): TruckCostAnalyticsItem[] {
  const recordById = new Map(records.map((record) => [record.tireId, record]));
  const trucks = truckList.map((truck) => toTruckCost(truck, recordById));
  const highest = findHighestCost(trucks);
  const longest = findLongestService(trucks);
  return trucks.map((truck) => ({
    ...truck,
    isHighestCost: truck.id === highest?.id,
    isLongestServiceLife: truck.id === longest?.id,
  }));
}

export function buildMetrics(
  records: TireLifecycleRecord[],
  brands: BrandAnalyticsItem[],
  trucks: TruckCostAnalyticsItem[],
): AnalyticsMetrics {
  const rated = brands.filter((brand) => brand.efficiencyRating !== "NO_DATA");
  const best = [...rated].sort(
    (a, b) => (a.cpkValue ?? 0) - (b.cpkValue ?? 0),
  )[0];
  return {
    totalSample: records.filter((record) => record.accumulatedKm > 0).length,
    avgCpk: getCpk(records),
    bestValueBrandName: best?.brandName ?? null,
    bestValueCpk: best?.cpkValue ?? null,
    highestCostTruck: findHighestCost(trucks),
    longestServiceLifeTruck: findLongestService(trucks),
  };
}
