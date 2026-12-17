// src/utils/truckCoupling/couplingRows.ts
// Baris tabel Perangkaian Sasis: pembentukan, filter, pencarian, dan urutan
import { CHASSIS_TYPE_INFO } from "@/constants/truck";
import { COUPLING_FILTERS } from "@/constants/truckCoupling";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type {
  CouplingFilter,
  CouplingRow,
  CouplingSortKey,
} from "@/types/TruckCouplingView/TruckCouplingViewTypes";
import { getExpectedTireCount } from "./chassisOperations";

function toTruckRow(
  truck: TruckFleetTireItem,
  chassis: ChassisTrailerAsset | null,
): CouplingRow {
  return {
    id: truck.id,
    truck,
    chassis,
    installedTires: truck.tires.filter((t) => t.currentPosition !== "S1")
      .length,
    expectedTires: getExpectedTireCount(!chassis, chassis?.type),
  };
}

function toChassisRow(chassis: ChassisTrailerAsset): CouplingRow {
  return {
    id: chassis.id,
    truck: null,
    chassis,
    installedTires: chassis.tires?.length ?? 0,
    expectedTires: CHASSIS_TYPE_INFO[chassis.type].trailerTires,
  };
}

/** Semua truk, disusul sasis yang tidak dibawa truk */
export function buildCouplingRows(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
): CouplingRow[] {
  const chassisByTruckId = new Map(
    chassisList.map((chassis) => [chassis.attachedHeadId, chassis]),
  );
  return [
    ...truckList.map((truck) =>
      toTruckRow(truck, chassisByTruckId.get(truck.id) ?? null),
    ),
    ...chassisList
      .filter((chassis) => chassis.status !== "ATTACHED")
      .map(toChassisRow),
  ];
}

const FILTER_RULES: Record<CouplingFilter, (row: CouplingRow) => boolean> = {
  ALL: () => true,
  "20FT": (row) => row.chassis?.lengthCategory === "20FT",
  "40FT": (row) => row.chassis?.lengthCategory === "40FT",
  INCOMPLETE: (row) => row.installedTires < row.expectedTires,
  NO_CHASSIS: (row) => !row.chassis,
  STANDBY: (row) => !row.truck,
};

export function filterCouplingRows(
  rows: CouplingRow[],
  filter: CouplingFilter,
): CouplingRow[] {
  return rows.filter(FILTER_RULES[filter]);
}

export function buildFilterChips(rows: CouplingRow[]) {
  return COUPLING_FILTERS.map(({ id, label }) => ({
    id,
    label,
    count: filterCouplingRows(rows, id).length,
  }));
}

export function matchesCouplingSearch(
  { truck, chassis }: CouplingRow,
  search: string,
): boolean {
  const query = search.trim().toLowerCase();
  return [
    truck?.unitCode,
    truck?.plateNumber,
    truck?.driver,
    chassis?.chassisCode,
  ].some((text) => (text ?? "").toLowerCase().includes(query));
}

/** Nama sopir, atau null jika belum ada ("-" dari data truk) */
export function getDriverName(truck: TruckFleetTireItem): string | null {
  return truck.driver && truck.driver !== "-" ? truck.driver : null;
}

/** "0/18 belum ada", "12/14 belum lengkap", "18/18 lengkap" */
export function getTireProgressText({
  installedTires,
  expectedTires,
}: CouplingRow): string {
  if (installedTires >= expectedTires) {
    return "lengkap";
  }
  return installedTires === 0 ? "belum ada" : "belum lengkap";
}

/** Baris tanpa nilai selalu setelah baris yang punya nilai */
function compareText(a?: string | null, b?: string | null): number {
  if (!a || !b) {
    return Number(!a) - Number(!b);
  }
  return a.localeCompare(b, "id", { numeric: true });
}

const missingTires = (row: CouplingRow) =>
  row.expectedTires - row.installedTires;

export const COUPLING_COMPARATORS: Record<
  CouplingSortKey,
  (a: CouplingRow, b: CouplingRow) => number
> = {
  truck: (a, b) =>
    compareText(a.truck?.unitCode, b.truck?.unitCode) ||
    compareText(a.chassis?.chassisCode, b.chassis?.chassisCode),
  driver: (a, b) =>
    compareText(
      a.truck && getDriverName(a.truck),
      b.truck && getDriverName(b.truck),
    ),
  chassis: (a, b) =>
    compareText(a.chassis?.chassisCode, b.chassis?.chassisCode),
  tires: (a, b) => missingTires(a) - missingTires(b),
  odometer: (a, b) =>
    (a.truck?.currentOdometer ?? 0) - (b.truck?.currentOdometer ?? 0),
};
