// src/utils/auth/permissions.ts
// Single Source of Truth untuk RBAC Frontend, sama dengan aturan role di BE (api_contract_fms.md).
// Tiap divisi punya Kepala (memutuskan) dan Staf (mencatat); Direktur hanya melihat.
import { type UserRole } from "@/types/auth/auth";

const ADMIN: UserRole[] = ["ADMIN"];
const FINANCE_HEAD: UserRole[] = ["ADMIN", "FINANCE_HEAD"];
const FINANCE: UserRole[] = [...FINANCE_HEAD, "FINANCE"];
const MECHANIC_HEAD: UserRole[] = ["ADMIN", "HEAD_MECHANIC"];
const MECHANIC: UserRole[] = [...MECHANIC_HEAD, "MECHANIC"];
const WAREHOUSE_HEAD: UserRole[] = ["ADMIN", "WAREHOUSE_HEAD"];
const WAREHOUSE: UserRole[] = [...WAREHOUSE_HEAD, "WAREHOUSE_ADMIN"];
const WRITE_OFF: UserRole[] = [...MECHANIC_HEAD, "WAREHOUSE_HEAD"];
const MANAGEMENT: UserRole[] = ["VIEWER"];

const PERMISSION_ROLES = {
  // Tires Management
  canEditTires: [...FINANCE, ...WAREHOUSE],
  canEditTirePrice: FINANCE,
  /** Lihat harga ban & sparepart */
  canViewFinancials: [...FINANCE, ...MANAGEMENT],
  canCoupleChassis: MECHANIC,
  canOperateWorkshopTires: MECHANIC,
  canOverrideTire: MECHANIC_HEAD,
  canInspectTires: MECHANIC,
  canSubmitBap: MECHANIC,
  canApproveBap: MECHANIC_HEAD,
  /** Buka, ubah, selesaikan, batalkan SPK bengkel */
  canManageWorkOrders: MECHANIC,
  canRescheduleAudit: MECHANIC_HEAD,
  canReceiveTires: WAREHOUSE,
  canCompleteRetread: MECHANIC,
  /** AFKIR: keputusan Kepala Mekanik / Kepala Gudang */
  canAfkirTire: WRITE_OFF,
  canDisposeScrapped: WRITE_OFF,
  canDisposeSold: FINANCE,
  /** Ajukan ban AFKIR untuk dijual (harga & bukti oleh Finance) */
  canRequestTireSale: [...MECHANIC, "WAREHOUSE_HEAD", "WAREHOUSE_ADMIN"],
  canDisposeTire: [...WRITE_OFF, ...FINANCE],
  canRegisterMasterFleet: ADMIN,
  /** Stok sparepart: barang keluar, draft PO, terima barang (DO) */
  canManageSparepartStock: WAREHOUSE,
  /** Ajukan PO & stok opname: Kepala Gudang (staf hanya selama Kepala kosong) */
  canDecideWarehouse: WAREHOUSE_HEAD,
  /** Menu Suppliers: gudang & Finance mengelola, Direktur melihat */
  canViewSuppliers: [...WAREHOUSE, ...FINANCE, ...MANAGEMENT],
  /** Tambah supplier, ubah kontak & jenis layanan (data pembayaran: canManagePurchasing) */
  canManageSuppliers: [...WAREHOUSE, ...FINANCE],
  /** Lihat halaman Pembelian: PO dengan harga, tagihan, rekap */
  canViewPurchasing: [...FINANCE, ...MANAGEMENT],
  /** Catat harga, tagihan, pembayaran, penjualan ban */
  canManagePurchasing: FINANCE,
  /** Setujui / tolak / tutup PO, lepas tagihan ditahan, batalkan pembayaran */
  canDecidePurchasing: FINANCE_HEAD,
  /** Lihat daftar PO */
  canViewPurchaseOrders: [...FINANCE, ...WAREHOUSE, ...MECHANIC, ...MANAGEMENT],
  /** Isi servis terakhir (sebelum aplikasi dipakai) & ubah interval */
  canRecordServiceHistory: MECHANIC_HEAD,
  canManageUsers: ADMIN,
  /** Tier & pengali toleransi merk memengaruhi batas KM ban: hanya Admin */
  canManageTireBrands: ADMIN,
  canViewActivityLog: [...ADMIN, ...MANAGEMENT],
} satisfies Record<string, UserRole[]>;

export type PermissionKey = keyof typeof PERMISSION_ROLES;
export type RolePermissions = Record<PermissionKey, boolean>;

/** Apakah role boleh melakukan satu aksi */
export function hasPermission(
  role: UserRole | null | undefined,
  key: PermissionKey,
): boolean {
  const allowed: UserRole[] = PERMISSION_ROLES[key];
  return Boolean(role && allowed.includes(role));
}

export function getRolePermissions(role?: UserRole | null): RolePermissions {
  const entries = (Object.keys(PERMISSION_ROLES) as PermissionKey[]).map(
    (key) => [key, hasPermission(role, key)] as const,
  );
  return Object.fromEntries(entries) as RolePermissions;
}
