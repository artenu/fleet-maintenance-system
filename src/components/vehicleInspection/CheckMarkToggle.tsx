// src/components/vehicleInspection/CheckmarkToggle.tsx
import { Check } from "lucide-react";

interface CheckmarkToggleProps {
  isGood: boolean;
  /** null = belum diisi */
  statusLabel: string | null;
  onToggle: () => void;
}

const TONE = {
  good: "border-emerald-500 bg-emerald-500 text-white shadow-xs hover:bg-emerald-600",
  defect: "border-rose-400 bg-rose-100 text-rose-700 hover:bg-rose-200",
  empty: "border-slate-300 bg-white hover:bg-slate-100",
};

export default function CheckmarkToggle({
  isGood,
  statusLabel,
  onToggle,
}: CheckmarkToggleProps) {
  const tone = isGood ? "good" : statusLabel ? "defect" : "empty";
  return (
    <button
      type="button"
      onClick={onToggle}
      title={
        isGood
          ? "Kondisi Baik (Klik jika ada kendala)"
          : "Klik untuk setel Baik"
      }
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition-all cursor-pointer ${TONE[tone]}`}>
      {isGood ? (
        <Check size={14} strokeWidth={3} />
      ) : (
        <span className="text-[10px] font-black">{statusLabel}</span>
      )}
    </button>
  );
}
