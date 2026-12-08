// src/components/tireDetail/WheelPositionDiagram.tsx

/** FROM = posisi asal (garis putus oranye), TO = posisi baru (gelap), SWAP = bertukar posisi (ungu) */
export type WheelMark = "FROM" | "TO" | "SWAP";

const HEAD_ROWS = [
  [["H1"], ["H2"]],
  [
    ["H3", "H4"],
    ["H5", "H6"],
  ],
];

const CHASSIS_ROWS = [
  [
    ["C1", "C2"],
    ["C3", "C4"],
  ],
  [
    ["C5", "C6"],
    ["C7", "C8"],
  ],
  [
    ["C9", "C10"],
    ["C11", "C12"],
  ],
];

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

function getChassisRows(marks: Record<string, WheelMark>) {
  const usesThirdAxle = ["C9", "C10", "C11", "C12"].some((c) => marks[c]);
  return usesThirdAxle ? CHASSIS_ROWS : CHASSIS_ROWS.slice(0, 2);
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
  const rows = isChassis ? getChassisRows(marks) : HEAD_ROWS;
  return (
    <div
      className={`flex flex-col items-center gap-2 ${
        framed ? "rounded-xl border border-slate-200 px-3 py-2.5" : "pt-2"
      }`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {isChassis ? "Sasis" : "Depan"}
      </span>
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex w-[150px] justify-between">
          {row.map((side) => (
            <span key={side.join("-")} className="flex gap-[3px]">
              {side.map((code) => (
                <Wheel key={code} code={code} mark={marks[code]} />
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
