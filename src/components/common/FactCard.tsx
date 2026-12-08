// src/components/common/FactCard.tsx
import type { ReactNode } from "react";

interface FactCardProps {
  label: string;
  value: string;
  sub?: string;
  /** Warna teks nilai utama (default gelap) */
  valueClassName?: string;
  children?: ReactNode;
}

/** Kartu fakta kecil: LABEL kecil, nilai tebal, keterangan satu baris */
export default function FactCard({
  label,
  value,
  sub,
  valueClassName = "text-slate-900",
  children,
}: FactCardProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 p-4">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className={`text-lg font-extrabold ${valueClassName}`}>
        {value}
      </span>
      {sub && <span className="text-[13px] text-slate-600">{sub}</span>}
      {children}
    </div>
  );
}
