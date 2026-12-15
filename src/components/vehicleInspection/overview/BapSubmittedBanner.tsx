// src/components/vehicleInspection/overview/BapSubmittedBanner.tsx
import { CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/common";
import type { BapSubmittedBannerProps } from "@/types/VehicleInspection";

/**
 * Banner konfirmasi saat Berita Acara Pemeriksaan (BAP) sudah terkirim
 */
export default function BapSubmittedBanner({
  bapNumber,
  onPrint,
  onNext,
}: BapSubmittedBannerProps) {
  return (
    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-300">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white">
          <CheckCircle2 size={22} />
        </div>
        <div>
          <p className="text-sm font-black text-emerald-900">
            {bapNumber} terkirim
          </p>
          <p className="text-xs text-emerald-700">
            Bagian BAP di audit bulanan unit ini selesai. Menunggu persetujuan
            Kepala Mekanik.
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" icon={Printer} onClick={onPrint}>
          Cetak BAP
        </Button>
        <Button variant="success" onClick={onNext}>
          Isi BAP baru
        </Button>
      </div>
    </div>
  );
}
