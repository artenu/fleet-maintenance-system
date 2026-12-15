// src/utils/sparepart/format.ts
// Format angka, uang, jumlah barang & keterangan tanggal untuk modul sparepart
import type {
  InventoryUnitDto,
  PurchaseOrderDto,
  SupplierInvoiceDto,
} from "@/types/apiDtos";
import { formatDayMonth } from "@/utils/dateLabels";
import { UNIT_LABELS } from "./labels";

const NUMBER = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });

/** "1250000.00" ➔ "Rp 1.250.000"; null ➔ "-" */
export function formatRupiah(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return "-";
  }
  return `Rp ${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

/** 164.5 + LITER ➔ "164,5 L" */
export function formatQty(value: number, unit: InventoryUnitDto): string {
  return `${NUMBER.format(value)} ${UNIT_LABELS[unit]}`;
}

/** 209 L dengan kemasan Drum 209 ➔ "1 Drum" (sisa ditulis dalam satuan) */
export function formatPacks(
  value: number,
  unit: InventoryUnitDto,
  packName: string | null,
  packSize: number | null,
): string {
  if (!packName || !packSize || packSize <= 0) {
    return formatQty(value, unit);
  }
  const packs = Math.floor(value / packSize);
  const rest = Math.round((value - packs * packSize) * 1000) / 1000;
  if (packs === 0) {
    return formatQty(value, unit);
  }
  const head = `${NUMBER.format(packs)} ${packName}`;
  return rest > 0 ? `${head} + ${formatQty(rest, unit)}` : head;
}

export function formatPaymentTerm(days: number | null | undefined): string {
  if (days === null || days === undefined) {
    return "Belum disepakati";
  }
  return days === 0 ? "Tunai / COD" : `Tempo ${days} hari`;
}

/** Keterangan di bawah "Kirim diminta": 4 hari lagi / terlambat 2 hari / tepat waktu */
export function describeDelivery(order: PurchaseOrderDto): string {
  const days = order.daysToDelivery;
  if (days === null) {
    if (order.status === "RECEIVED") {
      return "Diterima lengkap";
    }
    return order.status === "PARTIALLY_RECEIVED" ? "Diterima sebagian" : "";
  }
  if (order.isLate) {
    const rest =
      order.status === "PARTIALLY_RECEIVED" ? "Sisa barang terlambat" : "Terlambat";
    return `${rest} ${Math.abs(days)} hari`;
  }
  if (days === 0) {
    return "Hari ini";
  }
  return `${days} hari lagi`;
}

/** Keterangan jatuh tempo: "Jatuh tempo 15 Jan · 12 hari lagi" */
export function describeDue(invoice: SupplierInvoiceDto): string {
  if (invoice.status === "PAID" || invoice.status === "CANCELLED") {
    return formatDayMonth(invoice.dueDate);
  }
  const days = invoice.daysToDue;
  if (days < 0) {
    return `Lewat ${Math.abs(days)} hari`;
  }
  return days === 0 ? "Hari ini" : `${days} hari lagi`;
}
