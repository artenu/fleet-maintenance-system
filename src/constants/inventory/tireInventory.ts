// src/constants/tireInventory/tireInventoryTableConstants.ts
import type {
  InventorySortKey,
  InventoryTableColumn,
} from "@/types/TireInventoryView";
import type { TireAsset } from "@/types/TireManagement/tires";

export const INVENTORY_TABLE_COLUMNS: InventoryTableColumn[] = [
  { key: "serial", label: "Nomor Seri (DOT)", sortable: true },
  { key: "brand", label: "Merk & Tipe", sortable: true },
  { key: "size", label: "Ukuran", sortable: false },
  { key: "casing", label: "Siklus Casing", sortable: true },
  { key: "condition", label: "Kondisi Fisik", sortable: true },
  { key: "location", label: "Status Lokasi", sortable: true },
  { key: "entryDate", label: "Tanggal Masuk", sortable: true },
  {
    key: "price",
    label: "Harga Beli",
    sortable: true,
    className: "text-right",
    financialOnly: true,
  },
  {
    key: "actions",
    label: "Aksi Gudang",
    sortable: false,
    className: "text-right",
  },
];

export const INVENTORY_SORT_COMPARATORS: Record<
  InventorySortKey,
  (a: TireAsset, b: TireAsset) => number
> = {
  serial: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
  brand: (a, b) => a.brand.localeCompare(b.brand),
  casing: (a, b) => a.retreadStatus.localeCompare(b.retreadStatus),
  condition: (a, b) => a.lastInspectionPercent - b.lastInspectionPercent,
  location: (a, b) => a.currentPosition.localeCompare(b.currentPosition),
  entryDate: (a, b) =>
    (a.warehouseEntryDate || a.lastInspectionDate || "").localeCompare(
      b.warehouseEntryDate || b.lastInspectionDate || "",
    ),
  price: (a, b) => (a.purchasePrice ?? 0) - (b.purchasePrice ?? 0),
};
