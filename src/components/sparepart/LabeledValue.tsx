// src/components/sparepart/LabeledValue.tsx
import type { ReactNode } from "react";

/** Pasangan label kecil + nilai, untuk ringkasan di modal */
export default function LabeledValue({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className="text-sm font-semibold text-slate-900">{children}</span>
    </div>
  );
}
