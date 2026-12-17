// src/constants/tireInventory/stockTableConstants.ts
import type {
  ScrapStatus,
  StockStatus,
} from "@/types/TireInventoryView/stockTableTypes";

interface StatusStyle {
  label: string;
  dotClassName: string;
}

export const STOCK_STATUS_STYLES: Record<StockStatus, StatusStyle> = {
  READY: { label: "Siap pakai", dotClassName: "bg-emerald-600" },
  RETREAD: { label: "Vulkanisir", dotClassName: "bg-amber-600" },
  AFKIR: { label: "Afkir", dotClassName: "bg-red-600" },
};

export const SCRAP_STATUS_STYLES: Record<ScrapStatus, StatusStyle> = {
  DECIDE: { label: "Perlu diputuskan", dotClassName: "bg-red-600" },
  WAITING_FINANCE: {
    label: "Menunggu Finance",
    dotClassName: "bg-amber-600",
  },
  DONE: { label: "Selesai", dotClassName: "bg-slate-400" },
};

/** Ban afkir yang belum diputuskan lebih lama dari ini ditandai oranye */
export const SCRAP_WAITING_WARNING_DAYS = 30;
