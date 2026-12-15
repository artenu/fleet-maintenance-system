// Jenis layanan supplier & kaitannya dengan jenis barang di PO (sama dengan BE supplier-rules.ts)
import type { InventoryItemKind, SupplierCategoryDto, SupplierDto } from "@/types/apiDtos";

export const SUPPLIER_CATEGORIES: SupplierCategoryDto[] = ["TIRE", "RETREAD", "PART"];

export const SUPPLIER_CATEGORY_LABEL: Record<SupplierCategoryDto, string> = {
  TIRE: "Ban baru",
  RETREAD: "Vulkanisir",
  PART: "Sparepart",
};

const CATEGORY_OF_KIND: Record<InventoryItemKind, SupplierCategoryDto> = {
  TIRE: "TIRE",
  SERVICE: "RETREAD",
  PART: "PART",
};

/** Jenis layanan yang dibutuhkan oleh sekumpulan barang, tanpa dobel */
export function categoriesOfKinds(kinds: InventoryItemKind[]): SupplierCategoryDto[] {
  const needed = new Set(kinds.map((kind) => CATEGORY_OF_KIND[kind]));
  return SUPPLIER_CATEGORIES.filter((category) => needed.has(category));
}

type SupplierServices = Pick<SupplierDto, "categories">;

/** Jenis layanan yang dibutuhkan tetapi tidak dijual supplier ini */
export const missingCategories = (supplier: SupplierServices, needed: SupplierCategoryDto[]): SupplierCategoryDto[] =>
  needed.filter((category) => !supplier.categories.includes(category));

export const describeCategories = (categories: SupplierCategoryDto[]): string =>
  categories.map((category) => SUPPLIER_CATEGORY_LABEL[category]).join(" · ");
