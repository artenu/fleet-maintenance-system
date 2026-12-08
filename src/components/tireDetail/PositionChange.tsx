// src/components/tireDetail/PositionChange.tsx
import { formatPositionLabel, isPlacePosition } from "@/utils/tireDetail";

interface PositionPillProps {
  position?: string | null;
  isNew?: boolean;
}

/** Pil posisi: roda (abu), posisi baru (gelap), tempat seperti Gudang (garis putus) */
export function PositionPill({ position, isNew = false }: PositionPillProps) {
  const isPlace = isPlacePosition(position);
  const style = isPlace
    ? "border-dashed border-slate-300 bg-white text-slate-600"
    : isNew
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-200 bg-slate-100 text-slate-900";
  return (
    <span
      className={`inline-flex h-[26px] items-center rounded-lg border px-2.5 text-[13px] font-extrabold ${style}`}
    >
      {formatPositionLabel(position)}
    </span>
  );
}

interface PositionChangeProps {
  from?: string | null;
  to?: string | null;
}

/** "H1 → H3" dengan posisi baru ditebalkan */
export default function PositionChange({ from, to }: PositionChangeProps) {
  if (!from) {
    return <PositionPill position={to} isNew />;
  }
  return (
    <span className="inline-flex items-center">
      <PositionPill position={from} />
      <span className="mx-1.5 font-extrabold text-slate-400">→</span>
      <PositionPill position={to} isNew />
    </span>
  );
}
