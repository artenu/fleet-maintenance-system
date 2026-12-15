// src/components/purchasing/PayablesCards.tsx
import { FactCard } from "@/components/common";
import type { PayablesSummaryDto } from "@/types/apiDtos";
import { formatRupiah } from "@/utils/sparepart";

/** Ringkasan utang ke supplier */
export default function PayablesCards({ summary }: { summary: PayablesSummaryDto }) {
  return (
    <div className="grid grid-cols-4 gap-3 bg-white">
      <FactCard label="Utang belum dibayar" value={formatRupiah(summary.outstandingTotal)} />
      <FactCard
        label="Terlambat"
        value={formatRupiah(summary.overdueTotal)}
        sub={`${summary.overdueCount} tagihan`}
        valueClassName={summary.overdueCount > 0 ? "text-red-700" : "text-slate-900"}
      />
      <FactCard
        label="Jatuh tempo minggu ini"
        value={formatRupiah(summary.dueThisWeekTotal)}
        sub={`${summary.dueThisWeekCount} tagihan`}
        valueClassName={summary.dueThisWeekCount > 0 ? "text-amber-700" : "text-slate-900"}
      />
      <FactCard label="Ditahan" value={`${summary.onHoldCount} tagihan`} sub="Selisih dengan PO / barang diterima" />
    </div>
  );
}
