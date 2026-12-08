// src/components/dashboard/TireStockCard.tsx
import { Card } from "@/components/common";
import type { TireStockSummary } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";

function getNeedBreakdown(stock: TireStockSummary): string {
  const parts: string[] = [];
  if (stock.dangerCount > 0) {
    parts.push(`${stock.dangerCount} berbahaya`);
  }
  if (stock.expiringCount > 0) {
    parts.push(`${stock.expiringCount} habis masa pakai`);
  }
  return parts.length > 0
    ? parts.join(" + ")
    : "Tidak ada ban yang harus diganti";
}

/** Stok ban gudang vs kebutuhan 30 hari */
export default function TireStockCard({ stock }: { stock: TireStockSummary }) {
  const isEnough = stock.remaining >= 0;
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-base font-extrabold text-slate-900">
        Stok ban siap pakai
      </h2>
      <div className="flex items-baseline gap-2">
        <strong className="text-3xl font-extrabold text-slate-900">
          {stock.readyCount}
        </strong>
        <span className="text-[13px] text-slate-500">
          ban di gudang · {stock.newCount} baru (R0), {stock.retreadCount}{" "}
          vulkanisir
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="flex justify-between text-sm text-slate-700">
          Kebutuhan 30 hari
          <strong className="text-slate-900">{stock.needCount} ban</strong>
        </span>
        <span className="text-[13px] text-slate-500">
          {getNeedBreakdown(stock)}
        </span>
      </div>
      <div
        className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] ${
          isEnough
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-red-200 bg-red-50 text-red-800"
        }`}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${isEnough ? "bg-emerald-600" : "bg-red-600"}`}
        />
        <span>
          <strong>{isEnough ? "Cukup" : "Kurang"}</strong>{" "}
          {isEnough
            ? `· sisa ${stock.remaining} ban setelah penggantian`
            : `· perlu ${-stock.remaining} ban lagi`}
        </span>
      </div>
    </Card>
  );
}
