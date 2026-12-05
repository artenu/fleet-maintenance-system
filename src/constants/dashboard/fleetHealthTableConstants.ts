// src/constants/dashboard/fleetHealthTableConstants.ts
import type {
  FleetAnalysisItem,
  FleetFilterTabConfig,
  FleetSortKey,
  FleetTableColumn,
} from "@/types/FleetHealthDashboardView";

export const FLEET_FILTER_TABS: FleetFilterTabConfig[] = [
  {
    id: "ALL",
    activeVariant: "secondary",
    inactiveVariant: "outline",
    inactiveClassName: "",
    getLabel: (s) => `Semua Armada (${s.totalTrucks})`,
  },
  {
    id: "FIT",
    activeVariant: "success",
    inactiveVariant: "ghost",
    inactiveClassName: "text-emerald-700 hover:bg-emerald-50",
    getLabel: (s) => `Fit To Dispatch (${s.fitCount})`,
  },
  {
    id: "GROUNDED",
    activeVariant: "danger",
    inactiveVariant: "ghost",
    inactiveClassName: "text-rose-700 hover:bg-rose-50",
    getLabel: (s) => `Grounded (${s.groundedCount})`,
  },
  {
    id: "BOBTAIL",
    activeVariant: "secondary",
    inactiveVariant: "ghost",
    inactiveClassName: "text-amber-700 hover:bg-amber-50",
    getLabel: (s) => `Bobtail (${s.totalTrucks - s.attachedChassisCount})`,
  },
];

export const FLEET_TABLE_COLUMNS: FleetTableColumn[] = [
  {
    key: "unit",
    label: "Unit & Plat Nomor",
    sortable: true,
    className: "min-w-[170px]",
  },
  {
    key: "chassis",
    label: "Rangkaian Sasis",
    sortable: true,
    className: "min-w-[150px]",
  },
  {
    key: "odometer",
    label: "Supir & Odometer",
    sortable: true,
    className: "min-w-[140px]",
  },
  {
    key: "tireHealth",
    label: "Kondisi Ban Terpasang",
    sortable: true,
    className: "min-w-[120px]",
  },
  {
    key: "audit",
    label: "Audit Bulanan",
    sortable: true,
    className: "min-w-[130px]",
  },
  {
    key: "status",
    label: "Kelaikan Operasional",
    sortable: true,
    className: "min-w-[140px]",
  },
  {
    key: "actions",
    label: "Aksi",
    sortable: false,
    className: "text-right min-w-[130px]",
  },
];

export const FLEET_SORT_COMPARATORS: Record<
  FleetSortKey,
  (a: FleetAnalysisItem, b: FleetAnalysisItem) => number
> = {
  unit: (a, b) => a.truck.unitCode.localeCompare(b.truck.unitCode),
  chassis: (a, b) =>
    (a.attachedChassis?.chassisCode ?? "").localeCompare(
      b.attachedChassis?.chassisCode ?? "",
    ),
  odometer: (a, b) => a.truck.currentOdometer - b.truck.currentOdometer,
  tireHealth: (a, b) => a.minPercent - b.minPercent,
  audit: (a, b) =>
    (a.truck.auditSchedule?.nextAuditSchedule ?? "").localeCompare(
      b.truck.auditSchedule?.nextAuditSchedule ?? "",
    ),
  status: (a, b) => Number(a.isGrounded) - Number(b.isGrounded),
};
