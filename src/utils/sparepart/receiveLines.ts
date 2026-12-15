// src/utils/sparepart/receiveLines.ts
// Isian "Barang masuk dari PO" per baris: sparepart (jumlah), ban (nomor seri), jasa vulkanisir (ban kembali)
import type { CreateGoodsReceiptDto, PurchaseOrderLineDto } from "@/types/apiDtos";

export interface ReceiveLineState {
  quantity: number;
  /** Ban baru: satu nomor seri per ban */
  serials: string[];
  /** Jasa vulkanisir: ban yang kembali */
  tireIds: string[];
  /** Jasa vulkanisir: ban yang ditolak vendor ➔ alasannya */
  rejected: Record<string, string>;
}

/** Hasil satu ban dari vendor vulkanisir */
export type RetreadOutcome = "WAITING" | "DONE" | "REJECTED";

export const EMPTY_RECEIVE_STATE: ReceiveLineState = { quantity: 0, serials: [], tireIds: [], rejected: {} };

export function retreadOutcomeOf(value: ReceiveLineState, tireId: string): RetreadOutcome {
  if (value.tireIds.includes(tireId)) {
    return "DONE";
  }
  return tireId in value.rejected ? "REJECTED" : "WAITING";
}

/** Pindahkan satu ban ke hasil lain; jumlah = ban yang berhasil */
export function setRetreadOutcome(value: ReceiveLineState, tireId: string, outcome: RetreadOutcome): ReceiveLineState {
  const others = value.tireIds.filter((id) => id !== tireId);
  const tireIds = outcome === "DONE" ? [...others, tireId] : others;
  const rejected = Object.fromEntries(Object.entries(value.rejected).filter(([id]) => id !== tireId));
  if (outcome === "REJECTED") {
    rejected[tireId] = "";
  }
  return { ...value, tireIds, rejected, quantity: tireIds.length };
}

/** Baris ikut disimpan: ada yang diterima atau ditolak */
export const hasReceipt = (value: ReceiveLineState): boolean =>
  value.quantity > 0 || Object.keys(value.rejected).length > 0;

type ReceiptLinePayload = CreateGoodsReceiptDto["items"][number];

/** Panjang daftar nomor seri mengikuti jumlah ban yang diterima */
export const resizeSerials = (serials: string[], count: number): string[] =>
  Array.from({ length: Math.max(0, Math.floor(count)) }, (_, index) => serials[index] ?? "");

export function initialReceiveState(line: PurchaseOrderLineDto): ReceiveLineState {
  if (line.item.kind === "SERVICE") {
    return EMPTY_RECEIVE_STATE;
  }
  const quantity = line.remainingQuantity;
  return { quantity, serials: line.item.kind === "TIRE" ? resizeSerials([], quantity) : [], tireIds: [], rejected: {} };
}

const normalizeSerial = (serial: string): string => serial.trim().toUpperCase();

/** Pesan kesalahan isian baris, atau null bila siap disimpan */
export function receiveLineError(line: PurchaseOrderLineDto, value: ReceiveLineState): string | null {
  if (value.quantity > line.remainingQuantity) {
    return "Melebihi sisa PO";
  }
  if (line.item.kind === "TIRE") {
    const serials = value.serials.map(normalizeSerial);
    if (serials.some((serial) => !serial)) {
      return "Isi nomor seri setiap ban";
    }
    if (new Set(serials).size !== serials.length) {
      return "Nomor seri tidak boleh sama";
    }
  }
  if (Object.values(value.rejected).some((reason) => !reason.trim())) {
    return "Isi alasan ban yang ditolak";
  }
  return null;
}

export function toReceiptLine(line: PurchaseOrderLineDto, value: ReceiveLineState): ReceiptLinePayload {
  return {
    purchaseOrderItemId: line.id,
    quantity: value.quantity,
    ...(line.item.kind === "TIRE" ? { tires: value.serials.map((serial) => ({ serialNumber: normalizeSerial(serial) })) } : {}),
    ...(line.item.kind === "SERVICE" ? {
          tireIds: value.tireIds,
          rejectedTires: Object.entries(value.rejected).map(([tireId, reason]) => ({ tireId, reason: reason.trim() })),
        }
      : {}),
  };
}

interface ReceivedLine {
  line: PurchaseOrderLineDto;
  value: ReceiveLineState;
}

/** Ringkasan untuk notifikasi: stok bertambah, ban terdaftar, ban kembali, ban ditolak */
export function describeReceipt(received: ReceivedLine[]): string {
  const lines = received.filter(({ value }) => value.quantity > 0).map(({ line }) => line);
  const rejectedCount = received.reduce((sum, { value }) => sum + Object.keys(value.rejected).length, 0);
  const parts = [
    lines.some((line) => line.item.kind === "PART") ? "stok sparepart bertambah" : null,
    lines.some((line) => line.item.kind === "TIRE") ? "ban baru terdaftar R0 di gudang" : null,
    lines.some((line) => line.item.kind === "SERVICE") ? "ban hasil vulkanisir masuk gudang" : null,
    rejectedCount > 0 ? `${rejectedCount} ban ditolak vendor masuk Area Afkir` : null,
  ];
  return parts.filter(Boolean).join(", ");
}
