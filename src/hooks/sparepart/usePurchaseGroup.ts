// src/hooks/sparepart/usePurchaseGroup.ts
// Barang, usulan beli, permintaan & PO satu kelompok (ban atau sparepart) untuk halaman gudang
import { useMemo } from "react";
import {
  useInventoryItemsQuery,
  usePurchaseOrdersQuery,
  usePurchaseRequestsQuery,
  usePurchaseSuggestionsQuery,
} from "@/hooks/queries";
import type { ItemGroup } from "@/types/SparepartView";
import { itemInGroup, orderInGroup, orderMatches, requestInGroup } from "@/utils/sparepart";

export function usePurchaseGroup(group: ItemGroup, { enabled = true }: { enabled?: boolean } = {}) {
  const itemsQuery = useInventoryItemsQuery({ enabled });
  const suggestionsQuery = usePurchaseSuggestionsQuery({ enabled });
  const ordersQuery = usePurchaseOrdersQuery({ enabled });
  const requestsQuery = usePurchaseRequestsQuery({ enabled });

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
  const requests = useMemo(
    () => (requestsQuery.data ?? []).filter((request) => requestInGroup(request, group)),
    [requestsQuery.data, group],
  );
  /** Permintaan yang perlu ditindaklanjuti gudang: draft & ditolak */
  const requestActionCount = requests.filter((request) => request.status === "DRAFT" || request.status === "REJECTED").length;
  const waitingCount = orders.filter((order) => orderMatches(order, "WAITING")).length;

  return {
    items,
    needRows,
    orders,
    requests,
    waitingCount,
    requestActionCount,
    itemsQuery,
    suggestionsQuery,
    ordersQuery,
    requestsQuery,
  };
}
