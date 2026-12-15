// src/types/SuppliersView.ts
import type { SupplierCategoryDto } from "@/types/apiDtos";

/** Filter daftar: jenis layanan, atau yang sudah dinonaktifkan */
export type SupplierFilter = "ALL" | SupplierCategoryDto | "INACTIVE";

export interface SupplierFormValues {
  name: string;
  categories: SupplierCategoryDto[];
  contactName: string;
  phone: string;
  address: string;
  notes: string;
  /** Teks: kosong = belum disepakati, "0" = tunai / COD */
  paymentTermDays: string;
  taxNumber: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}

export type SupplierFormErrors = Partial<Record<keyof SupplierFormValues, string>>;
