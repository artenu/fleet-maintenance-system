// src/hooks/inspection/useBapPrint.ts
// Cetak BAP: nama Kepala Mekanik aktif untuk kolom tanda tangan, dan peringatan bila popup diblokir
import { COMPANY_NAME } from "@/constants/company";
import { useDivisionHeadsQuery } from "@/hooks/queries";
import type { Notify } from "@/types/SparepartView";
import type { BapDocument } from "@/types/VehicleInspection";
import { openBapDocument } from "@/utils/vehicleInspection";

export function useBapPrint(isApi: boolean, notify: Notify) {
  const heads = useDivisionHeadsQuery(isApi);
  const headMechanics = (heads.data ?? [])
    .filter((head) => head.role === "HEAD_MECHANIC")
    .map((head) => head.name);
  // lebih dari satu: belum tahu siapa yang tanda tangan, nama ditulis tangan
  const signerName = headMechanics.length === 1 ? headMechanics[0] : "";

  const printBap = (bap: BapDocument) => {
    if (!openBapDocument(bap, COMPANY_NAME)) {
      notify(
        "warning",
        "Dokumen tidak terbuka",
        "Izinkan popup untuk situs ini, lalu coba lagi.",
      );
    }
  };

  return {
    headMechanicName: headMechanics.join(", "),
    signerName,
    printBap,
  };
}
