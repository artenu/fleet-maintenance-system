// src/types/TruckCouplingView/TruckCouplingViewTypes.ts
import type { AtmsStatusDto } from "@/types/apiDtos";
import type {
  TruckFleetTireItem,
  ChassisTrailerAsset,
  ChassisType,
} from "@/types/TireManagement/tires";

export type ChangeChassisAxle = (
  chassis: ChassisTrailerAsset,
  axleType: ChassisType,
) => void;

/**
 * Prop interface untuk komponen TruckCouplingView (Drop & Hook)
 */
export interface TruckCouplingViewProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  isSaving?: boolean;
  /** Hanya ada di mode API; kalau ATMS terhubung, halaman hanya untuk dilihat */
  atmsStatus?: AtmsStatusDto;
  isSyncingAtms?: boolean;
  onSyncAtms?: () => void;
  isSavingAxle?: boolean;
  /** Kosong di mode mock: jumlah sumbu hanya bisa diubah lewat BE */
  onChangeAxle?: ChangeChassisAxle;
  onCouple: (truckId: string, chassis: ChassisTrailerAsset) => void;
  onUncouple: (truckId: string) => void;
}

export type CouplingFilter =
  "ALL" | "20FT" | "40FT" | "INCOMPLETE" | "NO_CHASSIS" | "STANDBY";

export type CouplingSortKey =
  "truck" | "driver" | "chassis" | "tires" | "odometer";

/** Satu baris tabel: truk (dengan / tanpa sasis), atau sasis yang tidak dibawa truk */
export interface CouplingRow {
  id: string;
  truck: TruckFleetTireItem | null;
  chassis: ChassisTrailerAsset | null;
  /** Tanpa ban serep */
  installedTires: number;
  expectedTires: number;
}

/** Aksi per baris; aksi yang tidak diizinkan untuk role ini tidak diisi */
export interface CouplingRowActions {
  onChangeAxle?: ChangeChassisAxle;
  onHook?: (truckId: string) => void;
  onUncouple?: (truckId: string) => void;
}

/**
 * Props untuk hook useTruckCoupling
 */
export interface UseTruckCouplingProps {
  truckList: TruckFleetTireItem[];
  chassisList: ChassisTrailerAsset[];
  onCouple: (truckId: string, chassis: ChassisTrailerAsset) => void;
  onUncouple: (truckId: string) => void;
}

/**
 * Return type untuk hook useTruckCoupling
 */
export interface UseTruckCouplingReturn {
  isHookModalOpen: boolean;
  setIsHookModalOpen: (open: boolean) => void;
  selectedTruckId: string;
  setSelectedTruckId: (id: string) => void;
  selectedChassisId: string;
  setSelectedChassisId: (id: string) => void;
  overrideWheelConfig: ChassisType;
  setOverrideWheelConfig: (config: ChassisType) => void;
  availableChassis: ChassisTrailerAsset[];
  handleOpenHookModal: (truckId: string) => void;
  handleExecuteHook: () => void;
}

/**
 * Props untuk komponen HookChassisModal di components/truckCoupling
 */
export interface HookChassisModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTruckId: string;
  truckUnitCode: string;
  selectedChassisId: string;
  onSelectedChassisIdChange: (id: string) => void;
  overrideWheelConfig: ChassisType;
  onOverrideWheelConfigChange: (config: ChassisType) => void;
  availableChassis: ChassisTrailerAsset[];
  onConfirmHook: () => void;
}
