// src/utils/auth/divisions.ts
// Divisi + jabatan ⇄ role. Yang disimpan BE hanya role; layar memakai divisi & Kepala/Staf.
import type { UserRole } from "@/types/auth/auth";

export type DivisionId =
  | "FINANCE"
  | "MECHANIC"
  | "WAREHOUSE"
  | "MANAGEMENT"
  | "SYSTEM";

export type DivisionPosition = "HEAD" | "STAFF";

export interface Division {
  id: DivisionId;
  label: string;
  /** null = divisi tanpa Kepala (Direktur, Admin Sistem) */
  headRole: UserRole | null;
  staffRole: UserRole;
  headDuty?: string;
  staffDuty: string;
}

export const DIVISIONS: Division[] = [
  {
    id: "FINANCE",
    label: "Finance (Purchasing)",
    headRole: "FINANCE_HEAD",
    staffRole: "FINANCE",
    headDuty:
      "Setujui atau tolak PO, lepas tagihan yang ditahan, batalkan pembayaran. Bisa juga semua tugas staf.",
    staffDuty: "Catat harga, tagihan, pembayaran, dan penjualan ban afkir.",
  },
  {
    id: "MECHANIC",
    label: "Mekanik",
    headRole: "HEAD_MECHANIC",
    staffRole: "MECHANIC",
    headDuty:
      "Setujui BAP, toleransi +5.000 KM, dispensasi audit, afkirkan ban. Bisa juga semua tugas staf.",
    staffDuty:
      "Pasang, lepas, dan rotasi ban, inspeksi ban, isi BAP, rangkai sasis.",
  },
  {
    id: "WAREHOUSE",
    label: "Gudang & Aset",
    headRole: "WAREHOUSE_HEAD",
    staffRole: "WAREHOUSE_ADMIN",
    headDuty:
      "Ajukan PO ke Finance, stok opname, afkirkan ban di gudang. Bisa juga semua tugas staf.",
    staffDuty: "Buat draft PO, terima barang, barang keluar, catat servis.",
  },
  {
    id: "MANAGEMENT",
    label: "Direktur / Manajemen",
    headRole: null,
    staffRole: "VIEWER",
    staffDuty:
      "Hanya melihat, termasuk harga, PO, tagihan, rekap, dan log aktivitas.",
  },
  {
    id: "SYSTEM",
    label: "Admin Sistem",
    headRole: null,
    staffRole: "ADMIN",
    staffDuty: "Akses penuh, termasuk mengelola pengguna.",
  },
];

export function divisionOf(role: UserRole): Division {
  const found = DIVISIONS.find(
    (division) => division.headRole === role || division.staffRole === role,
  );
  return found ?? DIVISIONS[DIVISIONS.length - 1];
}

export function positionOf(role: UserRole): DivisionPosition {
  return divisionOf(role).headRole === role ? "HEAD" : "STAFF";
}

/** "Kepala" / "Staf"; kosong untuk divisi tanpa Kepala */
export function positionLabel(role: UserRole): string {
  if (!divisionOf(role).headRole) {
    return "";
  }
  return positionOf(role) === "HEAD" ? "Kepala" : "Staf";
}

export function roleFor(
  division: Division,
  position: DivisionPosition,
): UserRole {
  return position === "HEAD" && division.headRole
    ? division.headRole
    : division.staffRole;
}
