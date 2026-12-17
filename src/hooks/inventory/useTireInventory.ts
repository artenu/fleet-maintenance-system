// src/hooks/inventory/useTireInventory.ts
import { useMemo, useState } from "react";
import { useClientTable } from "@/hooks/common";
import type { StockFilter, StockSortKey } from "@/types/TireInventoryView";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { TireAsset } from "@/types/TireManagement/tires";
import {
  buildStockComparators,
  countByStockStatus,
  getStockStatus,
  getTireCycle,
} from "@/utils/tireInventory";

const PAGE_SIZE = 10;

function matchesSearch(tire: TireAsset, search: string): boolean {
  const query = search.trim().toLowerCase();
  return [tire.serialNumber, tire.brand, tire.size].some((text) =>
    text.toLowerCase().includes(query),
  );
}

/** Filter, urutan, dan halaman tabel Stok & Gudang Ban */
export function useTireInventory(
  warehouseTires: TireAsset[],
  recordById: Map<string, TireLifecycleRecord>,
) {
  const [status, setStatus] = useState<StockFilter>("READY");
  const [brand, setBrand] = useState("ALL");
  const [search, setSearch] = useState("");

  const brands = useMemo(
    () => [...new Set(warehouseTires.map((tire) => tire.brand))].sort(),
    [warehouseTires],
  );
  const matched = useMemo(
    () =>
      warehouseTires.filter(
        (tire) =>
          (brand === "ALL" || tire.brand === brand) &&
          matchesSearch(tire, search),
      ),
    [warehouseTires, brand, search],
  );
  const counts = useMemo(() => countByStockStatus(matched), [matched]);
  const visible = useMemo(
    () =>
      matched.filter(
        (tire) => status === "ALL" || getStockStatus(tire) === status,
      ),
    [matched, status],
  );
  const sortComparators = useMemo(
    () =>
      buildStockComparators((tire) =>
        getTireCycle(tire, recordById.get(tire.id)),
      ),
    [recordById],
  );
  const table = useClientTable<TireAsset, StockSortKey>({
    data: visible,
    initialLimit: PAGE_SIZE,
    initialSortKey: "entryDate",
    initialSortDirection: "desc",
    sortComparators,
  });

  return {
    status,
    setStatus,
    brand,
    setBrand,
    brands,
    search,
    setSearch,
    counts,
    table,
  };
}
