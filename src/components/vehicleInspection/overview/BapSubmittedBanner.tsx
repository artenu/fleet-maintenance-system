// src/components/vehicleInspection/overview/BapSubmittedBanner.tsx
import { CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/common";
import type { BapSubmittedBannerProps } from "@/types/VehicleInspection";

/**
 * Banner konfirmasi saat Berita Acara Pemeriksaan (BAP) selesai disahkan
 */
export default function BapSubmittedBanner({
  recordId,
  onPrint,
}: BapSubmittedBannerProps) {
  return (
    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-300">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white">
          <CheckCircle2 size={22} />
        </div>
        <div>
          <p className="text-sm font-black text-emerald-900">
            BAP Inspeksi Fisik #{recordId} Berhasil Disahkan!
          </p>
          <p className="text-xs text-emerald-700">
            Data tersimpan ke sistem. Dokumen BAP siap dicetak untuk arsip pool
            dan supir.
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="primary"
        size="sm"
        icon={Printer}
        onClick={onPrint}
        className="text-xs bg-emerald-700! hover:bg-emerald-800! text-white">
        Cetak Salinan BAP Sekarang
      </Button>
    </div>
  );
}
