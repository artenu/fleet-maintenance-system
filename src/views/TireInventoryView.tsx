// src/views/TireInventoryView.tsx
import { useState } from "react";
import { useTireInventory } from "@/hooks/inventory";
import type { TireInventoryViewProps } from "@/types/TireInventoryView/TireInventoryViewTypes";
import { Container, PageHeader } from "@/components/layout";
import { Button, Tabs, type TabItem } from "@/components/common";
import { PurchaseNeedPanel, PurchaseOrdersPanel } from "@/components/sparepart";
import {
  TireInventoryStats,
  TireInventoryTable,
  TireSaleRequestModal,
} from "@/components/tireInventory";
import {
  TireLifecycleDetailModal,
  TireDisposalModal,
} from "@/components/tireLifecycle";
import { usePurchaseGroup } from "@/hooks/sparepart";
import type { StockTab } from "@/types/SparepartView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { Warehouse, PlusCircle } from "lucide-react";

export default function TireInventoryView({
  truckList,
  warehouseTires,
  onReceiveNewTire,
  initialRetreadFilter = "ALL",
  lifecycleRecords = [],
  onDisposeTire,
  onReturnFromRetread,
  isApi = false,
  notify,
}: TireInventoryViewProps) {
  const {
    searchTerm,
    setSearchTerm,
    retreadFilter,
    setRetreadFilter,
    selectedBrand,
    setSelectedBrand,
    brandList,
    filteredTires,
    canViewFinancials,
    permissions,
    metrics,
  } = useTireInventory({ truckList, warehouseTires, initialRetreadFilter });

  const [selectedLifecycleId, setSelectedLifecycleId] = useState<string | null>(
    null,
  );
  const [disposalTargetId, setDisposalTargetId] = useState<string | null>(null);

  const [saleTire, setSaleTire] = useState<TireAsset | null>(null);

  // Data BE: ban baru masuk lewat PO, jadi pembelian ban ada di halaman ini (kecuali Area Afkir)
  const isApiScrapArea = isApi && initialRetreadFilter === "AFKIR";
  const canPurchase =
    isApi && !isApiScrapArea && permissions.canViewPurchaseOrders;
  const purchase = usePurchaseGroup("TIRE", { enabled: canPurchase });
  const [tab, setTab] = useState<StockTab>("stock");
  const tabs: TabItem<StockTab>[] = [
    { id: "stock", label: `Stok ban (${metrics.totalWarehouseTires})` },
    { id: "need", label: `Perlu dibeli (${purchase.needRows.length})` },
    {
      id: "orders",
      label: `PO ban (${purchase.waitingCount} menunggu barang)`,
    },
  ];

  const selectedLifecycleRecord =
    lifecycleRecords.find((r) => r.tireId === selectedLifecycleId) || null;
  const disposalRecord =
    lifecycleRecords.find((r) => r.tireId === disposalTargetId) || null;

  return (
    <Container className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. Header Halaman */}
      <PageHeader
        icon={Warehouse}
        iconBgColor="bg-blue-600 text-white shadow-blue-500/20"
        title="Master Stok & Gudang Ban Pool"
        subtitle="Kelola stok ban baru (R0), hasil vulkanisir standby, dan inventaris siap pasang/rotasi"
        badge="Pool Cakung Standby"
        badgeColor="bg-blue-100 text-blue-700"
        actions={
          permissions.canReceiveTires && tab === "stock" && !isApiScrapArea ? (
            <Button
              variant="danger"
              onClick={canPurchase ? () => setTab("orders") : onReceiveNewTire}
              icon={PlusCircle}>
              Terima Ban Baru
            </Button>
          ) : undefined
        }
      />

      {canPurchase && <Tabs items={tabs} activeId={tab} onChange={setTab} />}

      {/* 2. Stok: kartu KPI & tabel gudang */}
      {tab === "stock" && (
        <>
          <TireInventoryStats metrics={metrics} truckCount={truckList.length} />
          <TireInventoryTable
            filteredTires={filteredTires}
            totalWarehouseTires={metrics.totalWarehouseTires}
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
            retreadFilter={retreadFilter}
            onRetreadFilterChange={setRetreadFilter}
            selectedBrand={selectedBrand}
            onSelectedBrandChange={setSelectedBrand}
            brandList={brandList}
            canViewFinancials={canViewFinancials}
            lifecycleRecords={lifecycleRecords}
            onSelectLifecycle={(rec) => setSelectedLifecycleId(rec.tireId)}
            onOpenDisposal={(rec) => setDisposalTargetId(rec.tireId)}
            onReturnFromRetread={onReturnFromRetread}
            onRequestSale={
              isApi && permissions.canRequestTireSale ? setSaleTire : undefined
            }
          />
        </>
      )}

      {/* 3. Pembelian ban: usulan & PO (ban baru, vulkanisir, terima barang) */}
      {tab === "need" && <PurchaseNeedPanel group="TIRE" notify={notify} />}
      {tab === "orders" && <PurchaseOrdersPanel group="TIRE" notify={notify} />}

      {/* 4. Modal Paspor Timeline & Penetapan Status Akhir Terintegrasi */}
      <TireLifecycleDetailModal
        isOpen={Boolean(selectedLifecycleRecord)}
        onClose={() => setSelectedLifecycleId(null)}
        record={selectedLifecycleRecord}
        canViewFinancials={canViewFinancials}
        onOpenDisposalModal={(rec) => setDisposalTargetId(rec.tireId)}
      />

      {onDisposeTire && (
        <TireDisposalModal
          isOpen={Boolean(disposalRecord)}
          onClose={() => setDisposalTargetId(null)}
          record={disposalRecord}
          canViewFinancials={canViewFinancials}
          onConfirmDisposal={onDisposeTire}
        />
      )}
      {saleTire && (
        <TireSaleRequestModal
          tire={saleTire}
          notify={notify}
          onClose={() => setSaleTire(null)}
        />
      )}
    </Container>
  );
}
