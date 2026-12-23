// src/utils/sparepart/formLines.ts
// Baris form draft PO & permintaan pembelian ➔ dari data tersimpan
import type { PurchaseOrderDto, PurchaseRequestDto } from "@/types/apiDtos";

export interface DraftLine {
  itemId: string;
  quantity: number;
  /** Jasa vulkanisir: ban yang dikirim ke vendor (jumlah = banyaknya ban) */
  tireIds?: string[];
  /** Baris permintaan gudang yang dipesan lewat baris PO ini */
  requestItemIds?: string[];
  /** "PR-202612-0001" — hanya untuk ditampilkan */
  requestLabel?: string;
}

export interface RequestLine {
  itemId: string;
  quantity: number;
  /** Keperluan barang ini, mis. "Ban head B 9145 BEL H3–H6" */
  notes?: string;
  /** Jasa vulkanisir: ban yang dikirim ke vendor (jumlah = banyaknya ban) */
  tireIds?: string[];
}

/** Baris PO yang tersimpan ➔ baris form; tautan ke permintaan gudang ikut dibawa */
export const toDraftLines = (order: PurchaseOrderDto): DraftLine[] =>
  order.items.map((line) => ({
    itemId: line.item.id,
    quantity: line.quantity,
    tireIds: line.item.kind === "SERVICE" ? line.tires.map((tire) => tire.id) : undefined,
    requestItemIds: line.requests.map((request) => request.id),
    requestLabel: [...new Set(line.requests.map((request) => request.requestNumber))].join(", ") || undefined,
  }));

/** Baris permintaan yang tersimpan ➔ baris form */
export const toRequestLines = (request: PurchaseRequestDto): RequestLine[] =>
  request.items.map((line) => ({
    itemId: line.item.id,
    quantity: line.quantity,
    notes: line.notes ?? undefined,
    tireIds: line.item.kind === "SERVICE" ? line.tires.map((tire) => tire.id) : undefined,
  }));
