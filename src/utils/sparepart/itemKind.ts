// src/utils/sparepart/itemKind.ts
// Jenis barang di PO: sparepart (stok per jumlah), ban (per nomor seri), jasa vulkanisir (per ban)
import type { InventoryItemDto, InventoryItemKind, PurchaseOrderLineDto } from "@/types/apiDtos";

export const ITEM_KIND_LABEL: Record<InventoryItemKind, string> = {
  PART: "Sparepart",
  TIRE: "Ban",
  SERVICE: "Jasa",
};

export const isPart = (item: Pick<InventoryItemDto, "kind">): boolean => item.kind === "PART";

/** Ban & jasa dibeli per buah; sparepart boleh pecahan (liter, kg) */
export const allowsDecimals = (item: Pick<InventoryItemDto, "kind"> | undefined): boolean => !item || item.kind === "PART";

/** Keterangan barang di pilihan draft PO */
export function itemOptionHint(item: InventoryItemDto, stockLabel: string): string {
  if (item.kind === "SERVICE") {
    return "Jasa · pilih ban yang dikirim ke vendor";
  }
  if (item.kind === "TIRE") {
    return `Ban ${item.tireSize ?? ""} · ${item.stockQuantity} siap pakai di gudang`;
  }
  return `Stok ${stockLabel}`;
}

/** Ban yang masih di vendor vulkanisir pada satu baris PO */
export const tiresAwaitingReturn = (line: PurchaseOrderLineDto) => line.tires.filter((tire) => tire.returnedAt === null);
