// src/utils/sparepart/purchaseRequests.ts
// Permintaan pembelian gudang ➔ Purchasing: label status, filter, ringkasan baris
import type {
  OrderGroupFilter,
  RequestFilter,
} from "@/types/SparepartView";
import type {
  PurchaseRequestDto,
  PurchaseRequestLineDto,
  PurchaseRequestStatusDto,
} from "@/types/apiDtos";
import type { StatusStyle } from "./labels";
import { itemInGroup } from "./orderGroup";

export const REQUEST_STATUS: Record<PurchaseRequestStatusDto, StatusStyle> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  SUBMITTED: { label: "Menunggu Purchasing", variant: "info" },
  PARTIALLY_ORDERED: { label: "Sebagian di-PO", variant: "purple" },
  ORDERED: { label: "Sudah di-PO", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "danger" },
  CANCELLED: { label: "Dibatalkan", variant: "neutral" },
};

const FILTER_STATUSES: Record<Exclude<RequestFilter, "ALL">, PurchaseRequestStatusDto[]> = {
  DRAFT: ["DRAFT"],
  OPEN: ["SUBMITTED", "PARTIALLY_ORDERED"],
  REJECTED: ["REJECTED"],
  ORDERED: ["ORDERED"],
  CANCELLED: ["CANCELLED"],
};

/** Gudang boleh mengubah & mengirim ulang */
export const isRequestEditable = (status: PurchaseRequestStatusDto): boolean =>
  status === "DRAFT" || status === "REJECTED";

/** Gudang boleh membatalkan: belum ada baris yang masuk PO */
export const isRequestCancellable = (status: PurchaseRequestStatusDto): boolean =>
  status === "DRAFT" || status === "SUBMITTED" || status === "REJECTED";

/** Purchasing masih bisa membuat PO dari permintaan ini */
export const isRequestInPurchasing = (status: PurchaseRequestStatusDto): boolean =>
  FILTER_STATUSES.OPEN.includes(status);

export const requestMatches = (request: PurchaseRequestDto, filter: RequestFilter): boolean =>
  filter === "ALL" || FILTER_STATUSES[filter].includes(request.status);

export const requestInGroup = (request: PurchaseRequestDto, group: OrderGroupFilter): boolean =>
  group === "ALL" || request.items.some((line) => itemInGroup(line.item, group));

function requestText(request: PurchaseRequestDto): string {
  return [
    request.requestNumber,
    request.notes ?? "",
    ...request.items.flatMap((line) => [line.item.name, line.notes ?? "", line.order?.poNumber ?? ""]),
  ]
    .join(" ")
    .toLowerCase();
}

export function filterRequests(
  requests: PurchaseRequestDto[],
  search: string,
  filter: RequestFilter,
): PurchaseRequestDto[] {
  const term = search.trim().toLowerCase();
  return requests.filter(
    (request) => requestMatches(request, filter) && (!term || requestText(request).includes(term)),
  );
}

/** "Oli mesin, Filter oli +2" */
export function requestItemSummary(request: PurchaseRequestDto): string {
  const names = request.items.map((line) => line.item.name);
  return names.length <= 2 ? names.join(", ") : `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

/** Nomor PO unik dari baris yang sudah di-PO */
export const requestPoNumbers = (request: PurchaseRequestDto): string[] => [
  ...new Set(request.items.flatMap((line) => (line.order ? [line.order.poNumber] : []))),
];

/** Baris yang belum masuk PO (Purchasing masih bisa memesannya) */
export const openRequestLines = (request: PurchaseRequestDto): PurchaseRequestLineDto[] =>
  request.items.filter((line) => line.order === null);

/** Selisih hari kalender antara dua tanggal YYYY-MM-DD */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** "Lewat 3 hari" bila tanggal dibutuhkan sudah lewat dan belum semua di-PO */
export function describeNeeded(request: PurchaseRequestDto, today: string): string | null {
  if (!request.isOverdue) {
    return null;
  }
  const late = daysBetween(request.neededDate, today);
  return late > 0 ? `Lewat ${late} hari` : "Hari ini";
}

export interface PickedRequestLine {
  line: PurchaseRequestLineDto;
  /** Jumlah yang dipesan; jasa vulkanisir selalu = jumlah ban di permintaan */
  quantity: number;
}

export interface OrderLineFromRequests {
  itemId: string;
  quantity: number;
  requestItemIds: string[];
}

/** Baris permintaan yang dipilih ➔ baris PO: barang sama digabung, tautan ke permintaan dibawa */
export function toOrderLinesFromRequests(picked: PickedRequestLine[]): OrderLineFromRequests[] {
  const byItem = new Map<string, OrderLineFromRequests>();
  for (const { line, quantity } of picked) {
    const current = byItem.get(line.item.id) ?? { itemId: line.item.id, quantity: 0, requestItemIds: [] };
    current.quantity += line.item.kind === "SERVICE" ? line.quantity : quantity;
    current.requestItemIds.push(line.id);
    byItem.set(line.item.id, current);
  }
  return [...byItem.values()];
}
