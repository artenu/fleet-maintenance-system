// src/components/digitalTwin/inspection/InspectionModalTitle.tsx
import { ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/common";
import { getWheelPositionDescription } from "@/constants/truck";
import type { WheelPosition } from "@/types/TireManagement/tires";

interface InspectionModalTitleProps {
  truckUnitCode: string;
  position: WheelPosition;
}

/**
 * Header judul modal inspeksi ban dengan informasi unit & posisi gandar
 */
export default function InspectionModalTitle({
  truckUnitCode,
  position,
}: InspectionModalTitleProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-600 shrink-0">
        <ClipboardCheck size={22} />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-base font-extrabold text-slate-900">
            Audit & Cek Fisik Lapangan Surveyor
          </span>
          <Badge variant="danger">REAL-TIME POOL</Badge>
        </div>
        <p className="text-xs text-slate-500 font-normal mt-0.5">
          Unit Truk: <strong className="text-slate-800">{truckUnitCode}</strong>{" "}
          • Posisi:{" "}
          <strong className="text-blue-700 font-black">{position}</strong> (
          {getWheelPositionDescription(position)})
        </p>
      </div>
    </div>
  );
}
