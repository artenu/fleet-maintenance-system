// src/components/tireDetail/WheelPositionDiagram.tsx
import { CHASSIS_AXLE_ROWS, HEAD_AXLE_ROWS } from "@/constants/truck/axleRows";
import type { WheelPosition } from "@/types/TireManagement/tires";

/** FROM = posisi asal (garis putus oranye), TO = posisi baru (gelap), SWAP = bertukar posisi (ungu) */
export type WheelMark = "FROM" | "TO" | "SWAP";

const MARK_CLASSES: Record<WheelMark, string> = {
  FROM: "border border-dashed border-amber-500 bg-amber-50 text-amber-800",
  TO: "bg-slate-900 text-white",
  SWAP: "bg-violet-600 text-white",
};

function Wheel({ code, mark }: { code: string; mark?: WheelMark }) {
  return (
    <span
      className={`inline-flex h-6 w-[30px] items-center justify-center rounded-md text-[10px] font-extrabold ${
        mark
          ? MARK_CLASSES[mark]
          : "border border-slate-200 bg-slate-50 text-slate-400"
      }`}
    >
      {code}
    </span>
  );
}

function WheelSide({
  codes,
  marks,
}: {
  codes: WheelPosition[];
  marks: Record<string, WheelMark>;
}) {
  return (
    <span className="flex gap-[3px]">
      {codes.map((code) => (
        <Wheel key={code} code={code} mark={marks[code]} />
      ))}
    </span>
  );
}

function getChassisRows(marks: Record<string, WheelMark>) {
  const usesThirdAxle = CHASSIS_AXLE_ROWS[2].flat().some((code) => marks[code]);
  return usesThirdAxle ? CHASSIS_AXLE_ROWS : CHASSIS_AXLE_ROWS.slice(0, 2);
}

interface WheelPositionDiagramProps {
  marks: Record<string, WheelMark>;
  framed?: boolean;
}

/** Diagram kecil truk (DEPAN) atau sasis (SASIS) dengan posisi yang ditandai */
export default function WheelPositionDiagram({
  marks,
  framed = false,
}: WheelPositionDiagramProps) {
  const isChassis = Object.keys(marks).some((code) => code.startsWith("C"));
  const rows = isChassis ? getChassisRows(marks) : HEAD_AXLE_ROWS;
  return (
    <div
      className={`flex flex-col items-center gap-2 ${
        framed ? "rounded-xl border border-slate-200 px-3 py-2.5" : "pt-2"
      }`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {isChassis ? "Sasis" : "Depan"}
      </span>
      {rows.map(([left, right]) => (
        <div key={left[0]} className="flex w-[150px] items-center gap-1">
          <WheelSide codes={left} marks={marks} />
          <span className="h-1 flex-1 rounded-full bg-slate-200" />
          <WheelSide codes={right} marks={marks} />
        </div>
      ))}
    </div>
  );
}
