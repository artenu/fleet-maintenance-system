// src/utils/tireInventory/stockStatus.ts
import { STOCK_STATUS_STYLES } from "@/constants/tireInventory";
import type {
  StockFilter,
  StockSortKey,
  StockStatus,
} from "@/types/TireInventoryView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { formatDayMonthYear } from "@/utils/dateLabels";
import { calculateTireExpiryInfo, getRetreadStage } from "@/utils/tireManagement";
import { isAfkirTire } from "@/utils/tireManagement/warehouseTires";

export function getStockStatus(tire: TireAsset): StockStatus {
  if (isAfkirTire(tire)) {
    return "AFKIR";
  }
  return tire.currentPosition === "VULKANISIR" ? "RETREAD" : "READY";
}

export function countByStockStatus(
  tires: TireAsset[],
): Record<StockFilter, number> {
  const counts: Record<StockFilter, number> = {
    READY: 0,
    RETREAD: 0,
    AFKIR: 0,
    ALL: tires.length,
  };
  tires.forEach((tire) => {
    counts[getStockStatus(tire)] += 1;
  });
  return counts;
}

export interface StatusText {
  label: string;
  detail?: string;
  dotClassName: string;
}

export function getStockStatusText(tire: TireAsset): StatusText {
  const status = getStockStatus(tire);
  const { label, dotClassName } = STOCK_STATUS_STYLES[status];
  if (status === "RETREAD") {
    return { ...getRetreadStage(tire), dotClassName };
  }
  if (status === "AFKIR") {
    const detail = tire.saleRequestedAt
      ? "Menunggu Finance"
      : "Belum diajukan jual";
    return { label, detail, dotClassName };
  }
  return { label, dotClassName };
}

export function getEntryDate(tire: TireAsset): string {
  return tire.warehouseEntryDate || tire.lastInspectionDate || "";
}

export interface ExpiryText {
  text: string;
  className: string;
}

/** "Exp 5 Okt 2031"; oranye jika hampir habis, merah jika sudah lewat (hanya ban siap pakai) */
export function getExpiryText(tire: TireAsset): ExpiryText | null {
  const expiry = calculateTireExpiryInfo(tire);
  if (getStockStatus(tire) !== "READY" || !expiry.expiryDate) {
    return null;
  }
  const text = `Exp ${formatDayMonthYear(expiry.expiryDate)}`;
  if (expiry.isExpired) {
    return { text: `${text} · lewat`, className: "font-bold text-red-700" };
  }
  if (expiry.isExpiringSoon) {
    return {
      text: `${text} · ${expiry.daysRemaining} hari lagi`,
      className: "font-bold text-amber-700",
    };
  }
  return { text, className: "text-slate-500" };
}

/** Pembanding urutan kolom; siklus memakai nilai yang tampil di tabel (termasuk ban afkir) */
export function buildStockComparators(
  getCycle: (tire: TireAsset) => string,
): Record<StockSortKey, (a: TireAsset, b: TireAsset) => number> {
  return {
    serial: (a, b) => a.serialNumber.localeCompare(b.serialNumber),
    cycle: (a, b) => getCycle(a).localeCompare(getCycle(b)),
    condition: (a, b) => a.lastInspectionPercent - b.lastInspectionPercent,
    entryDate: (a, b) => getEntryDate(a).localeCompare(getEntryDate(b)),
    price: (a, b) => (a.purchasePrice ?? 0) - (b.purchasePrice ?? 0),
  };
}
