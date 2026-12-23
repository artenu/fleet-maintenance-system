// src/utils/sparepart/orderGroup.ts
// Satu PO hanya untuk satu kelompok: ban (ban baru & vulkanisir) atau sparepart
import type { InventoryItemDto, PurchaseOrderDto } from "@/types/apiDtos";
import type { ItemGroup, OrderGroupFilter } from "@/types/SparepartView";

export const itemGroupOf = (item: Pick<InventoryItemDto, "kind">): ItemGroup =>
  item.kind === "PART" ? "PART" : "TIRE";

export const itemInGroup = (item: Pick<InventoryItemDto, "kind">, group: OrderGroupFilter): boolean =>
  group === "ALL" || itemGroupOf(item) === group;

/** PO lama yang masih campur muncul di kedua kelompok */
export const orderInGroup = (order: PurchaseOrderDto, group: OrderGroupFilter): boolean =>
  group === "ALL" || order.items.some((line) => itemInGroup(line.item, group));

/** Jenis barang yang boleh ditambah dari halaman gudang: Gudang Ban hanya jenis ban, sisanya lewat Stok Sparepart */
export const KINDS_OF_GROUP: Record<ItemGroup, InventoryItemDto["kind"][]> = {
  TIRE: ["TIRE"],
  PART: ["PART"],
};
