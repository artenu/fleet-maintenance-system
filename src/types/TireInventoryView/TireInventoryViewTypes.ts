// src/types/TireInventoryView/TireInventoryViewTypes.ts
import type {
  TruckFleetTireItem,
  TireAsset,
} from "@/types/TireManagement/tires";
import type {
  TireDisposalPayload,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type { Notify } from "@/types/SparepartView";
import type { SortDirection } from "@/types/components/common/commonTypes";

/**
 * Prop interface untuk komponen TireInventoryView
 */
export interface TireInventoryViewProps {
  truckList: TruckFleetTireItem[];
  warehouseTires: TireAsset[];
  onReceiveNewTire?: () => void;
  /** Data BE: tampilkan tab Perlu dibeli & PO ban dan Ajukan jual */
  isApi?: boolean;
  notify: Notify;
  initialRetreadFilter?: RetreadFilterType;
  lifecycleRecords?: TireLifecycleRecord[];
  onDisposeTire?: (payload: TireDisposalPayload) => void;
  onReturnFromRetread?: (tireId: string) => void;
}

/**
 * Filter status retread / casing ban gudang
 */
export type RetreadFilterType =
  | "ALL"
  | "STANDBY"
  | "R0"
  | "R1"
  | "R2"
  | "R3"
  | "RETREAD"
  | "VULKANISIR"
  | "AFKIR";

/**
 * Props untuk hook useTireInventory
 */
export interface UseTireInventoryProps {
  truckList: TruckFleetTireItem[];
  warehouseTires: TireAsset[];
}

/**
 * Metrik agregat inventaris ban
 */
export interface InventoryMetrics {
  totalMountedTires: number;
  totalWarehouseTires: number;
  r0Count: number;
  retreadCount: number;
  afkirCount: number;
  vulkanisirCount: number;
  averagePhysicalPercent: number;
}

/**
 * Prop interface untuk komponen TireInventoryTable di components/tireInventory
 */
export interface TireInventoryTableProps {
  filteredTires: TireAsset[];
  totalWarehouseTires: number;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  retreadFilter: RetreadFilterType;
  onRetreadFilterChange: (filter: RetreadFilterType) => void;
  selectedBrand: string;
  onSelectedBrandChange: (brand: string) => void;
  brandList: string[];
  canViewFinancials: boolean;
  lifecycleRecords?: TireLifecycleRecord[];
  onSelectLifecycle?: (record: TireLifecycleRecord) => void;
  onOpenDisposal?: (record: TireLifecycleRecord) => void;
  onReturnFromRetread?: (tireId: string) => void;
  /** Ban AFKIR: ajukan dijual ke Finance (hanya data BE) */
  onRequestSale?: (tire: TireAsset) => void;
}

/**
 * Mode penerimaan ban gudang: Pembelian ban baru atau hasil vulkanisir rekanan
 */
export type ReceiveMode = "NEW_PURCHASE" | "RETREAD_RETURN";

/**
 * Prop interface untuk komponen ReceiveTireModal di components/tireInventory
 */
export interface ReceiveTireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReceive: (newTire: TireAsset) => void;
}

/**
 * Kolom tabel Tire Inventory yang mendukung sorting
 */
export type InventorySortKey =
  | "serial"
  | "brand"
  | "casing"
  | "condition"
  | "location"
  | "entryDate"
  | "price";

/**
 * Konfigurasi kolom header tabel Tire Inventory
 */
export interface InventoryTableColumn {
  key: InventorySortKey | "size" | "actions";
  label: string;
  sortable: boolean;
  className?: string;
  financialOnly?: boolean;
}

export interface TireInventoryFiltersProps {
  retreadFilter: RetreadFilterType;
  onRetreadFilterChange: (filter: RetreadFilterType) => void;
  selectedBrand: string;
  onSelectedBrandChange: (brand: string) => void;
  brandList: string[];
}

export interface TireInventoryTableHeaderProps {
  canViewFinancials: boolean;
  getSortDirection: (key: InventorySortKey) => SortDirection | null;
  onSort: (key: InventorySortKey) => void;
}

export interface TireInventoryTableRowProps {
  tire: TireAsset;
  canViewFinancials: boolean;
  canCompleteRetread: boolean;
  canDisposeTire: boolean;
  lifecycleMatch?: TireLifecycleRecord;
  onSelectLifecycle?: (record: TireLifecycleRecord) => void;
  onOpenDisposal?: (record: TireLifecycleRecord) => void;
  onReturnFromRetread?: (tireId: string) => void;
  /** Ban AFKIR: ajukan dijual ke Finance (hanya data BE) */
  onRequestSale?: (tire: TireAsset) => void;
}

export interface TireInventoryTableBodyProps {
  rows: TireAsset[];
  canViewFinancials: boolean;
  canCompleteRetread: boolean;
  canDisposeTire: boolean;
  lifecycleRecords: TireLifecycleRecord[];
  onSelectLifecycle?: (record: TireLifecycleRecord) => void;
  onOpenDisposal?: (record: TireLifecycleRecord) => void;
  onReturnFromRetread?: (tireId: string) => void;
  /** Ban AFKIR: ajukan dijual ke Finance (hanya data BE) */
  onRequestSale?: (tire: TireAsset) => void;
}
