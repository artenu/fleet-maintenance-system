// Isi form supplier <-> payload BE, dan pemeriksaan sebelum dikirim
import type { CreateSupplierDto, SupplierDto } from "@/types/apiDtos";
import type { SupplierFormErrors, SupplierFormValues } from "@/types/SuppliersView";

const MAX_TERM_DAYS = 365;

export const EMPTY_SUPPLIER_FORM: SupplierFormValues = {
  name: "",
  categories: [],
  contactName: "",
  phone: "",
  address: "",
  notes: "",
  paymentTermDays: "",
  taxNumber: "",
  bankName: "",
  bankAccountNumber: "",
  bankAccountHolder: "",
};

export function toSupplierForm(supplier: SupplierDto): SupplierFormValues {
  return {
    name: supplier.name,
    categories: supplier.categories,
    contactName: supplier.contactName ?? "",
    phone: supplier.phone ?? "",
    address: supplier.address ?? "",
    notes: supplier.notes ?? "",
    paymentTermDays: supplier.paymentTermDays?.toString() ?? "",
    taxNumber: supplier.taxNumber ?? "",
    bankName: supplier.bankName ?? "",
    bankAccountNumber: supplier.bankAccountNumber ?? "",
    bankAccountHolder: supplier.bankAccountHolder ?? "",
  };
}

const digitsOnly = (value: string): string => value.replace(/[\s.-]/g, "");

function termError(value: string): string | undefined {
  const text = value.trim();
  const isValid = text === "" || (/^\d+$/.test(text) && Number(text) <= MAX_TERM_DAYS);
  return isValid ? undefined : `Isi 0 sampai ${MAX_TERM_DAYS} hari`;
}

const taxNumberError = (value: string): string | undefined =>
  /^(\d{15,16})?$/.test(digitsOnly(value)) ? undefined : "NPWP harus 15 atau 16 digit";

const accountNumberError = (value: string): string | undefined =>
  /^(\d{5,30})?$/.test(digitsOnly(value)) ? undefined : "Nomor rekening berisi 5 sampai 30 angka";

/** Rekening harus lengkap (bank, nomor, atas nama) atau kosong semua */
function incompleteBankErrors(form: SupplierFormValues): SupplierFormErrors {
  const keys = ["bankName", "bankAccountNumber", "bankAccountHolder"] as const;
  const empty = keys.filter((key) => !form[key].trim());
  if (empty.length === 0 || empty.length === keys.length) {
    return {};
  }
  return Object.fromEntries(empty.map((key) => [key, "Lengkapi data rekening"]));
}

/** Kesalahan data pembayaran (hanya diperiksa untuk Finance & Admin) */
export function paymentErrors(form: SupplierFormValues): SupplierFormErrors {
  const errors: SupplierFormErrors = {
    ...incompleteBankErrors(form),
    paymentTermDays: termError(form.paymentTermDays),
    taxNumber: taxNumberError(form.taxNumber),
  };
  const accountError = accountNumberError(form.bankAccountNumber);
  return accountError ? { ...errors, bankAccountNumber: accountError } : errors;
}

export const hasErrors = (errors: SupplierFormErrors): boolean => Object.values(errors).some(Boolean);

const toPaymentPayload = (form: SupplierFormValues) => ({
  paymentTermDays: form.paymentTermDays.trim() === "" ? null : Number(form.paymentTermDays),
  taxNumber: digitsOnly(form.taxNumber),
  bankName: form.bankName.trim(),
  bankAccountNumber: digitsOnly(form.bankAccountNumber),
  bankAccountHolder: form.bankAccountHolder.trim(),
});

/** Gudang tidak mengirim data pembayaran sama sekali; BE menolaknya */
export function toSupplierPayload(form: SupplierFormValues, withPayment: boolean): CreateSupplierDto {
  return {
    name: form.name.trim(),
    categories: form.categories,
    contactName: form.contactName.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    notes: form.notes.trim(),
    ...(withPayment ? toPaymentPayload(form) : {}),
  };
}
