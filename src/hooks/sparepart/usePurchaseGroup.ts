// src/hooks/sparepart/usePurchaseGroup.ts
// Barang, usulan beli & PO satu kelompok (ban atau sparepart) untuk halaman gudang
import { useMemo } from "react";
import { useInventoryItemsQuery, usePurchaseOrdersQuery, usePurchaseSuggestionsQuery } from "@/hooks/queries";
import type { ItemGroup } from "@/types/SparepartView";
import { itemInGroup, orderInGroup, orderMatches } from "@/utils/sparepart";

export function usePurchaseGroup(group: ItemGroup, { enabled = true }: { enabled?: boolean } = {}) {
  const itemsQuery = useInventoryItemsQuery({ enabled });
  const suggestionsQuery = usePurchaseSuggestionsQuery({ enabled });
  const ordersQuery = usePurchaseOrdersQuery({ enabled });

  const items = useMemo(
    () => (itemsQuery.data ?? []).filter((item) => itemInGroup(item, group)),
    [itemsQuery.data, group],
  );
  const needRows = useMemo(
    () => (suggestionsQuery.data ?? []).filter((row) => itemInGroup(row.item, group)),
    [suggestionsQuery.data, group],
  );
  const orders = useMemo(
    () => (ordersQuery.data ?? []).filter((order) => orderInGroup(order, group)),
    [ordersQuery.data, group],
  );
  const waitingCount = orders.filter((order) => orderMatches(order, "WAITING")).length;

  return { items, needRows, orders, waitingCount, itemsQuery, suggestionsQuery, ordersQuery };
}
