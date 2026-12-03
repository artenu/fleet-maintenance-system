// src/data/mockChassisPool.ts
import {
  type ChassisTrailerAsset,
  type TireAsset,
  type WheelPosition,
} from "../types/TireManagement/tires";

function createStandbyChassisTires(
  prefix: string,
  positions: WheelPosition[],
): TireAsset[] {
  return positions.map((pos, idx) => ({
    id: `T-${prefix}-${pos}`,
    serialNumber: `${prefix}-${String(idx + 1).padStart(2, "0")}`,
    brand: "Giti / Gajah Tunggal",
    size: "10.00-20 16PR",
    retreadStatus: "R0",
    currentVehicleId: null,
    currentPosition: pos,
    installOdometer: 0,
    lastInspectionPercent: 90,
    lastInspectionDate: "2026-11-10",
    treadDepthMm: 12.0,
    pressurePsi: 115,
  }));
}

export const mockChassisPoolList: ChassisTrailerAsset[] = [
  // 1. Sasis 20FT Aktif di TRK-001
  {
    id: "CHS-ID-001",
    chassisCode: "CHS-001",
    type: "2_AXLE",
    lengthCategory: "20FT",
    wheelCount: 14,
    attachedHeadId: "TRK-001",
    status: "ATTACHED",
  },
  // 2. Sasis 20FT Aktif di TRK-003
  {
    id: "CHS-ID-005",
    chassisCode: "CHS-005",
    type: "2_AXLE",
    lengthCategory: "20FT",
    wheelCount: 14,
    attachedHeadId: "TRK-003",
    status: "ATTACHED",
  },
  // 3. Sasis 20FT Standby Siap Gandeng (8 ban trailer C1-C8 lengkap siap jalan)
  {
    id: "CHS-ID-20-05",
    chassisCode: "CHS-20-05",
    type: "2_AXLE",
    lengthCategory: "20FT",
    wheelCount: 14,
    attachedHeadId: null,
    status: "STANDALONE_POOL",
    tires: createStandbyChassisTires("CH20", [
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C8",
    ]),
  },
  // 4. Sasis 40FT 3 Sumbu (Standby di Pool)
  {
    id: "CHS-ID-018",
    chassisCode: "CHS-018",
    type: "3_AXLE",
    lengthCategory: "40FT",
    wheelCount: 18,
    attachedHeadId: null,
    status: "STANDALONE_POOL",
    tires: createStandbyChassisTires("CH40A", [
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C8",
      "C9",
      "C10",
      "C11",
      "C12",
    ]),
  },
  // 5. Sasis 40FT 2 Sumbu (Standby di Pool)
  {
    id: "CHS-ID-40-02",
    chassisCode: "CHS-40-02",
    type: "2_AXLE",
    lengthCategory: "40FT",
    wheelCount: 14,
    attachedHeadId: null,
    status: "STANDALONE_POOL",
    tires: createStandbyChassisTires("CH40B", [
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C8",
    ]),
  },
  // 6. Sasis 40FT 3 Sumbu (Standby di Pool)
  {
    id: "CHS-ID-40-03",
    chassisCode: "CHS-40-03",
    type: "3_AXLE",
    lengthCategory: "40FT",
    wheelCount: 18,
    attachedHeadId: null,
    status: "STANDALONE_POOL",
    tires: createStandbyChassisTires("CH40C", [
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C8",
      "C9",
      "C10",
      "C11",
      "C12",
    ]),
  },
  // 7. Sasis 20FT Sedang Perbaikan di Bengkel
  {
    id: "CHS-ID-20-04",
    chassisCode: "CHS-20-04",
    type: "2_AXLE",
    lengthCategory: "20FT",
    wheelCount: 14,
    attachedHeadId: null,
    status: "UNDER_REPAIR",
    tires: [],
  },
  // 8. Sasis 20FT Aktif di TRK-005 (ban C5-C8 belum terpasang di data awal TRK-005)
  {
    id: "CHS-ID-002",
    chassisCode: "CHS-002",
    type: "2_AXLE",
    lengthCategory: "20FT",
    wheelCount: 14,
    attachedHeadId: "TRK-005",
    status: "ATTACHED",
  },
];
