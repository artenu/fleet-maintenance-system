// src/types/SparepartView/index.ts
// Tipe bersama halaman Stok Sparepart, Servis Berkala & Pembelian

export type Notify = (
  type: "success" | "warning" | "info",
  title: string,
  description?: string,
) => void;

export type StockFilter = "ALL" | "LOW" | string;

export type StockTab = "stock" | "need" | "requests" | "orders";

export type PurchasingTab = "requests" | "orders" | "invoices" | "prices" | "sales" | "recap";

export type ServiceFilter = "ALL" | "OVERDUE" | "DUE_SOON" | "NO_RECORD" | "OK";

export type OrderFilter = "ALL" | "REVIEW" | "TO_APPROVE" | "WAITING" | "LATE" | "TO_INVOICE" | "DONE";

/** Filter permintaan pembelian: OPEN = menunggu / sebagian di-PO */
export type RequestFilter = "ALL" | "DRAFT" | "OPEN" | "REJECTED" | "ORDERED" | "CANCELLED";

export type InvoiceFilter = "ALL" | "OVERDUE" | "DUE_THIS_WEEK" | "ON_HOLD" | "PAID";

/** Kelompok PO: ban (ban baru & vulkanisir) atau sparepart */
export type ItemGroup = "TIRE" | "PART";

export type OrderGroupFilter = "ALL" | ItemGroup;

