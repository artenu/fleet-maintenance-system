// src/types/VehicleInspection/bapDocumentTypes.ts
import type { PhysicalCheckItem } from "./physicalCheckTypes";
import type { BatteryCheckData } from "./vehicleInspectionTypes";

/** Satu baris checklist di dokumen cetak; null = belum diisi (kotak kosong) */
export interface BapDocumentRow {
  name: string;
  condition: "B" | "R" | "H" | "T" | "RM" | "RB" | null;
  notes: string;
}

/** Isi BAP siap cetak: sama untuk form yang sedang diisi dan BAP dari Riwayat */
export interface BapDocument {
  number: string;
  statusText: string;
  fitnessText: string;
  unit: string;
  chassis: string;
  inspectedAt: string;
  odometer: string;
  location: string;
  driverName: string;
  inspectorName: string;
  /** Kepala Mekanik aktif; kosong = ditulis tangan */
  headMechanicName: string;
  tools: BapDocumentRow[];
  components: Array<BapDocumentRow & { section: PhysicalCheckItem["section"] }>;
  battery: BatteryCheckData | null;
  overallNotes: string;
  photoUrl: string | null;
}
