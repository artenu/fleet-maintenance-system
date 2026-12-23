// src/components/vehicleInspection/overview/VehicleInspectionHeaderBanner.tsx
import { FileCheck2, Printer } from "lucide-react";
import { Badge, Button } from "@/components/common";
import { DateInput } from "@/components/forms";
import type { VehicleInspectionHeaderBannerProps } from "@/types/VehicleInspection";
import { getTodayDateOnly } from "@/utils/dateLabels";

/**
 * Header halaman BAP Walkaround lengkap dengan pemilih tanggal & tombol cetak A4
 */
export default function VehicleInspectionHeaderBanner({
  inspectionDate,
  isSubmitted,
  onChangeInspectionDate,
  onPrint,
}: VehicleInspectionHeaderBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
      <div className="flex items-center gap-3.5">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
          <FileCheck2 size={24} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Pemeriksaan Fisik Unit &amp; Sasis PT ALN
            </h2>
            {isSubmitted && (
              <Badge variant="success" className="text-[10px] font-bold">
                BAP terkirim
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Formulir digital walkaround sebelum keberangkatan truk (Pre-Trip
            Inspection)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 items-end">
        <div className="w-full sm:w-56">
          <DateInput
            label="Tanggal Inspeksi Truk"
            value={inspectionDate}
            onChange={(e) => onChangeInspectionDate(e.target.value)}
            max={getTodayDateOnly()}
            required
            className="h-9"
          />
        </div>

        <div className="">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={Printer}
            onClick={onPrint}
            className="font-bold rounded-xl w-full h-9">
            Cetak Form A4
          </Button>
        </div>
      </div>
    </div>
  );
}
