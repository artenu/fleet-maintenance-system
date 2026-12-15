// src/components/analyticsCPK/tireAnalyticsTable/TireAnalyticsInsightBanner.tsx
import { Lightbulb } from "lucide-react";
import { MIN_AVERAGE_KM } from "@/utils/analyticsCPK";

/**
 * Cara membaca CPK + aturan ban gandar depan
 */
export default function TireAnalyticsInsightBanner() {
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
      <div className="flex items-center gap-2 text-blue-900 font-extrabold text-xs">
        <Lightbulb size={16} className="text-amber-600" />
        <span>Cara membaca angka ini</span>
      </div>
      <ul className="text-xs text-blue-900 space-y-1 list-disc pl-5">
        <li>
          CPK = (harga beli + ongkos vulkanisir) ÷ total KM tempuh. Makin kecil
          makin hemat.
        </li>
        <li>
          CPK turun terus selama ban masih dipakai. Merk dengan rata-rata di
          bawah {MIN_AVERAGE_KM.toLocaleString("id-ID")} KM belum diberi rating.
        </li>
        <li>
          Gandar depan (H1 &amp; H2) tetap hanya untuk ban baru (R0) atau
          maksimal vulkanisir 1x (R1), berapa pun CPK-nya.
        </li>
      </ul>
    </div>
  );
}
