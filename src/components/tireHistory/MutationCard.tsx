// src/components/tireHistory/MutationCard.tsx
import { Card } from "@/components/common";
import { WheelPositionDiagram } from "@/components/tireDetail";
import { TIRE_EVENT_KIND_STYLES } from "@/constants/tireDetail";
import {
  getMutationDetail,
  getMutationMarks,
  getMutationMeta,
  getMutationTitle,
  type MutationEntry,
} from "@/utils/tireDetail";

/** Satu kejadian: label jenis + judul, nomor seri, keterangan, diagram posisi */
export default function MutationCard({ entry }: { entry: MutationEntry }) {
  const style = TIRE_EVENT_KIND_STYLES[entry.kind];
  const marks = getMutationMarks(entry);
  const details = getMutationDetail(entry);

  return (
    <Card className="flex items-center gap-6 px-[18px]! py-4!">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${style.badgeClassName}`}>
            {style.label}
          </span>
          <span className="text-base font-extrabold text-slate-900">
            {getMutationTitle(entry)}
          </span>
        </div>
        <p className="text-sm text-slate-700">
          {details.map((part, index) => (
            <span key={part.serial + index}>
              {index > 0 && ", "}
              <strong className="text-slate-900">{part.serial}</strong>
              {part.text}
            </span>
          ))}
        </p>
        <span className="text-[13px] text-slate-500">
          {getMutationMeta(entry)}
        </span>
      </div>
      {marks && <WheelPositionDiagram marks={marks} framed />}
    </Card>
  );
}
