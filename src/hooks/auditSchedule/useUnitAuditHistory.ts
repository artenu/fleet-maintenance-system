// src/hooks/auditSchedule/useUnitAuditHistory.ts
import { useMemo, useState } from "react";
import { mockPastMonthlyAuditHistory } from "@/data/mockAuditHistory";
import { UNIT_HISTORY_MONTH_COUNT } from "@/constants/auditSchedule";
import {
  useAuditComplianceQuery,
  useMonthlyAuditsQuery,
} from "@/hooks/queries";
import { USE_API_DATA } from "@/lib/api-client";
import type { ComplianceItemDto, MonthlyAuditDto } from "@/types/apiDtos";
import type {
  ComplianceTierFilter,
  UnitAuditCompliance,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { toMonthlyAuditRow, toUnitCompliance } from "@/utils/apiAdapters";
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

/** Kepatuhan dari BE: strip bulan dari /compliance, bulan berjalan dari /monthly-audits */
function buildApiCompliances(
  truckList: TruckFleetTireItem[],
  items: ComplianceItemDto[],
  currentAudits: MonthlyAuditDto[],
  currentMonthKey: string,
  today: string,
): UnitAuditCompliance[] {
  const trucks = new Map(truckList.map((truck) => [truck.id, truck]));
  const currentRows = new Map(
    currentAudits.map((audit) => [
      audit.vehicle.id,
      toMonthlyAuditRow(audit, trucks),
    ]),
  );
  return items.map((item) =>
    toUnitCompliance(item, trucks, currentRows, currentMonthKey, today),
  );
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

  const currentMonthKey = toMonthKey(today);
  const apiCompliance = useAuditComplianceQuery(monthCount, USE_API_DATA);
  const apiCurrent = useMonthlyAuditsQuery(currentMonthKey, USE_API_DATA);

  const compliances = useMemo(() => {
    const items = USE_API_DATA
      ? buildApiCompliances(
          truckList,
          apiCompliance.data ?? [],
          apiCurrent.data ?? [],
          currentMonthKey,
          today,
        )
      : truckList.map((truck) =>
          buildUnitAuditCompliance(
            truck,
            monthKeys,
            mockPastMonthlyAuditHistory,
            today,
          ),
        );
    return items.sort(compareComplianceWorstFirst);
  }, [
    truckList,
    monthKeys,
    today,
    currentMonthKey,
    apiCompliance.data,
    apiCurrent.data,
  ]);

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
    isLoading:
      USE_API_DATA && (apiCompliance.isLoading || apiCurrent.isLoading),
    loadError: USE_API_DATA
      ? (apiCompliance.error ?? apiCurrent.error ?? null)
      : null,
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
