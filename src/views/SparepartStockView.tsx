// src/views/SparepartStockView.tsx
import { useMemo, useState } from "react";
import { ClipboardList, PackageMinus } from "lucide-react";
import { Container } from "@/components/layout";
import {
  Button,
  DataStatus,
  FilterChips,
  SearchInput,
  Tabs,
  type FilterChipItem,
  type TabItem,
} from "@/components/common";
import {
  AdjustStockModal,
  IssueStockModal,
  ItemDetailModal,
  PageIntro,
  PurchaseNeedPanel,
  PurchaseOrdersPanel,
  PurchaseRequestsPanel,
  StockTable,
} from "@/components/sparepart";
import { usePermissions, useWarehouseDecision } from "@/hooks/auth";
import {
  useInventoryCategoriesQuery,
  useInventoryItemsQuery,
} from "@/hooks/queries";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { Notify, StockTab } from "@/types/SparepartView";
import { filterStockItems, isPart } from "@/utils/sparepart";

type StockModal = "issue" | "adjust" | null;

/** Stok Sparepart (gudang): stok & kartu stok, perlu dibeli, PO tanpa harga, barang masuk dari DO */
export default function SparepartStockView({ notify }: { notify: Notify }) {
  const permissions = usePermissions();
  const canManage = permissions.canManageSparepartStock;
  const { canDecide, headNames } = useWarehouseDecision();
  const showPrices = permissions.canViewPurchasing;
  const items = useInventoryItemsQuery();
  const categories = useInventoryCategoriesQuery();
  const { needRows, waitingCount, requestActionCount } = usePurchaseGroup("PART", { enabled: permissions.canViewPurchaseOrders });

  const [tab, setTab] = useState<StockTab>("stock");
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [modal, setModal] = useState<StockModal>(null);

  // ban & vulkanisir punya halaman sendiri: Stok & Gudang Ban
  const allItems = useMemo(() => (items.data ?? []).filter(isPart), [items.data]);
  const visibleItems = useMemo(() => filterStockItems(allItems, search, stockFilter), [allItems, search, stockFilter]);
  const lowCount = allItems.filter((item) => item.stockStatus !== "OK").length;
  const outCount = allItems.filter((item) => item.stockStatus === "OUT_OF_STOCK").length;
  const tabs: TabItem<StockTab>[] = [
    { id: "stock", label: "Stok", counts: [{ value: allItems.length, title: "barang" }] },
    ...(permissions.canViewPurchaseOrders
      ? [
          { id: "need" as const, label: "Perlu dibeli", counts: [{ value: needRows.length, title: "barang", variant: "warning" as const }] },
          { id: "requests" as const, label: "Permintaan", counts: [{ value: requestActionCount, title: "perlu tindakan", variant: "danger" as const }] },
          { id: "orders" as const, label: "Purchase order", counts: [{ value: waitingCount, title: "menunggu barang", variant: "info" as const }] },
        ]
      : []),
  ];

  const stockChips: FilterChipItem<string>[] = [
    { id: "ALL", label: "Semua", count: allItems.length },
    { id: "LOW", label: "Habis & menipis", count: lowCount, dotClassName: "bg-red-500" },
    ...(categories.data ?? [])
      .map((category) => ({
        id: category.id,
        label: category.name,
        count: allItems.filter((item) => item.category.id === category.id).length,
      }))
      .filter((chip) => chip.count > 0),
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro
        title="Stok Sparepart"
        actions={
          canManage && (
            <>
              <Button
                variant="outline"
                icon={ClipboardList}
                disabled={!canDecide}
                title={canDecide ? undefined : `Hanya Kepala Gudang (${headNames})`}
                onClick={() => setModal("adjust")}>
                Stok opname
              </Button>
              <Button variant="primary" icon={PackageMinus} onClick={() => setModal("issue")}>
                Barang keluar
              </Button>
            </>
          )
        }>
        <strong className="text-slate-900">{allItems.length} barang</strong>:{" "}
        {outCount > 0 ? <strong className="text-red-700">{outCount} habis</strong> : "0 habis"},{" "}
        {lowCount - outCount} menipis. Barang masuk dicatat dari PO yang sudah disetujui Finance.
      </PageIntro>

      <Tabs items={tabs} activeId={tab} onChange={setTab} />

      {tab === "stock" && (
        <>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, kode, atau part number…"
            className="max-w-[380px]"
          />
          <DataStatus isLoading={items.isLoading} error={items.error} onRetry={() => void items.refetch()} />
        </>
      )}
      {tab === "stock" && items.data && (
        <>
          <FilterChips items={stockChips} activeId={stockFilter} onChange={setStockFilter} />
          <StockTable items={visibleItems} showPrices={showPrices} onSelect={(item) => setSelectedItemId(item.id)} />
        </>
      )}

      {tab === "need" && <PurchaseNeedPanel group="PART" notify={notify} />}
      {tab === "requests" && <PurchaseRequestsPanel group="PART" notify={notify} />}
      {tab === "orders" && <PurchaseOrdersPanel group="PART" notify={notify} />}

      {selectedItemId && (
        <ItemDetailModal
          key={selectedItemId}
          item={allItems.find((item) => item.id === selectedItemId) ?? null}
          showPrices={showPrices}
          canEditMinimum={canManage}
          notify={notify}
          onClose={() => setSelectedItemId(null)}
        />
      )}
      {modal === "issue" && <IssueStockModal items={allItems} notify={notify} onClose={() => setModal(null)} />}
      {modal === "adjust" && <AdjustStockModal items={allItems} notify={notify} onClose={() => setModal(null)} />}
    </Container>
  );
}
