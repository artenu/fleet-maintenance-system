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
    label: "Historical Unit Ban",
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
    label: "Jadwal Audit Bulanan",
    icon: CalendarClock,
    badge: overdueCount > 0 ? `${overdueCount} Overdue` : undefined,
    badgeVariant: "danger",
    pulse: overdueCount > 0,
  },
  {
    id: "audit-history",
    label: "Historical & Unit Terkontrol",
    icon: ShieldCheck,
    badge: "2-in-1",
    badgeVariant: "info",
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
    id: "inventory",
    label: "Stok Sparepart & Tools",
    icon: Package,
    badge: "Segera",
    badgeVariant: "neutral",
    comingSoonMessage:
      "Modul Inventory Sparepart & Tools (MOM 21 #5) akan hadir pada sprint berikutnya!",
  },
];

/**
 * Pemetaan judul halaman navbar berdasarkan view aktif
 */
export const VIEW_TITLES: Record<TireMaintenanceView, string> = {
  "fleet-health": "Executive Fleet Health Dashboard",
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
};
