// src/components/digitalTwin/PendingFleetTiresBanner.tsx
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/common";
import type { PendingFleetTiresBannerProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Strip notifikasi global unit armada baru (0 ban) atau belum lengkap terpasang
 */
export default function PendingFleetTiresBanner({
  pendingTrucks,
  activeTruckId,
  warehouseTiresCount,
  onSelectTruck,
}: PendingFleetTiresBannerProps) {
  if (pendingTrucks.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-3.5 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-amber-900">
          <AlertTriangle size={15} className="text-amber-600 shrink-0" />
          <span className="text-xs font-extrabold">Perlu Tindakan:</span>
          <Badge variant="warning" className="text-[10px]">
            {pendingTrucks.length} Unit
          </Badge>
        </div>

        <div className="hidden sm:block h-4 w-px bg-amber-300/80" />

        <div className="flex flex-wrap items-center gap-1.5">
          {pendingTrucks.map((item) => {
            const isCurrentActive = item.truck.id === activeTruckId;
            return (
              <button
                key={item.truck.id}
                type="button"
                onClick={() => onSelectTruck?.(item.truck.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  isCurrentActive
                    ? "bg-amber-600 text-white shadow-2xs"
                    : "bg-white border border-amber-300 text-amber-950 hover:bg-amber-100"
                }`}>
                <span>{item.truck.unitCode}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-black uppercase ${
                    isCurrentActive
                      ? "bg-amber-700/70 text-white"
                      : item.hasNoTires
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                  }`}>
                  {item.hasNoTires
                    ? "0 Roda"
                    : `${item.installedCount}/${item.expectedCount}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <span className="text-[11px] font-bold text-amber-900 bg-amber-100/90 px-2.5 py-1 rounded-lg border border-amber-200">
        📦 Stok Gudang: {warehouseTiresCount} Ban
      </span>
    </div>
  );
}
