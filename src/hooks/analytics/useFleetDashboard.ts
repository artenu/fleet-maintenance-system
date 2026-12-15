// src/hooks/analytics/useFleetDashboard.ts
// State Dashboard Armada (desain 4b)
import { useMemo, useState } from "react";
import { mockPastMonthlyAuditHistory } from "@/data/mockAuditHistory";
import { mockLatestVehicleInspections } from "@/data/mockVehicleInspections";
import {
  READINESS_ORDER,
  TRUCK_TABLE_INITIAL_COUNT,
} from "@/constants/dashboard";
import type {
  FleetHealthDashboardViewProps,
  TruckReadiness,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { getTodayDateOnly, toMonthKey } from "@/utils/dateLabels";
import {
  buildDashboardActions,
  buildFleetAuditSummary,
  buildFleetTruckRow,
  buildTireStockSummary,
  compareFleetRows,
  getExpiringTires,
  matchesFleetSearch,
} from "@/utils/dashboard";

type UseFleetDashboardProps = Pick<
  FleetHealthDashboardViewProps,
  | "truckList"
  | "chassisList"
  | "warehouseTires"
  | "lifecycleRecords"
  | "inspections"
  | "auditRows"
>;

/** "07:30" — waktu data dihitung */
function getClockLabel(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function countByReadiness(
  statuses: TruckReadiness[],
): Record<TruckReadiness, number> {
  return Object.fromEntries(
    READINESS_ORDER.map((status) => [
      status,
      statuses.filter((s) => s === status).length,
    ]),
  ) as Record<TruckReadiness, number>;
}

export function useFleetDashboard({
  truckList,
  chassisList,
  warehouseTires,
  lifecycleRecords,
  inspections = mockLatestVehicleInspections,
  auditRows,
}: UseFleetDashboardProps) {
  const today = getTodayDateOnly();
  const monthKey = toMonthKey(today);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAll, setShowAll] = useState<boolean>(false);
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const sources = {
      chassisList,
      inspections,
      auditArchive: mockPastMonthlyAuditHistory,
      auditRows,
      monthKey,
      today,
    };
    return truckList
      .map((truck) => buildFleetTruckRow(truck, sources))
      .sort(compareFleetRows);
  }, [truckList, chassisList, inspections, auditRows, monthKey, today]);

  const expiring = useMemo(
    () => getExpiringTires(truckList, warehouseTires),
    [truckList, warehouseTires],
  );

  const actions = useMemo(
    () => buildDashboardActions(rows, expiring, lifecycleRecords, today),
    [rows, expiring, lifecycleRecords, today],
  );

  const readinessCounts = useMemo(
    () => countByReadiness(rows.map((row) => row.readiness.status)),
    [rows],
  );

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesFleetSearch(row, searchQuery)),
    [rows, searchQuery],
  );

  const visibleRows = showAll
    ? filteredRows
    : filteredRows.slice(0, TRUCK_TABLE_INITIAL_COUNT);

  return {
    today,
    updatedAt: getClockLabel(),
    rows,
    readinessCounts,
    actions,
    urgentCount: actions.filter((a) => a.urgency === "URGENT").length,
    weekCount: actions.filter((a) => a.urgency === "WEEK").length,
    stock: buildTireStockSummary(warehouseTires, rows, expiring),
    audit: buildFleetAuditSummary(rows, monthKey, today),
    searchQuery,
    setSearchQuery,
    filteredCount: filteredRows.length,
    visibleRows,
    hiddenCount: filteredRows.length - visibleRows.length,
    showAllRows: () => setShowAll(true),
    selectedRow: rows.find((row) => row.truck.id === selectedTruckId) ?? null,
    openTruck: setSelectedTruckId,
    closeTruck: () => setSelectedTruckId(null),
  };
}
