// src/utils/sparepart/labels.ts
// Label & warna badge status: stok, servis berkala, PO, tagihan
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import type {
  InventoryUnitDto,
  InvoiceDueStateDto,
  PaymentMethodDto,
  PurchaseOrderStatusDto,
  ServiceDueStatusDto,
  StockMovementTypeDto,
  StockStatusDto,
  SupplierInvoiceStatusDto,
} from "@/types/apiDtos";

export interface StatusStyle {
  label: string;
  variant: BadgeVariant;
}

export const UNIT_LABELS: Record<InventoryUnitDto, string> = {
  LITER: "L",
  KG: "kg",
  PCS: "pcs",
  BOTTLE: "botol",
  SET: "set",
};

export const STOCK_STATUS: Record<StockStatusDto, StatusStyle> = {
  OUT_OF_STOCK: { label: "Habis", variant: "danger" },
  LOW: { label: "Menipis", variant: "warning" },
  OK: { label: "Aman", variant: "success" },
};

export const MOVEMENT_TYPE: Record<StockMovementTypeDto, StatusStyle> = {
  RECEIPT: { label: "Masuk", variant: "success" },
  ISSUE: { label: "Keluar", variant: "info" },
  ADJUSTMENT: { label: "Stok opname", variant: "neutral" },
  REVERSAL: { label: "Dibatalkan", variant: "warning" },
};

export const SERVICE_STATUS: Record<ServiceDueStatusDto, StatusStyle> = {
  OVERDUE: { label: "Terlambat", variant: "danger" },
  DUE_SOON: { label: "Segera", variant: "warning" },
  OK: { label: "Aman", variant: "success" },
  NO_RECORD: { label: "Belum ada catatan", variant: "neutral" },
};

export const PO_STATUS: Record<PurchaseOrderStatusDto, StatusStyle> = {
  DRAFT: { label: "Draft", variant: "neutral" },
  SUBMITTED: { label: "Menunggu persetujuan", variant: "purple" },
  APPROVED: { label: "Menunggu barang", variant: "info" },
  PARTIALLY_RECEIVED: { label: "Diterima sebagian", variant: "warning" },
  RECEIVED: { label: "Diterima lengkap", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "danger" },
  CANCELLED: { label: "Dibatalkan", variant: "neutral" },
  CLOSED: { label: "Ditutup", variant: "neutral" },
};

export const INVOICE_STATUS: Record<SupplierInvoiceStatusDto, StatusStyle> = {
  UNPAID: { label: "Belum dibayar", variant: "info" },
  PARTIALLY_PAID: { label: "Dibayar sebagian", variant: "warning" },
  PAID: { label: "Lunas", variant: "success" },
  ON_HOLD: { label: "Ditahan", variant: "danger" },
  CANCELLED: { label: "Dibatalkan", variant: "neutral" },
};

export const DUE_STATE: Record<InvoiceDueStateDto, StatusStyle> = {
  OVERDUE: { label: "Terlambat", variant: "danger" },
  DUE_THIS_WEEK: { label: "Jatuh tempo minggu ini", variant: "warning" },
  UPCOMING: { label: "Belum jatuh tempo", variant: "neutral" },
  PAID: { label: "Lunas", variant: "success" },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodDto, string> = {
  TRANSFER: "Transfer bank",
  CASH: "Tunai",
  COD: "Tunai saat barang datang (COD)",
};
