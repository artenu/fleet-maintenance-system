// src/components/digitalTwin/wheelDetail/WheelActionButtons.tsx
import {
  RotateCw,
  ClipboardCheck,
  Disc3,
  Wrench,
  Trash2,
  Lock,
} from "lucide-react";
import { Button, Badge } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { USE_API_DATA } from "@/lib/api-client";
import type { WheelActionButtonsProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Baris tombol aksi lapangan (RBAC-aware):
 * Rotasi, Audit Fisik, Swap Serep Darurat, Toleransi +5.000 KM, & Afkir
 */
export default function WheelActionButtons({
  slot,
  isSaving = false,
  onOpenInspection,
  onOpenRotation,
  onQuickSwapSpare,
  onOpenOverrideModal,
  onRemoveToAfkir,
}: WheelActionButtonsProps) {
  const permissions = usePermissions();
  const isSpareSlot = slot.position === "S1";
  const hasTire = Boolean(slot.tire);

  if (!hasTire) {
    return null;
  }

  const canWorkshop = permissions.canOperateWorkshopTires;
  const canInspect = permissions.canInspectTires;
  const canOverride = permissions.canOverrideTire;

  if (!canWorkshop && !canInspect && !canOverride) {
    return (
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
          <Lock size={13} className="text-slate-400 shrink-0" />
          <span>Mode lihat saja (aksi bengkel/inspeksi tidak diizinkan).</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 pt-2 border-t border-slate-100">
      {/* Baris 1: Tombol Aksi Lapangan Reguler */}
      {(canWorkshop || canInspect) && (
        <div className="grid grid-cols-2 gap-2">
          {canWorkshop && (
            <Button
              variant="outline"
              size="sm"
              icon={RotateCw}
              disabled={isSaving}
              onClick={onOpenRotation}>
              {USE_API_DATA ? "Rotasi / Lepas Ban" : "Rotasi Ban"}
            </Button>
          )}
          {canInspect && (
            <Button
              variant="primary"
              size="sm"
              icon={ClipboardCheck}
              disabled={isSaving}
              onClick={onOpenInspection}
              className={!canWorkshop ? "col-span-2" : ""}>
              Audit Fisik
            </Button>
          )}
        </div>
      )}

      {/* Baris 2: Tombol Emergency Roadside Swap & Toleransi Kepala Mekanik */}
      {slot.tire && (canWorkshop || canOverride) && (
        <div className="grid grid-cols-2 gap-2">
          {!isSpareSlot && canWorkshop && (
            <Button
              variant="outline"
              size="sm"
              icon={Disc3}
              disabled={isSaving}
              onClick={onQuickSwapSpare}
              title="Tukar cepat dengan Ban Serep S1 saat kondisi darurat"
              className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100">
              Swap Serep (S1)
            </Button>
          )}

          {canOverride &&
            (!slot.tire.isMechanicOverridden ? (
              <Button
                variant="outline"
                size="sm"
                icon={Wrench}
                disabled={isSaving}
                onClick={onOpenOverrideModal}
                title="Berikan toleransi +5.000 KM jika kondisi fisik tapak masih tebal"
                className={`border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 ${
                  isSpareSlot || !canWorkshop ? "col-span-2" : ""
                }`}>
                +5.000 KM
              </Button>
            ) : (
              <Badge
                variant="warning"
                className={`flex items-center justify-center ${
                  isSpareSlot || !canWorkshop ? "col-span-2" : ""
                }`}>
                Toleransi Aktif
              </Badge>
            ))}
        </div>
      )}

      {/* Baris 3: Lepas & Afkirkan Ban langsung ke Area Scrap Gudang + Riwayat Mutasi */}
      {slot.tire && permissions.canAfkirTire && onRemoveToAfkir && (
        <Button
          variant="outline"
          size="sm"
          icon={Trash2}
          disabled={isSaving}
          onClick={onRemoveToAfkir}
          className="w-full border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:border-rose-300 font-bold">
          Lepas &amp; Afkirkan Ban ke Gudang Scrap
        </Button>
      )}
    </div>
  );
}
