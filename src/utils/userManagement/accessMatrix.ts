// src/utils/userManagement/accessMatrix.ts
// Tabel hak akses; centangnya dihitung dari permissions.ts supaya selalu sama dengan aplikasi
import type { UserRole } from "@/types/auth/auth";
import type { PermissionKey } from "@/utils/auth";

export const ACCESS_COLUMNS: Array<{ role: UserRole; label: string }> = [
  { role: "FINANCE_HEAD", label: "Kepala Finance" },
  { role: "FINANCE", label: "Staf Finance" },
  { role: "HEAD_MECHANIC", label: "Kepala Mekanik" },
  { role: "MECHANIC", label: "Mekanik" },
  { role: "WAREHOUSE_HEAD", label: "Kepala Gudang" },
  { role: "WAREHOUSE_ADMIN", label: "Staf Gudang" },
  { role: "VIEWER", label: "Direktur" },
  { role: "ADMIN", label: "Admin Sistem" },
];

export interface AccessRow {
  label: string;
  permission: PermissionKey;
  /** Keputusan Kepala (ditandai di tabel) */
  isDecision?: boolean;
}

export interface AccessGroup {
  title: string;
  rows: AccessRow[];
}

export const ACCESS_GROUPS: AccessGroup[] = [
  {
    title: "Pembelian & keuangan",
    rows: [
      { label: "Lihat harga, PO, tagihan, dan rekap", permission: "canViewPurchasing" },
      { label: "Catat harga, tagihan, pembayaran, penjualan ban", permission: "canManagePurchasing" },
      { label: "Isi tempo bayar, NPWP, dan rekening supplier", permission: "canManagePurchasing" },
      { label: "Setujui / tolak / tutup PO", permission: "canDecidePurchasing", isDecision: true },
      { label: "Lepas tagihan ditahan, batalkan pembayaran", permission: "canDecidePurchasing", isDecision: true },
    ],
  },
  {
    title: "Gudang & stok",
    rows: [
      { label: "Draft PO, terima barang, barang keluar, catat servis", permission: "canManageSparepartStock" },
      { label: "Tambah supplier, ubah kontak dan jenis layanan", permission: "canManageSuppliers" },
      { label: "Ajukan PO ke Finance, stok opname", permission: "canDecideWarehouse", isDecision: true },
    ],
  },
  {
    title: "Ban, sasis & audit",
    rows: [
      { label: "Pasang, lepas, dan rotasi ban", permission: "canOperateWorkshopTires" },
      { label: "Inspeksi ban", permission: "canInspectTires" },
      { label: "Isi BAP", permission: "canSubmitBap" },
      { label: "Rangkai & lepas sasis", permission: "canCoupleChassis" },
      { label: "Buat dan selesaikan SPK bengkel (memotong stok sparepart)", permission: "canManageWorkOrders" },
      { label: "Setujui BAP", permission: "canApproveBap", isDecision: true },
      { label: "Toleransi ban +5.000 KM", permission: "canOverrideTire", isDecision: true },
      { label: "Rencana & dispensasi audit", permission: "canRescheduleAudit", isDecision: true },
      { label: "Afkirkan / musnahkan ban", permission: "canAfkirTire", isDecision: true },
    ],
  },
  {
    title: "Sistem",
    rows: [
      { label: "Lihat log aktivitas", permission: "canViewActivityLog" },
      { label: "Tambah truk & sasis", permission: "canRegisterMasterFleet" },
      { label: "Kelola pengguna", permission: "canManageUsers" },
    ],
  },
];
