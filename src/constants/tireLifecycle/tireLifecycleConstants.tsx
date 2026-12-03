// src/constants/tireLifecycle/tireLifecycleConstants.tsx
import {
  ShoppingCart,
  Warehouse,
  Wrench,
  RotateCw,
  ArrowLeftRight,
  Disc3,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Banknote,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/common";
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import type {
  TireEventType,
  TireLifecycleLocationStatus,
  TireLifecycleStatusFilter,
} from "@/types/TireLifecycleView";

export interface TireEventVisualConfig {
  label: string;
  badgeVariant: BadgeVariant;
  icon: LucideIcon;
  iconBg: string;
}

/**
 * Kamus tampilan visual seluruh jenis peristiwa siklus hidup ban (`tire_events`)
 */
export const TIRE_EVENT_CONFIGS: Record<TireEventType, TireEventVisualConfig> =
  {
    PURCHASED: {
      label: "Pembelian Ban",
      badgeVariant: "info",
      icon: ShoppingCart,
      iconBg: "bg-blue-50 text-blue-600 border-blue-200",
    },
    RECEIVED_TO_WAREHOUSE: {
      label: "Masuk Gudang Pool",
      badgeVariant: "info",
      icon: Warehouse,
      iconBg: "bg-sky-50 text-sky-600 border-sky-200",
    },
    INSTALLED: {
      label: "Pasang ke Unit",
      badgeVariant: "success",
      icon: Truck,
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    REMOVED: {
      label: "Lepas dari Unit",
      badgeVariant: "neutral",
      icon: ArrowLeftRight,
      iconBg: "bg-slate-100 text-slate-600 border-slate-200",
    },
    ROTATED: {
      label: "Rotasi Posisi",
      badgeVariant: "info",
      icon: RotateCw,
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    TRANSFERRED: {
      label: "Mutasi Lintas Truk",
      badgeVariant: "info",
      icon: ArrowLeftRight,
      iconBg: "bg-violet-50 text-violet-600 border-violet-200",
    },
    SPARE_SWAP: {
      label: "Swap Serep Darurat",
      badgeVariant: "warning",
      icon: Disc3,
      iconBg: "bg-amber-50 text-amber-600 border-amber-200",
    },
    INSPECTED: {
      label: "Inspeksi Fisik",
      badgeVariant: "success",
      icon: ClipboardCheck,
      iconBg: "bg-teal-50 text-teal-600 border-teal-200",
    },
    PUNCTURE_REPAIRED: {
      label: "Bocor / Tambal Ban",
      badgeVariant: "warning",
      icon: Wrench,
      iconBg: "bg-orange-50 text-orange-600 border-orange-200",
    },
    SENT_TO_RETREAD: {
      label: "Kirim Vulkanisir",
      badgeVariant: "warning",
      icon: RefreshCw,
      iconBg: "bg-amber-50 text-amber-700 border-amber-200",
    },
    RETREADED: {
      label: "Selesai Vulkanisir",
      badgeVariant: "purple",
      icon: RefreshCw,
      iconBg: "bg-purple-50 text-purple-600 border-purple-200",
    },
    OVERRIDE_APPROVED: {
      label: "Toleransi +5.000 KM",
      badgeVariant: "warning",
      icon: ShieldCheck,
      iconBg: "bg-amber-50 text-amber-600 border-amber-200",
    },
    MARKED_AFKIR: {
      label: "Ditandai Afkir",
      badgeVariant: "danger",
      icon: AlertTriangle,
      iconBg: "bg-rose-50 text-rose-600 border-rose-200",
    },
    DISPOSED_SCRAPPED: {
      label: "Afkir / Dimusnahkan",
      badgeVariant: "danger",
      icon: Flame,
      iconBg: "bg-rose-100 text-rose-700 border-rose-300",
    },
    DISPOSED_SOLD: {
      label: "Dijual (Final)",
      badgeVariant: "purple",
      icon: Banknote,
      iconBg: "bg-emerald-50 text-emerald-700 border-emerald-300",
    },
  };

export const TIRE_LIFECYCLE_STATUS_FILTER_OPTIONS: Array<{
  value: TireLifecycleStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "Semua Status Siklus" },
  { value: "MOUNTED", label: "Terpasang di Truk (Aktif)" },
  { value: "WAREHOUSE", label: "Standby di Gudang" },
  { value: "RETREAD", label: "Proses Vulkanisir" },
  { value: "PENDING_DISPOSAL", label: "Perlu Penetapan Akhir (AFKIR)" },
  { value: "DISPOSED_SCRAPPED", label: "Akhir: Afkir / Dimusnahkan" },
  { value: "DISPOSED_SOLD", label: "Akhir: Dijual" },
];

export const TIRE_LOCATION_STATUS_CONFIGS: Record<
  TireLifecycleLocationStatus,
  { label: string; badgeVariant: BadgeVariant }
> = {
  MOUNTED: { label: "Terpasang Aktif", badgeVariant: "success" },
  WAREHOUSE: { label: "Stok Gudang", badgeVariant: "info" },
  RETREAD: { label: "Proses Retread", badgeVariant: "warning" },
  PENDING_DISPOSAL: {
    label: "AFKIR (Belum Final)",
    badgeVariant: "danger",
  },
  DISPOSED_SCRAPPED: {
    label: "Akhir: Dimusnahkan",
    badgeVariant: "danger",
  },
  DISPOSED_SOLD: { label: "Akhir: Dijual", badgeVariant: "purple" },
};

export function getTireLifecycleStatusBadge(
  status: TireLifecycleLocationStatus,
) {
  const cfg = TIRE_LOCATION_STATUS_CONFIGS[status];
  return <Badge variant={cfg.badgeVariant}>{cfg.label}</Badge>;
}

export function getTireEventBadge(eventType: TireEventType) {
  const cfg = TIRE_EVENT_CONFIGS[eventType];
  return <Badge variant={cfg.badgeVariant}>{cfg.label}</Badge>;
}
