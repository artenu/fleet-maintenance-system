// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsInsightBanner.tsx
import { Lightbulb } from "lucide-react";
import type { TireAnalyticsInsightBannerProps } from "@/types/TireAnalyticsView";

/**
 * Panduan kebijakan pengadaan & alokasi gandar berbasis ROI dan CPK
 */
export default function TireAnalyticsInsightBanner({
  canViewFinancials,
}: TireAnalyticsInsightBannerProps) {
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
      <div className="flex items-center gap-2 text-blue-900 font-extrabold text-xs">
        <Lightbulb size={16} className="text-amber-600" />
        <span>Rekomendasi Kebijakan Pengadaan &amp; Alokasi Gandar PT ALN:</span>
      </div>
      <ul className="text-xs text-blue-900 space-y-1 list-disc pl-5">
        <li>
          <strong>Gandar Depan (Steer H1 &amp; H2):</strong> Gunakan Ban Baru
          (R0) atau Maksimal Vulkanisir 1x (R1) dari merk Tier-1 (Super Grip /
          Bridgestone / Michelin) demi keselamatan pengendalian armada
          bermuatan berat.
        </li>
        <li>
          <strong>Gandar Penggerak &amp; Sasis (Drive &amp; Trailer):</strong>{" "}
          Maksimalkan penggunaan <strong>Jasa Retread PT Boxer</strong>{" "}
          {canViewFinancials
            ? "(Rp 950.000) untuk casing yang masih sehat karena menghasilkan CPK paling rendah (Rp 36 - 38 / KM), menghemat hingga 42% anggaran ban tahunan."
            : "untuk casing yang masih sehat guna memperpanjang usia pakai armada secara optimal."}
        </li>
      </ul>
    </div>
  );
}
