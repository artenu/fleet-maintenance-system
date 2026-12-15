// Supplier yang boleh dipilih di draft PO, menurut barang yang dibeli
import type { InventoryItemKind, SupplierCategoryDto, SupplierDto } from "@/types/apiDtos";
import type { SelectOption } from "@/types/components/forms/formsTypes";
import { categoriesOfKinds, describeCategories, missingCategories } from "./categories";

interface OrderSupplierInput {
  suppliers: SupplierDto[];
  selectedId: string;
  /** Jenis barang yang sudah dipilih di PO */
  lineKinds: InventoryItemKind[];
  /** Jenis barang yang tersedia di PO ini, dipakai selama belum ada barang dipilih */
  availableKinds: InventoryItemKind[];
}

export interface OrderSupplierChoice {
  options: SelectOption[];
  /** Alasan supplier terpilih tidak bisa dipakai */
  error?: string;
}

const sellsAny = (supplier: SupplierDto, categories: SupplierCategoryDto[]): boolean =>
  missingCategories(supplier, categories).length < categories.length;

function selectedError(supplier: SupplierDto | undefined, needed: SupplierCategoryDto[]): string | undefined {
  if (!supplier) {
    return undefined;
  }
  if (!supplier.isActive) {
    return `${supplier.name} sudah nonaktif`;
  }
  const missing = missingCategories(supplier, needed);
  return missing.length > 0 ? `${supplier.name} tidak terdaftar untuk ${describeCategories(missing)}` : undefined;
}

export function orderSupplierChoice({
  suppliers,
  selectedId,
  lineKinds,
  availableKinds,
}: OrderSupplierInput): OrderSupplierChoice {
  const needed = categoriesOfKinds(lineKinds);
  const canSupply = (supplier: SupplierDto): boolean =>
    needed.length > 0
      ? missingCategories(supplier, needed).length === 0
      : sellsAny(supplier, categoriesOfKinds(availableKinds));
  const options = suppliers
    .filter((supplier) => supplier.id === selectedId || (supplier.isActive && canSupply(supplier)))
    .map((supplier) => ({
      value: supplier.id,
      label: supplier.name,
      subLabel: describeCategories(supplier.categories),
    }));
  return { options, error: selectedError(suppliers.find((supplier) => supplier.id === selectedId), needed) };
}
