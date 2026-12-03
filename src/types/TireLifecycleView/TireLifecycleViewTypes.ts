// src/types/TireLifecycleView/TireLifecycleViewTypes.ts
import type {
  TireAsset,
  RetreadStatus,
  RetreadCycleKey,
  WheelPosition,
} from "@/types/TireManagement/tires";

/**
 * Jenis event siklus hidup ban (1:1 dengan tabel `tire_events` di ERD)
 */
export type TireEventType =
  | "PURCHASED"
  | "RECEIVED_TO_WAREHOUSE"
  | "INSTALLED"
  | "REMOVED"
  | "ROTATED"
  | "TRANSFERRED"
  | "SPARE_SWAP"
  | "INSPECTED"
  | "PUNCTURE_REPAIRED"
  | "SENT_TO_RETREAD"
  | "RETREADED"
  | "OVERRIDE_APPROVED"
  | "MARKED_AFKIR"
  | "DISPOSED_SCRAPPED"
  | "DISPOSED_SOLD";

/**
 * Status akhir resmi ban saat masa pakainya berakhir (MOM 23-11-2026 #7)
 */
export type TireFinalDisposition = "SCRAPPED" | "SOLD";

/**
 * Status lokasi / siklus hidup terkini ban
 */
export type TireLifecycleLocationStatus =
  | "MOUNTED"
  | "WAREHOUSE"
  | "RETREAD"
  | "PENDING_DISPOSAL"
  | "DISPOSED_SCRAPPED"
  | "DISPOSED_SOLD";

export type TireLifecycleStatusFilter =
  | "ALL"
  | TireLifecycleLocationStatus;

/**
 * Catatan event riwayat append-only per unit ban (`tire_events`)
 */
export interface TireLifecycleEvent {
  id: string;
  tireId: string;
  serialNumber: string;
  eventType: TireEventType;
  eventDate: string;
  fromPosition?: WheelPosition | string | null;
  toPosition?: WheelPosition | string | null;
  plateNumberSnapshot?: string | null;
  unitCodeSnapshot?: string | null;
  odometerKm?: number;
  kmDelta?: number;
  physicalPercent?: number;
  retreadStatusBefore?: RetreadStatus;
  retreadStatusAfter?: RetreadStatus;
  retreadCycle?: RetreadCycleKey;
  amount?: number;
  notes: string;
  actorName: string;
}

/**
 * Profil historis terpadu per unit ban (Identitas -> Kondisi Awal -> Status Terakhir -> Status Akhir)
 */
export interface TireLifecycleRecord {
  tireId: string;
  serialNumber: string;
  brand: string;
  size: string;
  productionYear: number;
  purchaseDate: string;
  purchasePrice?: number;
  supplierName?: string;

  // Pemasangan & Kondisi Awal
  initialPlateNumber: string | null;
  initialUnitCode: string | null;
  initialPosition: WheelPosition | null;
  initialPhysicalPercent: number | null;
  initialInstallDate: string | null;

  // Kondisi & Lokasi Terakhir
  currentLocationStatus: TireLifecycleLocationStatus;
  currentPlateNumber: string | null;
  currentUnitCode: string | null;
  currentPosition: WheelPosition;
  currentRetreadStatus: RetreadStatus;
  lastPhysicalPercent: number;
  lastInspectionDate: string | null;
  accumulatedKm: number;
  totalPunctures: number;
  expiryDate: string | null;

  // Status Akhir (Afkir/Dimusnahkan atau Dijual)
  finalDisposition: TireFinalDisposition | null;
  disposedAt: string | null;
  disposalReason: string | null;
  salePrice?: number;
  buyerName?: string | null;

  // Timeline Lengkap Event
  events: TireLifecycleEvent[];
  sourceTire: TireAsset;
}

export interface TireDisposalPayload {
  tireId: string;
  serialNumber: string;
  disposition: TireFinalDisposition;
  disposedAt: string;
  reason: string;
  buyerName?: string;
  salePrice?: number;
}

export interface TireLifecycleMetrics {
  totalTires: number;
  mountedCount: number;
  warehouseCount: number;
  pendingDisposalCount: number;
  scrappedCount: number;
  soldCount: number;
}

export interface TireLifecycleTableProps {
  records: TireLifecycleRecord[];
  totalCount: number;
  searchTerm: string;
  onSearchTermChange: (val: string) => void;
  statusFilter: TireLifecycleStatusFilter;
  onStatusFilterChange: (val: TireLifecycleStatusFilter) => void;
  brandFilter: string;
  onBrandFilterChange: (val: string) => void;
  brandOptions: string[];
  canViewFinancials: boolean;
  onSelectRecord: (record: TireLifecycleRecord) => void;
  onOpenDisposalModal: (record: TireLifecycleRecord) => void;
}

export interface TireLifecycleDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: TireLifecycleRecord | null;
  canViewFinancials: boolean;
  onOpenDisposalModal: (record: TireLifecycleRecord) => void;
}

export interface TireDisposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: TireLifecycleRecord | null;
  canViewFinancials: boolean;
  onConfirmDisposal: (payload: TireDisposalPayload) => void;
}
