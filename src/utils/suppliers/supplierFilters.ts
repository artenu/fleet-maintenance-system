import type { SupplierDto } from "@/types/apiDtos";
import type { SupplierFilter } from "@/types/SuppliersView";

/** "Semua" dan jenis layanan hanya berisi supplier aktif */
export function supplierMatches(supplier: SupplierDto, filter: SupplierFilter): boolean {
  if (filter === "INACTIVE") {
    return !supplier.isActive;
  }
  return supplier.isActive && (filter === "ALL" || supplier.categories.includes(filter));
}

export function filterSuppliers(suppliers: SupplierDto[], search: string, filter: SupplierFilter): SupplierDto[] {
  const keyword = search.trim().toLowerCase();
  return suppliers.filter(
    (supplier) =>
      supplierMatches(supplier, filter) &&
      [supplier.name, supplier.contactName, supplier.phone].some((text) => text?.toLowerCase().includes(keyword)),
  );
}
