// src/constants/truck/axleRows.ts
// Susunan roda per sumbu untuk diagram kecil (Log Mutasi, detail ban, modal truk di Dashboard)
import { WHEEL_LAYOUT_CONFIG } from "./tireRules";
import type { WheelPosition } from "@/types/TireManagement/tires";

/** Satu sumbu: roda sisi kiri lalu sisi kanan, urut seperti di layar */
export type AxleRow = [left: WheelPosition[], right: WheelPosition[]];

interface DualAxle {
  outerLeft: WheelPosition;
  innerLeft: WheelPosition;
  innerRight: WheelPosition;
  outerRight: WheelPosition;
}

function toDualRow(axle: DualAxle): AxleRow {
  return [
    [axle.outerLeft, axle.innerLeft],
    [axle.innerRight, axle.outerRight],
  ];
}

// Susunan roda diambil dari konfigurasi Digital Twin agar kiri–kanannya selalu sama
const { head, chassis } = WHEEL_LAYOUT_CONFIG;

export const HEAD_AXLE_ROWS: AxleRow[] = [
  [[head.steerAxle.left], [head.steerAxle.right]],
  toDualRow(head.driveAxle),
];

export const CHASSIS_AXLE_ROWS: AxleRow[] = [
  toDualRow(chassis.axle1),
  toDualRow(chassis.axle2),
  toDualRow(chassis.axle3),
];
