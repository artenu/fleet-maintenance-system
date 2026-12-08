// src/hooks/auditSchedule/useUnitAuditHistory.ts
import { useMemo, useState } from "react";
import { mockPastMonthlyAuditHistory } from "@/data/mockAuditHistory";
import { UNIT_HISTORY_MONTH_COUNT } from "@/constants/auditSchedule";
import type {
  ComplianceTierFilter,
  UnitAuditCompliance,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import {
  buildUnitAuditCompliance,
  compareComplianceWorstFirst,
} from "@/utils/auditSchedule";
import {
  getRecentMonthKeys,
  getTodayDateOnly,
  toMonthKey,
} from "@/utils/dateLabels";

function matchesSearch(item: UnitAuditCompliance, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return (
    item.truck.unitCode.toLowerCase().includes(q) ||
    item.truck.plateNumber.toLowerCase().includes(q)
  );
}

function countByTier(items: UnitAuditCompliance[]) {
  return {
    ALL: items.length,
    KURANG_TERKONTROL: items.filter((i) => i.tier === "KURANG_TERKONTROL")
      .length,
    CUKUP_TERKONTROL: items.filter((i) => i.tier === "CUKUP_TERKONTROL").length,
    TERKONTROL_BAIK: items.filter((i) => i.tier === "TERKONTROL_BAIK").length,
  };
}

/** State halaman Historical Unit: tabel kepatuhan audit per truk (6 bulan) */
export function useUnitAuditHistory(truckList: TruckFleetTireItem[]) {
  const today = getTodayDateOnly();
  const [monthCount, setMonthCount] = useState<number>(
    UNIT_HISTORY_MONTH_COUNT,
  );
  const monthKeys = useMemo(
    () => getRecentMonthKeys(toMonthKey(today), monthCount),
    [today, monthCount],
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [tierFilter, setTierFilter] = useState<ComplianceTierFilter>("ALL");
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);

  const compliances = useMemo(() => {
    return truckList
      .map((truck) =>
        buildUnitAuditCompliance(
          truck,
          monthKeys,
          mockPastMonthlyAuditHistory,
          today,
        ),
      )
      .sort(compareComplianceWorstFirst);
  }, [truckList, monthKeys, today]);

  const tierCounts = useMemo(() => countByTier(compliances), [compliances]);

  const visibleRows = useMemo(() => {
    return compliances.filter(
      (item) =>
        (tierFilter === "ALL" || item.tier === tierFilter) &&
        matchesSearch(item, searchQuery),
    );
  }, [compliances, tierFilter, searchQuery]);

  const selected =
    compliances.find((item) => item.truck.id === selectedTruckId) ?? null;

  return {
    today,
    monthKeys,
    monthCount,
    setMonthCount,
    compliances,
    searchQuery,
    setSearchQuery,
    tierFilter,
    setTierFilter,
    tierCounts,
    totalCount: compliances.length,
    visibleRows,
    selected,
    openDetail: (truckId: string) => setSelectedTruckId(truckId),
    closeDetail: () => setSelectedTruckId(null),
  };
}
