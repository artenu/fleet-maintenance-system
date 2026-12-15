import { FileClock } from "lucide-react";
import { Button } from "@/components/common";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import { formatDateTime } from "@/utils/vehicleInspection";

interface DraftResumeBannerProps {
  draft: VehicleInspectionDto;
  onResume: (draft: VehicleInspectionDto) => void;
}

/** Unit terpilih masih punya draft BAP di server */
export default function DraftResumeBanner({
  draft,
  onResume,
}: DraftResumeBannerProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
      <div className="flex items-center gap-3 text-sm text-blue-900">
        <FileClock size={18} className="shrink-0" />
        <span>
          Ada draft <strong>{draft.inspectionNumber}</strong> untuk{" "}
          {draft.vehicle.code}, terakhir disimpan{" "}
          {formatDateTime(draft.updatedAt)}.
        </span>
      </div>
      <Button variant="outline" onClick={() => onResume(draft)}>
        Lanjutkan draft
      </Button>
    </div>
  );
}
