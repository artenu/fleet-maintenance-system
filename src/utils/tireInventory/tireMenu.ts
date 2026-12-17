// src/utils/tireInventory/tireMenu.ts
import type { ActionMenuItem } from "@/types/components/common/commonTypes";
import type { TireRowActions } from "@/types/TireInventoryView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { getStockStatus } from "./stockStatus";

/** Boleh diajukan jual: ban afkir yang belum diajukan dan belum punya status akhir */
export function canRequestSale(tire: TireAsset): boolean {
  return (
    getStockStatus(tire) === "AFKIR" &&
    !tire.saleRequestedAt &&
    !tire.finalDisposition
  );
}

/** Isi menu ⋯ per ban sesuai status ban dan hak akses role */
export function buildTireMenuItems(
  tire: TireAsset,
  actions: TireRowActions,
): ActionMenuItem[] {
  const { onOpenDetail, onRequestSale, onSetFinalStatus, onFinishRetread } =
    actions;
  const status = getStockStatus(tire);
  const items: ActionMenuItem[] = [
    { label: "Lihat riwayat ban", onSelect: () => onOpenDetail(tire.id) },
  ];
  if (status === "RETREAD" && onFinishRetread) {
    items.push({
      label: "Selesai vulkanisir",
      onSelect: () => onFinishRetread(tire.id),
    });
  }
  if (onRequestSale && canRequestSale(tire)) {
    items.push({
      label: "Ajukan jual ke Finance",
      onSelect: () => onRequestSale(tire.id),
    });
  }
  if (status === "AFKIR" && onSetFinalStatus && !tire.finalDisposition) {
    items.push({
      label: "Tetapkan status akhir",
      tone: "danger",
      onSelect: () => onSetFinalStatus(tire.id),
    });
  }
  return items;
}
