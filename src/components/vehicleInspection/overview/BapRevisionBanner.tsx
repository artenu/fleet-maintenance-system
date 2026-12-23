// src/components/vehicleInspection/overview/BapRevisionBanner.tsx
import { PencilLine } from "lucide-react";
import { Button } from "@/components/common";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import { formatDateTime } from "@/utils/vehicleInspection";

interface BapRevisionBannerProps {
  revision: VehicleInspectionDto;
  isSaving: boolean;
  onCancel: () => void;
}

/** Form sedang merevisi BAP yang sudah dikirim / disetujui */
export default function BapRevisionBanner({
  revision,
  isSaving,
  onCancel,
}: BapRevisionBannerProps) {
  const isApproved = revision.status === "APPROVED";
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
      <div className="flex items-start gap-3 text-sm text-amber-900">
        <PencilLine size={18} className="mt-0.5 shrink-0" />
        <div className="space-y-0.5">
          <p>
            Merevisi <strong>{revision.inspectionNumber}</strong> (
            {revision.vehicle.code}, {formatDateTime(revision.inspectedAt)}).
          </p>
          <p className="text-xs">
            {isApproved
              ? "BAP ini sudah disetujui. Setelah disimpan, statusnya kembali menunggu persetujuan Kepala Mekanik."
              : "Alasan dan setiap perubahan akan tercatat di riwayat aktivitas."}
          </p>
        </div>
      </div>
      <Button variant="outline" onClick={onCancel} disabled={isSaving}>
        Batal edit
      </Button>
    </div>
  );
}
