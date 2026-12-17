// src/types/TireInventoryView/TireInventoryViewTypes.ts
import type { Notify } from "@/types/SparepartView";
import type {
  TireDisposalPayload,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type {
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";

/** Area Afkir & Scrap */
export interface ScrapTiresViewProps {
  lifecycleRecords: TireLifecycleRecord[];
  onDisposeTire: (payload: TireDisposalPayload) => void;
  /** Data BE: tampilkan Ajukan jual */
  isApi?: boolean;
  notify: Notify;
}

/** Stok & Gudang Ban (data BE juga menampilkan tab Perlu dibeli & PO ban) */
export interface TireInventoryViewProps extends ScrapTiresViewProps {
  truckList: TruckFleetTireItem[];
  warehouseTires: TireAsset[];
  onReceiveNewTire?: () => void;
  onReturnFromRetread?: (tireId: string) => void;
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
