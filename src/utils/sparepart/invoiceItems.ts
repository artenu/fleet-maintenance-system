// Barang yang dibayar lewat tagihan: baris PO yang sudah diterima gudang, dengan harga PO
import type { PurchaseOrderDto, PurchaseOrderLineDto } from "@/types/apiDtos";

export interface PaidItemRow {
  id: string;
  name: string;
  unit: PurchaseOrderLineDto["item"]["unit"];
  receivedQuantity: number;
  orderedQuantity: number;
  netUnitPrice: number | null;
  /** Harga PO × jumlah diterima */
  value: number | null;
  /** Ban baru / ban yang kembali dari vulkanisir (tanpa yang ditolak vendor) */
  serials: string[];
}

const receivedSerials = (line: PurchaseOrderLineDto): string[] =>
  line.item.kind === "SERVICE"
    ? line.tires.filter((tire) => tire.returnedAt && !tire.rejectReason).map((tire) => tire.serialNumber)
    : line.tires.map((tire) => tire.serialNumber);

function lineValue(line: PurchaseOrderLineDto): number | null {
  if (line.netUnitPrice === null) {
    return null;
  }
  // baris lengkap: total baris persis, tanpa pembulatan per unit (sama dengan BE)
  if (line.lineTotal !== null && line.receivedQuantity === line.quantity) {
    return Number(line.lineTotal);
  }
  return Math.round(Number(line.netUnitPrice) * line.receivedQuantity * 100) / 100;
}

export function toPaidItemRows(order: PurchaseOrderDto): PaidItemRow[] {
  return order.items
    .filter((line) => line.receivedQuantity > 0)
    .map((line) => ({
      id: line.id,
      name: line.item.name,
      unit: line.item.unit,
      receivedQuantity: line.receivedQuantity,
      orderedQuantity: line.quantity,
      netUnitPrice: line.netUnitPrice === null ? null : Number(line.netUnitPrice),
      value: lineValue(line),
      serials: receivedSerials(line),
    }));
}

export const sumPaidItems = (rows: PaidItemRow[]): number =>
  rows.reduce((sum, row) => sum + (row.value ?? 0), 0);
