// src/components/sparepart/ItemDetailModal.tsx
import { useState } from "react";
import { Button, FactCard, Modal, Tabs, type TabItem } from "@/components/common";
import { NumberInput } from "@/components/forms";
import { useUpdateMinimumStockMutation } from "@/hooks/mutations";
import type { InventoryItemDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { STOCK_STATUS, formatPacks, formatQty, formatRupiah } from "@/utils/sparepart";
import PriceHistoryPanel from "./PriceHistoryPanel";
import StockCardList from "./StockCardList";

type DetailTab = "card" | "prices";

interface ItemDetailModalProps {
  item: InventoryItemDto | null;
  showPrices: boolean;
  canEditMinimum: boolean;
  initialTab?: DetailTab;
  notify: Notify;
  onClose: () => void;
}

/** Detail barang: Kartu stok (semua) dan Harga (Finance) */
export default function ItemDetailModal({
  item,
  showPrices,
  canEditMinimum,
  initialTab = "card",
  notify,
  onClose,
}: ItemDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>(showPrices ? initialTab : "card");
  const [minimum, setMinimum] = useState<number | null>(null);
  const updateMinimum = useUpdateMinimumStockMutation();

  if (!item) {
    return null;
  }

  const tabs: TabItem<DetailTab>[] = [
    { id: "card", label: "Kartu stok" },
    ...(showPrices ? [{ id: "prices" as const, label: "Harga" }] : []),
  ];

  const saveMinimum = () => {
    if (minimum === null) {
      return;
    }
    updateMinimum.mutate(
      { itemId: item.id, minimumStock: minimum },
      {
        onSuccess: () => {
          notify("success", `Stok minimum ${item.name} disimpan`);
          setMinimum(null);
        },
        onError: (error) => notify("warning", "Stok minimum gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={item.name}
      description={`${item.itemCode}${item.partNumber ? ` · PN ${item.partNumber}` : ""} · ${item.category.name}`}
      size="xl">
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <FactCard
            label="Stok"
            value={formatQty(item.stockQuantity, item.unit)}
            sub={
              item.packName
                ? formatPacks(item.stockQuantity, item.unit, item.packName, item.packSize)
                : STOCK_STATUS[item.stockStatus].label
            }
          />
          <FactCard
            label="Stok minimum"
            value={item.minimumStock > 0 ? formatQty(item.minimumStock, item.unit) : "Belum diatur"}
            sub="Di bawah ini masuk Perlu dibeli">
            {canEditMinimum && minimum === null && (
              <Button variant="ghost" size="sm" className="self-start px-0!" onClick={() => setMinimum(item.minimumStock)}>
                Ubah
              </Button>
            )}
          </FactCard>
          <FactCard
            label={showPrices ? "Nilai stok" : "Lokasi"}
            value={showPrices ? formatRupiah(item.stockValue) : (item.storageLocation ?? "-")}
            sub={showPrices ? `Rata-rata ${formatRupiah(item.averageCost)} / ${formatQty(1, item.unit).replace(/^1 /, "")}` : undefined}
          />
        </div>

        {minimum !== null && (
          <div className="flex items-end gap-3 rounded-xl border border-slate-200 p-4">
            <NumberInput
              label="Stok minimum baru"
              suffixText={formatQty(0, item.unit).replace(/^0 /, "")}
              allowDecimals
              value={minimum}
              onChange={setMinimum}
              className="max-w-48"
            />
            <Button variant="outline" onClick={() => setMinimum(null)}>
              Batal
            </Button>
            <Button variant="primary" isLoading={updateMinimum.isPending} onClick={saveMinimum}>
              Simpan
            </Button>
          </div>
        )}

        <Tabs items={tabs} activeId={tab} onChange={setTab} />
        {tab === "card" && <StockCardList item={item} showPrices={showPrices} />}
        {tab === "prices" && showPrices && <PriceHistoryPanel item={item} notify={notify} />}
      </div>
    </Modal>
  );
}
