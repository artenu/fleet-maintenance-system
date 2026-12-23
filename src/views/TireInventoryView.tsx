// src/views/TireInventoryView.tsx
import { useMemo, useState } from "react";
import { PlusCircle } from "lucide-react";
import { Container } from "@/components/layout";
import {
  Button,
  SimplePager,
  Tabs,
  type FilterChipItem,
  type TabItem,
} from "@/components/common";
import { PurchaseNeedPanel, PurchaseOrdersPanel, PurchaseRequestsPanel } from "@/components/sparepart";
import {
  TireActionDialogs,
  TireInventoryTable,
  TireTableToolbar,
} from "@/components/tireInventory";
import { STOCK_STATUS_STYLES } from "@/constants/tireInventory";
import { usePermissions } from "@/hooks/auth";
import { useTireActionDialogs, useTireInventory } from "@/hooks/inventory";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { StockTab } from "@/types/SparepartView";
import type {
  StockFilter,
  StockStatus,
  TireInventoryViewProps,
} from "@/types/TireInventoryView";
import { isStandbyTire } from "@/utils/tireManagement/warehouseTires";

const STOCK_STATUS_ORDER: StockStatus[] = ["READY", "RETREAD", "AFKIR"];

/** Stok & Gudang Ban — ban di gudang pool, vulkanisir, dan pembelian ban */
export default function TireInventoryView({
  truckList,
  warehouseTires,
  onReceiveNewTire,
  lifecycleRecords,
  onDisposeTire,
  onReturnFromRetread,
  isApi = false,
  notify,
}: TireInventoryViewProps) {
  const { canViewFinancials, canReceiveTires, canViewPurchaseOrders } =
    usePermissions();
  const recordById = useMemo(
    () => new Map(lifecycleRecords.map((r) => [r.tireId, r])),
    [lifecycleRecords],
  );
  const stock = useTireInventory(warehouseTires, recordById);
  const { table } = stock;
  const dialogs = useTireActionDialogs({
    recordById,
    isApi,
    onReturnFromRetread,
  });

  // Data BE: ban baru masuk lewat PO, jadi pembelian ban ada di halaman ini
  const canPurchase = isApi && canViewPurchaseOrders;
  const purchase = usePurchaseGroup("TIRE", { enabled: canPurchase });
  const [tab, setTab] = useState<StockTab>("stock");
  const tabs: TabItem<StockTab>[] = [
    { id: "stock", label: "Stok ban" },
    { id: "need", label: "Perlu dibeli", counts: [{ value: purchase.needRows.length, title: "barang", variant: "warning" }] },
    { id: "requests", label: "Permintaan", counts: [{ value: purchase.requestActionCount, title: "perlu tindakan", variant: "danger" }] },
    { id: "orders", label: "PO ban", counts: [{ value: purchase.waitingCount, title: "menunggu barang", variant: "info" }] },
  ];

  const readyTires = warehouseTires.filter(isStandbyTire);
  const newCount = readyTires.filter((t) => t.retreadStatus === "R0").length;
  const mountedCount = truckList.reduce((sum, t) => sum + t.tires.length, 0);

  const chips: FilterChipItem<StockFilter>[] = [
    ...STOCK_STATUS_ORDER.map((status) => ({
      id: status,
      count: stock.counts[status],
      ...STOCK_STATUS_STYLES[status],
    })),
    { id: "ALL", label: "Semua", count: stock.counts.ALL },
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <header className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Stok &amp; Gudang Ban
          </h1>
          <p className="text-[15px] text-slate-600">
            <strong className="text-slate-900">
              {readyTires.length} ban siap pakai
            </strong>{" "}
            di gudang: {newCount} baru dan {readyTires.length - newCount}{" "}
            vulkanisir. {mountedCount} ban lain terpasang di truk.
          </p>
        </div>
        {canReceiveTires && tab === "stock" && (
          <Button
            variant="secondary"
            onClick={canPurchase ? () => setTab("orders") : onReceiveNewTire}
            icon={PlusCircle}>
            Terima ban baru
          </Button>
        )}
      </header>

      {canPurchase && <Tabs items={tabs} activeId={tab} onChange={setTab} />}

      {tab === "stock" && (
        <>
          <TireTableToolbar
            chips={chips}
            activeChip={stock.status}
            onChipChange={stock.setStatus}
            brands={stock.brands}
            brand={stock.brand}
            onBrandChange={stock.setBrand}
            search={stock.search}
            onSearchChange={stock.setSearch}
            searchPlaceholder="Cari nomor seri, merek, ukuran…"
          />
          <TireInventoryTable
            tires={table.paginatedData}
            recordById={recordById}
            canViewFinancials={canViewFinancials}
            actions={dialogs.actions}
            getSortDirection={table.getSortDirection}
            onSort={table.toggleSort}
          />
          <SimplePager
            page={table.page}
            pageSize={table.limit}
            total={table.total}
            onPageChange={table.setPage}
            itemLabel="ban"
          />
        </>
      )}
      {tab === "need" && <PurchaseNeedPanel group="TIRE" notify={notify} />}
      {tab === "requests" && <PurchaseRequestsPanel group="TIRE" notify={notify} />}
      {tab === "orders" && <PurchaseOrdersPanel group="TIRE" notify={notify} />}

      <TireActionDialogs
        dialogs={dialogs}
        canViewFinancials={canViewFinancials}
        onDisposeTire={onDisposeTire}
        notify={notify}
      />
    </Container>
  );
}
