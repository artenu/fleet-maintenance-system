// src/components/dashboard/TruckLatestStatus.tsx
import { FactCard } from "@/components/common";
import type { FleetTruckRow } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireAsset } from "@/types/TireManagement/tires";
import {
  getAuditCardSub,
  getAuditCellText,
  getBapCardSub,
  getBapCardTitle,
  getChassisTireNote,
  getOdometerCardSub,
  getTireCardSub,
  getTireCardTitle,
  getTruckNotice,
  TEXT_TONE_CLASSES,
} from "@/utils/dashboard";
import { formatKm } from "@/utils/tireDetail";
import TruckHealthDiagram from "./TruckHealthDiagram";

const NOTICE_CLASSES = {
  danger: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
};

interface TruckLatestStatusProps {
  row: FleetTruckRow;
  today: string;
  warehouseTires: TireAsset[];
}

/** Tab "Status terakhir": ban, BAP, audit, odometer + kotak larangan jalan */
export default function TruckLatestStatus({
  row,
  today,
  warehouseTires,
}: TruckLatestStatusProps) {
  const tireTitle = getTireCardTitle(row.tires);
  const bapTitle = getBapCardTitle(row.bap);
  const auditTitle = getAuditCellText(row.audit, today);
  const chassisNote = getChassisTireNote(row.truck, row.tires, row.chassis);
  const notice = getTruckNotice(row, warehouseTires);

  return (
    <div className="flex flex-col gap-3 pt-5">
      <div className="grid grid-cols-2 gap-3">
        <FactCard
          label="Ban terpasang"
          value={tireTitle.text}
          valueClassName={TEXT_TONE_CLASSES[tireTitle.tone]}
          sub={getTireCardSub(row.tires)}
        >
          <TruckHealthDiagram headStatus={row.tires.headStatus} />
          {chassisNote && (
            <span className="pt-1 text-center text-xs text-slate-500">
              {chassisNote}
            </span>
          )}
        </FactCard>
        <FactCard
          label="BAP terakhir"
          value={bapTitle.text}
          valueClassName={TEXT_TONE_CLASSES[bapTitle.tone]}
          sub={getBapCardSub(row.bap)}
        />
        <FactCard
          label="Audit bulan ini"
          value={auditTitle.text}
          valueClassName={TEXT_TONE_CLASSES[auditTitle.tone]}
          sub={getAuditCardSub(row.audit)}
        />
        <FactCard
          label="Odometer"
          value={formatKm(row.truck.currentOdometer)}
          sub={getOdometerCardSub(row.truck)}
        />
      </div>
      {notice && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${NOTICE_CLASSES[notice.tone]}`}
        >
          <strong>{notice.title}</strong> {notice.text}
        </p>
      )}
    </div>
  );
}
