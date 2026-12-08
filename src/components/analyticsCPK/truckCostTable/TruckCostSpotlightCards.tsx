// src/components/analyticsCPK/TruckCostSpotlightCards.tsx
import { Flame, Gauge, History, Wallet } from "lucide-react";
import type { TruckCostSpotlightCardsProps } from "@/types/TireAnalyticsView";

export default function TruckCostSpotlightCards({
  highestCostTruck,
  longestServiceLifeTruck,
  canViewFinancials,
}: TruckCostSpotlightCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="relative overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/80 via-white to-amber-50/50 p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-black text-rose-700">
              <Flame size={14} className="text-rose-600 fill-rose-500" />
              Beban Biaya Operasional Tertinggi
            </div>
            <h4 className="text-xl font-black text-slate-900 pt-1">
              {highestCostTruck ? highestCostTruck.unitCode : "-"}
            </h4>
            <p className="text-xs font-medium text-slate-500">
              {highestCostTruck
                ? `${highestCostTruck.plateNumber} • ${highestCostTruck.brand}`
                : "Belum ada data unit"}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-500/25">
            <Wallet size={24} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-rose-100 pt-3">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Total Biaya Ban
            </p>
            <p className="text-sm font-black text-rose-600">
              {canViewFinancials
                ? `Rp ${highestCostTruck ? highestCostTruck.totalTireCost.toLocaleString("id-ID") : 0}`
                : "Terproteksi"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Ban Terpasang
            </p>
            <p className="text-sm font-black text-slate-800">
              {highestCostTruck ? `${highestCostTruck.totalTires} Roda` : "-"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Supir Utama
            </p>
            <p className="text-sm font-black text-slate-800 truncate">
              {highestCostTruck ? highestCostTruck.driver : "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/50 p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-700">
              <History size={14} className="text-sky-600" />
              Masa Pakai &amp; Jam Terbang Terpanjang
            </div>
            <h4 className="text-xl font-black text-slate-900 pt-1">
              {longestServiceLifeTruck ? longestServiceLifeTruck.unitCode : "-"}
            </h4>
            <p className="text-xs font-medium text-slate-500">
              {longestServiceLifeTruck
                ? `${longestServiceLifeTruck.plateNumber} • ${longestServiceLifeTruck.brand}`
                : "Belum ada data unit"}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-500/25">
            <Gauge size={24} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sky-100 pt-3">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Total Odometer
            </p>
            <p className="text-sm font-black text-sky-600">
              {longestServiceLifeTruck
                ? `${longestServiceLifeTruck.currentOdometer.toLocaleString("id-ID")} KM`
                : "0 KM"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Rata-rata Usia Ban
            </p>
            <p className="text-sm font-black text-slate-800">
              {longestServiceLifeTruck
                ? `${longestServiceLifeTruck.averageTireKmRun.toLocaleString("id-ID")} KM`
                : "0 KM"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Supir Utama
            </p>
            <p className="text-sm font-black text-slate-800 truncate">
              {longestServiceLifeTruck ? longestServiceLifeTruck.driver : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
