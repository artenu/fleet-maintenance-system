// src/types/TireInventoryView/stockTableTypes.ts
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";

/** Kelompok ban di Stok & Gudang Ban */
export type StockStatus = "READY" | "RETREAD" | "AFKIR";
export type StockFilter = StockStatus | "ALL";
export type StockSortKey =
  "serial" | "cycle" | "condition" | "entryDate" | "price";

/** Alur ban afkir: perlu diputuskan ➔ menunggu Finance ➔ selesai */
export type ScrapStatus = "DECIDE" | "WAITING_FINANCE" | "DONE";
export type ScrapFilter = ScrapStatus | "ALL";
export type ScrapSortKey = "serial" | "markedDate" | "distance";

export interface ScrapTireRow {
  record: TireLifecycleRecord;
  status: ScrapStatus;
  cycle: string;
  reason: string;
  markedDate: string | null;
  origin: string | null;
}

/** Aksi per ban; aksi yang tidak diizinkan untuk role ini tidak diisi */
export interface TireRowActions {
  onOpenDetail: (tireId: string) => void;
  onRequestSale?: (tireId: string) => void;
  onSetFinalStatus?: (tireId: string) => void;
  onFinishRetread?: (tireId: string) => void;
}
