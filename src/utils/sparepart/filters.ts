// src/utils/sparepart/filters.ts
// Filter & urutan tabel stok, PO, tagihan, servis (fungsi murni)
import type {
  FleetServiceStatusDto,
  InventoryItemDto,
  PurchaseOrderDto,
  StockStatusDto,
  SupplierInvoiceDto,
} from "@/types/apiDtos";
import type { InvoiceFilter, OrderFilter, ServiceFilter } from "@/types/SparepartView";

const STOCK_RANK: Record<StockStatusDto, number> = { OUT_OF_STOCK: 0, LOW: 1, OK: 2 };

const matches = (text: string, search: string): boolean =>
  text.toLowerCase().includes(search.trim().toLowerCase());

/** Habis & menipis selalu di atas, lalu nama */
export function filterStockItems(
  items: InventoryItemDto[],
  search: string,
  filter: string,
): InventoryItemDto[] {
  return items
    .filter((item) => {
      if (filter === "LOW") {
        return item.stockStatus !== "OK";
      }
      return filter === "ALL" || item.category.id === filter;
    })
    .filter(
      (item) =>
        !search.trim() ||
        matches(
          `${item.name} ${item.itemCode} ${item.partNumber ?? ""} ${item.alternatePartNumbers.join(" ")} ${item.brand ?? ""}`,
          search,
        ) ||
        matches(item.partNumber ?? "", search.replace(/[\s-]/g, "")),
    )
    .sort(
      (a, b) =>
        STOCK_RANK[a.stockStatus] - STOCK_RANK[b.stockStatus] || a.name.localeCompare(b.name),
    );
}

const ORDER_GROUPS: Record<Exclude<OrderFilter, "ALL" | "LATE" | "TO_INVOICE">, string[]> = {
  REVIEW: ["DRAFT", "SUBMITTED", "REJECTED"],
  /** Antrian Finance: draft gudang belum diajukan, jadi tidak ikut */
  TO_APPROVE: ["SUBMITTED"],
  WAITING: ["APPROVED", "PARTIALLY_RECEIVED"],
  DONE: ["RECEIVED", "CLOSED", "CANCELLED"],
};

/** Barang sudah diterima gudang tapi tagihannya belum (semua) dicatat Finance */
export function isAwaitingInvoice(order: PurchaseOrderDto): boolean {
  return Number(order.totals?.uninvoicedAmount ?? 0) > 0;
}

export function orderMatches(order: PurchaseOrderDto, filter: OrderFilter): boolean {
  if (filter === "ALL") {
    return true;
  }
  if (filter === "LATE") {
    return order.isLate;
  }
  if (filter === "TO_INVOICE") {
    return isAwaitingInvoice(order);
  }
  return ORDER_GROUPS[filter].includes(order.status);
}

/** Terlambat dulu, lalu yang menunggu, lalu terbaru */
export function filterOrders(
  orders: PurchaseOrderDto[],
  search: string,
  filter: OrderFilter,
): PurchaseOrderDto[] {
  const rank = (order: PurchaseOrderDto): number =>
    order.isLate ? 0 : ORDER_GROUPS.DONE.includes(order.status) ? 2 : 1;
  return orders
    .filter((order) => orderMatches(order, filter))
    .filter(
      (order) =>
        !search.trim() ||
        matches(
          `${order.poNumber} ${order.supplier.name} ${order.items.map((l) => l.item.name).join(" ")}`,
          search,
        ),
    )
    .sort((a, b) => rank(a) - rank(b) || b.createdAt.localeCompare(a.createdAt));
}

export function invoiceMatches(invoice: SupplierInvoiceDto, filter: InvoiceFilter): boolean {
  switch (filter) {
    case "ALL":
      return invoice.status !== "CANCELLED";
    case "ON_HOLD":
      return invoice.status === "ON_HOLD";
    case "PAID":
      return invoice.status === "PAID";
    default:
      return invoice.dueState === filter;
  }
}

export function filterInvoices(
  invoices: SupplierInvoiceDto[],
  search: string,
  filter: InvoiceFilter,
): SupplierInvoiceDto[] {
  return invoices
    .filter((invoice) => invoiceMatches(invoice, filter))
    .filter(
      (invoice) =>
        !search.trim() ||
        matches(
          `${invoice.invoiceNumber} ${invoice.taxInvoiceNumber ?? ""} ${invoice.purchaseOrder.poNumber} ${invoice.supplier.name}`,
          search,
        ),
    );
}

export function serviceMatches(rig: FleetServiceStatusDto, filter: ServiceFilter): boolean {
  if (filter === "ALL") {
    return true;
  }
  if (filter === "NO_RECORD") {
    return rig.summary.noRecordCount > 0;
  }
  return rig.status === filter;
}

export function filterRigs(
  rigs: FleetServiceStatusDto[],
  search: string,
  filter: ServiceFilter,
): FleetServiceStatusDto[] {
  return rigs
    .filter((rig) => serviceMatches(rig, filter))
    .filter(
      (rig) =>
        !search.trim() ||
        matches(
          `${rig.vehicle.unitCode} ${rig.vehicle.plateNumber} ${rig.chassis?.chassisCode ?? ""}`,
          search,
        ),
    );
}
