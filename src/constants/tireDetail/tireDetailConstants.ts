// src/constants/tireDetail/tireDetailConstants.ts
// Kamus tampilan sederhana untuk event & status ban (Log Mutasi + Historical Ban)
import type {
  TireEventType,
  TireLifecycleLocationStatus,
} from "@/types/TireLifecycleView";

export type TireEventKind =
  | "PEMBELIAN"
  | "MASUK_GUDANG"
  | "PASANG"
  | "LEPAS"
  | "ROTASI"
  | "PINDAH_TRUK"
  | "TUKAR_SEREP"
  | "INSPEKSI"
  | "TAMBAL"
  | "VULKANISIR"
  | "OVERRIDE"
  | "AFKIR"
  | "DIMUSNAHKAN"
  | "DIJUAL";

export const EVENT_KIND_BY_TYPE: Record<TireEventType, TireEventKind> = {
  PURCHASED: "PEMBELIAN",
  RECEIVED_TO_WAREHOUSE: "MASUK_GUDANG",
  INSTALLED: "PASANG",
  REMOVED: "LEPAS",
  ROTATED: "ROTASI",
  TRANSFERRED: "PINDAH_TRUK",
  SPARE_SWAP: "TUKAR_SEREP",
  INSPECTED: "INSPEKSI",
  PUNCTURE_REPAIRED: "TAMBAL",
  SENT_TO_RETREAD: "VULKANISIR",
  RETREADED: "VULKANISIR",
  OVERRIDE_APPROVED: "OVERRIDE",
  MARKED_AFKIR: "AFKIR",
  DISPOSED_SCRAPPED: "DIMUSNAHKAN",
  DISPOSED_SOLD: "DIJUAL",
};

export const TIRE_EVENT_KIND_STYLES: Record<
  TireEventKind,
  { label: string; dotClassName: string; badgeClassName: string }
> = {
  PEMBELIAN: {
    label: "Pembelian",
    dotClassName: "bg-slate-900",
    badgeClassName: "bg-slate-100 text-slate-800",
  },
  MASUK_GUDANG: {
    label: "Masuk gudang",
    dotClassName: "bg-slate-600",
    badgeClassName: "bg-slate-100 text-slate-700",
  },
  PASANG: {
    label: "Pasang",
    dotClassName: "bg-blue-600",
    badgeClassName: "bg-blue-100 text-blue-700",
  },
  LEPAS: {
    label: "Lepas",
    dotClassName: "bg-slate-500",
    badgeClassName: "bg-slate-100 text-slate-700",
  },
  ROTASI: {
    label: "Rotasi",
    dotClassName: "bg-violet-600",
    badgeClassName: "bg-violet-100 text-violet-700",
  },
  PINDAH_TRUK: {
    label: "Pindah truk",
    dotClassName: "bg-violet-600",
    badgeClassName: "bg-violet-100 text-violet-700",
  },
  TUKAR_SEREP: {
    label: "Tukar serep",
    dotClassName: "bg-sky-600",
    badgeClassName: "bg-sky-100 text-sky-800",
  },
  INSPEKSI: {
    label: "Inspeksi",
    dotClassName: "bg-emerald-600",
    badgeClassName: "bg-emerald-100 text-emerald-800",
  },
  TAMBAL: {
    label: "Tambal",
    dotClassName: "bg-amber-600",
    badgeClassName: "bg-amber-100 text-amber-800",
  },
  VULKANISIR: {
    label: "Vulkanisir",
    dotClassName: "bg-amber-600",
    badgeClassName: "bg-amber-100 text-amber-800",
  },
  OVERRIDE: {
    label: "Toleransi",
    dotClassName: "bg-amber-600",
    badgeClassName: "bg-amber-100 text-amber-800",
  },
  AFKIR: {
    label: "Afkir",
    dotClassName: "bg-red-600",
    badgeClassName: "bg-red-100 text-red-700",
  },
  DIMUSNAHKAN: {
    label: "Dimusnahkan",
    dotClassName: "bg-red-600",
    badgeClassName: "bg-red-100 text-red-700",
  },
  DIJUAL: {
    label: "Dijual",
    dotClassName: "bg-violet-600",
    badgeClassName: "bg-violet-100 text-violet-700",
  },
};

