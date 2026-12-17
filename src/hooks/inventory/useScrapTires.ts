// src/hooks/inventory/useScrapTires.ts
import { useMemo, useState } from "react";
import { useClientTable } from "@/hooks/common";
import type {
  ScrapFilter,
  ScrapSortKey,
  ScrapTireRow,
} from "@/types/TireInventoryView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import {
  buildScrapRows,
  countByScrapStatus,
  SCRAP_SORT_COMPARATORS,
} from "@/utils/tireInventory";

const PAGE_SIZE = 10;

function matchesSearch(row: ScrapTireRow, search: string): boolean {
  const query = search.trim().toLowerCase();
  const { serialNumber, brand } = row.record;
  return [serialNumber, brand, row.reason, row.origin ?? ""].some((text) =>
    text.toLowerCase().includes(query),
  );
}

/** Filter, urutan, dan halaman tabel Area Afkir & Scrap */
export function useScrapTires(records: TireLifecycleRecord[]) {
  const [status, setStatus] = useState<ScrapFilter>("DECIDE");
  const [brand, setBrand] = useState("ALL");
  const [search, setSearch] = useState("");

  const rows = useMemo(() => buildScrapRows(records), [records]);
  const totals = useMemo(() => countByScrapStatus(rows), [rows]);
  const brands = useMemo(
    () => [...new Set(rows.map((row) => row.record.brand))].sort(),
    [rows],
  );
  const matched = useMemo(
    () =>
      rows.filter(
        (row) =>
          (brand === "ALL" || row.record.brand === brand) &&
          matchesSearch(row, search),
      ),
    [rows, brand, search],
  );
  const counts = useMemo(() => countByScrapStatus(matched), [matched]);
  const visible = useMemo(
    () => matched.filter((row) => status === "ALL" || row.status === status),
    [matched, status],
  );
  const table = useClientTable<ScrapTireRow, ScrapSortKey>({
    data: visible,
    initialLimit: PAGE_SIZE,
    initialSortKey: "markedDate",
    initialSortDirection: "desc",
    sortComparators: SCRAP_SORT_COMPARATORS,
  });

  return {
    status,
    setStatus,
    brand,
    setBrand,
    brands,
    search,
    setSearch,
    totals,
    counts,
    table,
  };
}
