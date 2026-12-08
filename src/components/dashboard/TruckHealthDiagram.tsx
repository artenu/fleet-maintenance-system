// src/components/dashboard/TruckHealthDiagram.tsx
import { TIRE_LEVEL_WHEEL_CLASSES } from "@/constants/dashboard";
import type { TruckTireSummary } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { WheelPosition } from "@/types/TireManagement/tires";

const HEAD_ROWS: WheelPosition[][][] = [
  [["H1"], ["H2"]],
  [
    ["H3", "H4"],
    ["H5", "H6"],
  ],
];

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

/** Diagram kepala truk: hijau baik, kuning perlu dicek, merah berbahaya, putus-putus kosong */
export default function TruckHealthDiagram({
  headStatus,
}: {
  headStatus: TruckTireSummary["headStatus"];
}) {
  return (
    <div className="flex flex-col items-center gap-3 pt-2">
      {HEAD_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="flex w-[190px] items-center justify-between"
        >
          {row.map((side) => (
            <span key={side.join("-")} className="flex gap-1">
              {side.map((code) => (
                <Wheel key={code} code={code} status={headStatus[code]} />
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
