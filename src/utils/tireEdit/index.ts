// src/utils/tireEdit/index.ts
// Form edit ban: nilai awal, validasi, payload (hanya field yang berubah)
import type { TireDto, UpdateTireDto } from "@/types/apiDtos";
export type EditableRetreadStatus = NonNullable<UpdateTireDto["retreadStatus"]>;

export const EDITABLE_RETREAD: EditableRetreadStatus[] = [
  "R0",
  "R1",
  "R2",
  "R3",
];

export interface TireEditValues {
  serialNumber: string;
  brandId: string;
  size: string;
  treadPattern: string;
  productionYear: number;
  purchaseDate: string;
  purchasePrice: number;
  supplierName: string;
  warehouseEntryDate: string;
  retreadStatus: EditableRetreadStatus;
  reason: string;
}

export type TireEditErrors = Partial<Record<keyof TireEditValues, string>>;

/** Ban AFKIR tidak bisa diedit (tombol Edit disembunyikan); ini hanya mempersempit tipe */
function toEditableRetread(
  status: TireDto["retreadStatus"],
): EditableRetreadStatus {
  if (status === "AFKIR") {
    return "R3";
  }
  return status;
}

export function toTireEditValues(tire: TireDto): TireEditValues {
  return {
    serialNumber: tire.serialNumber,
    brandId: tire.brand.id,
    size: tire.size ?? "",
    treadPattern: tire.treadPattern ?? "",
    productionYear: tire.productionYear ?? 0,
    purchaseDate: tire.purchaseDate ?? "",
    purchasePrice: tire.purchasePrice ? Number(tire.purchasePrice) : 0,
    supplierName: tire.supplierName ?? "",
    warehouseEntryDate: tire.warehouseEntryDate ?? "",
    retreadStatus: toEditableRetread(tire.retreadStatus),
    reason: "",
  };
}

/** Status vulkanisir / tgl masuk gudang berubah ➔ alasan wajib */
export function needsReason(
  values: TireEditValues,
  initial: TireEditValues,
): boolean {
  return (
    values.retreadStatus !== initial.retreadStatus ||
    values.warehouseEntryDate !== initial.warehouseEntryDate
  );
}

export function validateTireEdit(
  values: TireEditValues,
  initial: TireEditValues,
  today: string,
): TireEditErrors {
  const errors: TireEditErrors = {};
  if (!values.serialNumber.trim()) {
    errors.serialNumber = "Nomor seri wajib diisi";
  }
  if (values.warehouseEntryDate && values.warehouseEntryDate > today) {
    errors.warehouseEntryDate = "Tidak boleh di masa depan";
  }
  if (needsReason(values, initial) && !values.reason.trim()) {
    errors.reason = "Alasan wajib diisi";
  }
  return errors;
}

/** Hanya field yang berubah yang dikirim; harga hanya untuk Admin/Finance */
export function toUpdateTirePayload(
  values: TireEditValues,
  initial: TireEditValues,
  options: { canEditPrice: boolean; expectedUpdatedAt: string },
): UpdateTireDto {
  const payload: UpdateTireDto = {
    expectedUpdatedAt: options.expectedUpdatedAt,
  };
  const text = (
    key: "serialNumber" | "size" | "treadPattern" | "supplierName",
  ) => {
    if (values[key].trim() !== initial[key]) {
      payload[key] = values[key].trim();
    }
  };
  text("serialNumber");
  text("size");
  text("treadPattern");
  text("supplierName");
  if (values.brandId !== initial.brandId) {
    payload.brandId = values.brandId;
  }
  if (
    values.productionYear !== initial.productionYear &&
    values.productionYear > 0
  ) {
    payload.productionYear = values.productionYear;
  }
  if (values.purchaseDate !== initial.purchaseDate && values.purchaseDate) {
    payload.purchaseDate = values.purchaseDate;
  }
  if (options.canEditPrice && values.purchasePrice !== initial.purchasePrice) {
    payload.purchasePrice = `${values.purchasePrice}`;
  }
  if (
    values.warehouseEntryDate !== initial.warehouseEntryDate &&
    values.warehouseEntryDate
  ) {
    payload.warehouseEntryDate = values.warehouseEntryDate;
  }
  if (values.retreadStatus !== initial.retreadStatus) {
    payload.retreadStatus = values.retreadStatus;
  }
  if (needsReason(values, initial)) {
    payload.reason = values.reason.trim();
  }
  return payload;
}

/** Selain expectedUpdatedAt tidak ada yang dikirim ➔ tidak ada perubahan */
export function hasTireChanges(payload: UpdateTireDto): boolean {
  return Object.keys(payload).some((key) => key !== "expectedUpdatedAt");
}

export { formatTireChangeValue, toTireChangeRows } from "./tireActivity";
