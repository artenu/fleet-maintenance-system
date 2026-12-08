// src/data/mockVehicleInspections.ts
// BAP terakhir per truk (≈ GET /vehicle-inspections?latest=true), selaras tanggal di mockTires
import type { LatestVehicleInspection } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

export const mockLatestVehicleInspections: LatestVehicleInspection[] = [
  {
    id: "BAP-TRK-001-NOV",
    truckId: "TRK-001",
    inspectionNumber: "BAP/2026/11/0001",
    inspectedAt: "2026-11-05",
    isFitForDispatch: true,
    totalDefects: 0,
    mainDefect: null,
    surveyorName: "Eko Wahyudi",
  },
  {
    id: "BAP-TRK-003-SEP",
    truckId: "TRK-003",
    inspectionNumber: "BAP/2026/09/0003",
    inspectedAt: "2026-09-15",
    isFitForDispatch: false,
    totalDefects: 2,
    mainDefect: "lampu rem rusak berat",
    surveyorName: "Bambang Sudiro",
  },
  {
    id: "BAP-TRK-005-NOV",
    truckId: "TRK-005",
    inspectionNumber: "BAP/2026/11/0005",
    inspectedAt: "2026-11-24",
    isFitForDispatch: true,
    totalDefects: 0,
    mainDefect: null,
    surveyorName: "Budi Santoso",
  },
];
