// src/constants/sidebar/sidebarConstants.ts
import {
  Disc,
  Warehouse,
  History,
  ScrollText,
  TrendingDown,
  CalendarClock,
  ShieldCheck,
  Flame,
  Package,
  ShoppingCart,
  Store,
  Tags,
  Clock,
  Users,
} from "lucide-react";
import type { TireMaintenanceView } from "@/types/components/layout/layoutTypes";

export interface TireSubMenuItemConfig {
  id: TireMaintenanceView;
  label: string;
  icon: typeof Disc;
  badge?: string;
  badgeVariant?: "success" | "warning" | "danger" | "info" | "neutral";
  pulse?: boolean;
  hasPing?: boolean;
  comingSoonMessage?: string;
}

/**
 * Generator submenu Manajemen Ban (ATMS) — fokus operasional Digital Twin, Mutasi, Lifecycle & Analitik
 */
export const getTireSubMenus = (
  incompleteTiresTruckCount: number = 0,
): TireSubMenuItemConfig[] => [
  {
    id: "digital-twin",
    label: "Digital Twin Armada",
    icon: Disc,
    badge:
      incompleteTiresTruckCount > 0 ? `${incompleteTiresTruckCount}` : "Live",
    badgeVariant: incompleteTiresTruckCount > 0 ? "warning" : "success",
    pulse: incompleteTiresTruckCount > 0,
    hasPing: incompleteTiresTruckCount > 0,
  },
  {
    id: "history",
    label: "Log Mutasi & Rotasi",
    icon: History,
  },
  {
    id: "tire-lifecycle",
    label: "Historical Ban",
    icon: ScrollText,
    badge: "Lifecycle",
    badgeVariant: "info",
  },
  {
    id: "cpk-analytics",
    label: "Analitik CPK & Merk",
    icon: TrendingDown,
  },
];

/**
 * Generator submenu Penjadwalan & Audit (Scheduling Dedicated Parent)
 */
export const getSchedulingSubMenus = (
  overdueCount: number = 0,
): TireSubMenuItemConfig[] => [
  {
    id: "audit-schedule",
    label: "Jadwal Audit Unit",
    icon: CalendarClock,
    badge: overdueCount > 0 ? `${overdueCount} Overdue` : undefined,
    badgeVariant: "danger",
    pulse: overdueCount > 0,
  },
  {
    id: "audit-history",
    label: "Historical Unit",
    icon: ShieldCheck,
    badge: "2-in-1",
    badgeVariant: "info",
  },
  {
    id: "service-schedule",
    label: "Servis Berkala (PM)",
    icon: Clock,
  },
];

/**
 * Generator submenu Inventory Management (Dedicated Parent)
 */
export const getInventorySubMenus = (
  standbyWarehouseCount: number = 0,
  afkirWarehouseCount: number = 0,
): TireSubMenuItemConfig[] => [
  {
    id: "inventory",
    label: "Stok & Gudang Ban",
    icon: Warehouse,
    badge: `${standbyWarehouseCount} Siap`,
    badgeVariant: "info",
  },
  {
    id: "inventory-afkir",
    label: "Area Afkir & Scrap Ban",
    icon: Flame,
    badge: afkirWarehouseCount > 0 ? `${afkirWarehouseCount} Afkir` : undefined,
    badgeVariant: "danger",
  },
  {
    id: "spareparts",
    label: "Stok Sparepart",
    icon: Package,
  },
];

/**
 * Generator submenu Purchasing (Admin Sistem & Finance; Direktur hanya melihat)
 */
export const getPurchasingSubMenus = (): TireSubMenuItemConfig[] => [
  {
    id: "purchasing",
    label: "Pembelian",
    icon: ShoppingCart,
  },
];

/**
 * Generator submenu Master Data (Gudang & Finance mengelola; Direktur hanya melihat)
 */
export const getMasterDataSubMenus = (): TireSubMenuItemConfig[] => [
  {
    id: "suppliers",
    label: "Suppliers",
    icon: Store,
  },
  {
    id: "tire-brands",
    label: "Merk Ban",
    icon: Tags,
  },
];

/**
 * Generator submenu Pengaturan (Admin Sistem; Direktur hanya melihat log)
 */
export const getSettingsSubMenus = (): TireSubMenuItemConfig[] => [
  {
    id: "users",
    label: "Manajemen Pengguna",
    icon: Users,
  },
];

/**
 * Pemetaan judul halaman navbar berdasarkan view aktif
 */
export const VIEW_TITLES: Record<TireMaintenanceView, string> = {
  "fleet-health": "Dashboard Armada",
  "digital-twin": "Digital Twin & Visualizer Roda",
  "add-truck": "Update Kondisi Ban & Cek Fisik Roda",
  coupling: "Manajemen Perangkaian Armada (Drop & Hook)",
  inventory: "Inventory Management • Master Stok & Gudang Ban",
  "inventory-afkir": "Inventory Management • Area Afkir & Scrap Gudang",
  history: "Log Mutasi & Rotasi Ban",
  "tire-lifecycle": "Historical Lifecycle & Status Akhir Unit Ban",
  "cpk-analytics": "Analitik Biaya & Durabilitas Merk (CPK)",
  "audit-schedule": "Scheduling • Jadwal Audit Fisik & Penundaan Izin",
  "audit-history": "Scheduling • Historical Audit & Kontrol Kepatuhan Unit",
  "vehicle-inspection": "Pemeriksaan Fisik Unit & Sasis (Pre-Trip Walkaround)",
  "work-orders": "Manajemen Armada • SPK / Work Order Bengkel",
  spareparts: "Inventory Management • Stok Sparepart & Purchase Order",
  suppliers: "Master Data • Suppliers",
  "tire-brands": "Master Data • Merk Ban",
  purchasing: "Purchasing • Pembelian, Tagihan & Rekap",
  users: "Pengaturan • Manajemen Pengguna & Log Aktivitas",
  "service-schedule": "Inventory Management • Servis Berkala (PM) per Truk",
};
