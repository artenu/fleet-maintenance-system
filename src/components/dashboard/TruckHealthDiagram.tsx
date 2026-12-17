// src/components/dashboard/TruckHealthDiagram.tsx
import { TIRE_LEVEL_WHEEL_CLASSES } from "@/constants/dashboard";
import { HEAD_AXLE_ROWS } from "@/constants/truck/axleRows";
import type { TruckTireSummary } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { WheelPosition } from "@/types/TireManagement/tires";

function Wheel({
  code,
  status,
}: {
  code: WheelPosition;
  status: TruckTireSummary["headStatus"][WheelPosition];
}) {
  const className = status
    ? TIRE_LEVEL_WHEEL_CLASSES[status]
    : "border border-dashed border-slate-300 bg-slate-50 text-slate-400";
  return (
    <span
      className={`inline-flex h-6 w-[34px] items-center justify-center rounded-md text-[10px] font-extrabold ${className}`}
    >
      {code}
    </span>
  );
}

function WheelSide({
  codes,
  headStatus,
}: {
  codes: WheelPosition[];
  headStatus: TruckTireSummary["headStatus"];
}) {
  return (
    <span className="flex gap-1">
      {codes.map((code) => (
        <Wheel key={code} code={code} status={headStatus[code]} />
      ))}
    </span>
  );
}

/**
 * Diagram kepala truk, susunan roda sama dengan Digital Twin:
 * hijau baik, kuning perlu dicek, merah berbahaya, putus-putus kosong
 */
export default function TruckHealthDiagram({
  headStatus,
}: {
  headStatus: TruckTireSummary["headStatus"];
}) {
  return (
    <div className="flex flex-col items-center gap-3 pt-2">
      {HEAD_AXLE_ROWS.map(([left, right]) => (
        <div key={left[0]} className="flex w-[190px] items-center gap-1">
          <WheelSide codes={left} headStatus={headStatus} />
          <span className="h-1 flex-1 rounded-full bg-slate-200" />
          <WheelSide codes={right} headStatus={headStatus} />
        </div>
      ))}
    </div>
  );
}
