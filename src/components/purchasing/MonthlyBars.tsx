// src/components/purchasing/MonthlyBars.tsx
import { formatRupiah } from "@/utils/sparepart";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

interface MonthlyBarsProps {
  /** 12 nilai, Januari..Desember */
  amounts: number[];
}

/** Batang pembelian per bulan: satu warna, tooltip saat hover, label hanya di bulan tertinggi */
export default function MonthlyBars({ amounts }: MonthlyBarsProps) {
  const max = Math.max(...amounts, 0);
  const peak = max > 0 ? amounts.indexOf(max) : -1;
  return (
    <div className="flex h-56 items-end gap-2 border-b border-slate-200 pt-6" role="img" aria-label="Pembelian per bulan">
      {amounts.map((amount, index) => {
        const height = max > 0 ? Math.max((amount / max) * 100, amount > 0 ? 2 : 0) : 0;
        return (
          <div key={MONTHS[index]} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            {index === peak && (
              <span className="absolute -top-5 whitespace-nowrap text-xs font-bold text-slate-700 group-hover:hidden">
                {formatRupiah(amount)}
              </span>
            )}
            <span className="pointer-events-none absolute -top-12 z-10 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow group-hover:block">
              <strong>{MONTHS[index]}</strong> · {formatRupiah(amount)}
            </span>
            <div className="w-full max-w-10 rounded-t bg-blue-600 transition-colors group-hover:bg-blue-800" style={{ height: `${height}%` }} />
            <span className="absolute -bottom-6 text-xs text-slate-500">{MONTHS[index]}</span>
          </div>
        );
      })}
    </div>
  );
}
