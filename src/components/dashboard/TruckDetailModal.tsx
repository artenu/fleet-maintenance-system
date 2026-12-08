// src/components/dashboard/TruckDetailModal.tsx
import { useState } from "react";
import { Button, Modal, Tabs, type TabItem } from "@/components/common";
import type { FleetTruckRow } from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import type { TireAsset } from "@/types/TireManagement/tires";
import { buildTruckTimeline, getTruckSubtitle } from "@/utils/dashboard";
import ReadinessBadge from "./ReadinessBadge";
import TruckLatestStatus from "./TruckLatestStatus";
import TruckTimeline from "./TruckTimeline";

type DetailTab = "TIMELINE" | "LATEST";

const DETAIL_TABS: TabItem<DetailTab>[] = [
  { id: "TIMELINE", label: "Timeline" },
  { id: "LATEST", label: "Status terakhir" },
];

interface TruckDetailModalProps {
  row: FleetTruckRow | null;
  today: string;
  warehouseTires: TireAsset[];
  lifecycleRecords: TireLifecycleRecord[];
  onClose: () => void;
  onOpenDigitalTwin: (unitCode: string) => void;
}

function hasTireProblem(row: FleetTruckRow): boolean {
  return (
    row.tires.dangerIssues.length > 0 ||
    row.tires.warningIssues.length > 0 ||
    row.tires.installedCount < row.tires.activeCount
  );
}

/** Modal "Detail truk": Timeline / Status terakhir */
export default function TruckDetailModal({
  row,
  today,
  warehouseTires,
  lifecycleRecords,
  onClose,
  onOpenDigitalTwin,
}: TruckDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>("LATEST");
  if (!row) {
    return null;
  }
  const isLatest = tab === "LATEST";

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="2xl"
      title={
        <span className="flex flex-col gap-1">
          <span className="text-[13px] font-bold text-slate-500">
            Detail truk
          </span>
          <span className="text-2xl font-extrabold">{row.truck.unitCode}</span>
          <span className="text-sm font-medium text-slate-700">
            {getTruckSubtitle(row.truck, row.chassis)}
          </span>
        </span>
      }
      description={
        <span className="mt-3 flex items-center gap-2.5">
          <ReadinessBadge status={row.readiness.status} />
          <span className="text-sm font-bold text-slate-700">
            {row.readiness.detail}
          </span>
        </span>
      }
      footer={
        <div className="flex w-full justify-end gap-2">
          {isLatest ? (
            <>
              <Button variant="outline" onClick={onClose}>
                Tutup
              </Button>
              <Button
                variant="secondary"
                onClick={() => onOpenDigitalTwin(row.truck.unitCode)}
              >
                {hasTireProblem(row)
                  ? "Ganti ban di Digital Twin"
                  : "Buka Digital Twin"}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Tutup
            </Button>
          )}
        </div>
      }
    >
      <Tabs items={DETAIL_TABS} activeId={tab} onChange={setTab} />
      {isLatest ? (
        <TruckLatestStatus
          row={row}
          today={today}
          warehouseTires={warehouseTires}
        />
      ) : (
        <TruckTimeline
          entries={buildTruckTimeline(row.truck, row.bap, lifecycleRecords)}
        />
      )}
    </Modal>
  );
}
