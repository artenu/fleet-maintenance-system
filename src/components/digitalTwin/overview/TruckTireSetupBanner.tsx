// src/components/digitalTwin/TruckTireSetupBanner.tsx
import { CHASSIS_TYPE_INFO } from "@/constants/truck";
import { Info, Sparkles } from "lucide-react";
import { Badge } from "@/components/common";
import type { TruckTireSetupBannerProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Banner peringatan khusus unit baru (0 ban) atau unit dengan slot ban belum lengkap
 */
export default function TruckTireSetupBanner({
  activeTruck,
  hasNoTires,
  isTiresIncomplete,
  isBobTail,
  chassisType,
  expectedTiresCount,
  installedTiresCount,
  missingTiresCount,
  warehouseTiresCount,
}: TruckTireSetupBannerProps) {
  if (!hasNoTires && !isTiresIncomplete) {
    return null;
  }

  const configLabel = isBobTail
    ? "Bobtail (6 Ban)"
    : `${CHASSIS_TYPE_INFO[chassisType].totalTires} Ban`;

  const isEmptyUnit = hasNoTires;
  const Icon = isEmptyUnit ? Sparkles : Info;

  return (
    <div
      className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs animate-in fade-in duration-200 ${
        isEmptyUnit
          ? "border-2 border-dashed border-amber-300 bg-amber-50/80"
          : "border border-blue-200 bg-blue-50/80"
      }`}>
      <div className="flex items-center gap-3.5">
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-md ${
            isEmptyUnit
              ? "bg-amber-500 shadow-amber-500/20"
              : "bg-blue-600 shadow-blue-500/20"
          }`}>
          <Icon size={20} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={isEmptyUnit ? "warning" : "info"}
              className="font-black text-xs">
              {isEmptyUnit
                ? "UNIT BARU TERDETEKSI"
                : "INSTALASI BELUM LENGKAP"}
            </Badge>
            <span
              className={`font-extrabold text-xs sm:text-sm ${
                isEmptyUnit ? "text-amber-950" : "text-blue-950"
              }`}>
              {isEmptyUnit
                ? "Truk Belum Memiliki Ban Terpasang (0 Roda)"
                : `Terdapat ${missingTiresCount} Slot Roda Kosong Belum Terpasang`}
            </span>
          </div>
          <p
            className={`text-xs mt-1 leading-relaxed ${
              isEmptyUnit ? "text-amber-800" : "text-blue-800"
            }`}>
            {isEmptyUnit ? (
              <>
                Unit <strong>{activeTruck.unitCode}</strong> (
                {activeTruck.plateNumber}) baru didaftarkan ke armada dan belum
                memiliki ban pada gandarnya. Silakan pasang ban dari stok gudang
                pool dengan mengklik kotak roda pada denah di bawah.
              </>
            ) : (
              <>
                Konfigurasi {configLabel} memerlukan {expectedTiresCount} roda
                aktif, saat ini baru terpasang {installedTiresCount} roda. Klik
                slot roda yang kosong pada denah untuk memasang ban dari gudang
                pool.
              </>
            )}
          </p>
        </div>
      </div>

      <Badge
        variant={isEmptyUnit ? "neutral" : "info"}
        className={
          isEmptyUnit
            ? "bg-amber-100 text-amber-800 font-bold px-3 py-1.5 border border-amber-200"
            : "bg-white text-blue-800 font-bold border border-blue-200"
        }>
        {isEmptyUnit
          ? `📦 Stok Gudang: ${warehouseTiresCount} Ban Siap Pasang`
          : `${installedTiresCount} / ${expectedTiresCount} Roda Terpasang`}
      </Badge>
    </div>
  );
}
