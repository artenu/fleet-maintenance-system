// src/hooks/truckCoupling/useCouplingTable.ts
import { useMemo, useState } from "react";
import { useClientTable } from "@/hooks/common";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type {
  CouplingFilter,
  CouplingRow,
  CouplingSortKey,
} from "@/types/TruckCouplingView/TruckCouplingViewTypes";
import {
  buildCouplingRows,
  buildFilterChips,
  COUPLING_COMPARATORS,
  filterCouplingRows,
  matchesCouplingSearch,
} from "@/utils/truckCoupling/couplingRows";

/** Filter, pencarian, dan urutan tabel Perangkaian Sasis (tanpa halaman) */
export function useCouplingTable(
  truckList: TruckFleetTireItem[],
  chassisList: ChassisTrailerAsset[],
) {
  const [filter, setFilter] = useState<CouplingFilter>("ALL");
  const [search, setSearch] = useState("");

  const matched = useMemo(
    () =>
      buildCouplingRows(truckList, chassisList).filter((row) =>
        matchesCouplingSearch(row, search),
      ),
    [truckList, chassisList, search],
  );
  const chips = useMemo(() => buildFilterChips(matched), [matched]);
  const visible = useMemo(
    () => filterCouplingRows(matched, filter),
    [matched, filter],
  );
  const table = useClientTable<CouplingRow, CouplingSortKey>({
    data: visible,
    initialSortKey: "truck",
    sortComparators: COUPLING_COMPARATORS,
  });

  return {
    filter,
    setFilter,
    search,
    setSearch,
    chips,
    rows: table.sortedData,
    getSortDirection: table.getSortDirection,
    toggleSort: table.toggleSort,
  };
}