/** Event yang mengubah lokasi ban (isi Log Mutasi & Rotasi) */
export const MUTATION_EVENT_TYPES: ReadonlySet<TireEventType> = new Set([
  "INSTALLED",
  "REMOVED",
  "ROTATED",
  "TRANSFERRED",
  "SPARE_SWAP",
  "SENT_TO_RETREAD",
  "RETREADED",
  "MARKED_AFKIR",
  "DISPOSED_SCRAPPED",
  "DISPOSED_SOLD",
]);

export type MutationFilter =
  | "ALL"
  | "PASANG"
  | "LEPAS"
  | "ROTASI"
  | "TUKAR_SEREP"
  | "VULKANISIR"
  | "AFKIR";

export const MUTATION_FILTER_KINDS: Record<
  Exclude<MutationFilter, "ALL">,
  { label: string; kinds: TireEventKind[] }
> = {
  PASANG: { label: "Pasang", kinds: ["PASANG"] },
  LEPAS: { label: "Lepas", kinds: ["LEPAS"] },
  ROTASI: { label: "Rotasi", kinds: ["ROTASI", "PINDAH_TRUK"] },
  TUKAR_SEREP: { label: "Tukar serep", kinds: ["TUKAR_SEREP"] },
  VULKANISIR: { label: "Vulkanisir", kinds: ["VULKANISIR"] },
  AFKIR: { label: "Afkir", kinds: ["AFKIR", "DIMUSNAHKAN", "DIJUAL"] },
};

export const MUTATION_RANGE_OPTIONS = [
  { value: "7", label: "7 hari terakhir" },
  { value: "30", label: "30 hari terakhir" },
  { value: "90", label: "3 bulan terakhir" },
  { value: "ALL", label: "Semua waktu" },
];

export const TIRE_LOCATION_STYLES: Record<
  TireLifecycleLocationStatus,
  { label: string; badgeClassName: string; dotClassName: string }
> = {
  MOUNTED: {
    label: "Terpasang",
    badgeClassName: "bg-emerald-100 text-emerald-800",
    dotClassName: "bg-emerald-600",
  },
  WAREHOUSE: {
    label: "Di gudang",
    badgeClassName: "bg-sky-100 text-sky-800",
    dotClassName: "bg-sky-600",
  },
  RETREAD: {
    label: "Vulkanisir",
    badgeClassName: "bg-amber-100 text-amber-800",
    dotClassName: "bg-amber-600",
  },
  PENDING_DISPOSAL: {
    label: "Menunggu status akhir",
    badgeClassName: "bg-orange-100 text-orange-800",
    dotClassName: "bg-orange-600",
  },
  DISPOSED_SCRAPPED: {
    label: "Dimusnahkan",
    badgeClassName: "bg-red-100 text-red-800",
    dotClassName: "bg-red-600",
  },
  DISPOSED_SOLD: {
    label: "Dijual",
    badgeClassName: "bg-violet-100 text-violet-800",
    dotClassName: "bg-violet-600",
  },
};

export const TIRE_LOCATION_FILTER_ORDER: TireLifecycleLocationStatus[] = [
  "MOUNTED",
  "WAREHOUSE",
  "RETREAD",
  "PENDING_DISPOSAL",
  "DISPOSED_SCRAPPED",
  "DISPOSED_SOLD",
];

/** Lokasi non-roda ditampilkan sebagai "tempat" (garis putus-putus) */
export const PLACE_POSITION_LABELS: Record<string, string> = {
  GUDANG: "Gudang",
  VULKANISIR: "Vulkanisir",
  AFKIR: "Afkir",
};

export const MAX_PUNCTURES = 3;
export const EXPIRY_WARNING_DAYS = 30;
