// src/components/sparepart/PurchaseOrdersPanel.tsx
import { useMemo, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { PurchaseOrderDto } from "@/types/apiDtos";
import type { ItemGroup, Notify, OrderFilter } from "@/types/SparepartView";
import { filterOrders, orderMatches } from "@/utils/sparepart";
import DraftOrderModal from "./DraftOrderModal";
import PurchaseOrderTable from "./PurchaseOrderTable";
import ReceiveGoodsModal from "./ReceiveGoodsModal";
import WarehouseOrderModal from "./WarehouseOrderModal";

interface PurchaseOrdersPanelProps {
  group: ItemGroup;
  notify: Notify;
}

const ORDER_CHIPS: Array<{ id: OrderFilter; label: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "REVIEW", label: "Draft & persetujuan" },
  { id: "WAITING", label: "Menunggu barang" },
  { id: "LATE", label: "Terlambat dikirim" },
  { id: "DONE", label: "Selesai" },
];

const NEW_ORDER_LABEL: Record<ItemGroup, string> = {
  PART: "Draft PO baru",
  TIRE: "Draft PO ban baru",
};

/** Tab PO gudang (tanpa harga) untuk satu kelompok barang: draft, ajukan, terima barang */
export default function PurchaseOrdersPanel({ group, notify }: PurchaseOrdersPanelProps) {
  const { canManageSparepartStock: canManage } = usePermissions();
  const { items, orders, ordersQuery } = usePurchaseGroup(group);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OrderFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [receiveOrder, setReceiveOrder] = useState<PurchaseOrderDto | null>(null);
  const [isDrafting, setIsDrafting] = useState(false);

  const visibleOrders = useMemo(() => filterOrders(orders, search, filter), [orders, search, filter]);
  const chips: FilterChipItem<OrderFilter>[] = ORDER_CHIPS.map((chip) => ({
    ...chip,
    count: orders.filter((order) => orderMatches(order, chip.id)).length,
    dotClassName: chip.id === "LATE" ? "bg-red-500" : undefined,
  }));

  return (
    <>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Cari No. PO, supplier, atau barang…"
        className="max-w-[380px]"
      />
      <DataStatus
        isLoading={ordersQuery.isLoading}
        error={ordersQuery.error}
        onRetry={() => void ordersQuery.refetch()}
      />
      {ordersQuery.data && (
        <>
          <div className="flex items-center justify-between gap-4">
            <FilterChips items={chips} activeId={filter} onChange={setFilter} />
            {canManage && (
              <Button variant="primary" icon={ShoppingCart} className="shrink-0" onClick={() => setIsDrafting(true)}>
                {NEW_ORDER_LABEL[group]}
              </Button>
            )}
          </div>
          <PurchaseOrderTable
            orders={visibleOrders}
            showPrices={false}
            onSelect={(order) => setSelectedId(order.id)}
            onReceive={canManage ? setReceiveOrder : undefined}
          />
        </>
      )}
      {isDrafting && (
        <DraftOrderModal items={items} initialLines={[]} notify={notify} onClose={() => setIsDrafting(false)} />
      )}
      {selectedId && (
        <WarehouseOrderModal
          key={selectedId}
          orderId={selectedId}
          items={items}
          canManage={canManage}
          notify={notify}
          onClose={() => setSelectedId(null)}
        />
      )}
      {receiveOrder && <ReceiveGoodsModal order={receiveOrder} notify={notify} onClose={() => setReceiveOrder(null)} />}
    </>
  );
}
