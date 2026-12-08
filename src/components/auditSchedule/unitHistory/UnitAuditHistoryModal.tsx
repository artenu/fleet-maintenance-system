// src/components/auditSchedule/unitHistory/UnitAuditHistoryModal.tsx
import { useState } from "react";
import { Button, Modal, Tabs, type TabItem } from "@/components/common";
import type { UnitAuditCompliance } from "@/types/TireAuditScheduleView";
import ComplianceTierBadge from "./ComplianceTierBadge";
import UnitAuditLatestStatus from "./UnitAuditLatestStatus";
import UnitAuditTimeline from "./UnitAuditTimeline";

type DetailTab = "TIMELINE" | "LATEST";

const DETAIL_TABS: TabItem<DetailTab>[] = [
  { id: "TIMELINE", label: "Timeline" },
  { id: "LATEST", label: "Status terakhir" },
];

interface UnitAuditHistoryModalProps {
  item: UnitAuditCompliance | null;
  onClose: () => void;
  onOpenSchedule?: () => void;
}

/** Modal "Riwayat audit truk" dengan tab Timeline / Status terakhir */
export default function UnitAuditHistoryModal({
  item,
  onClose,
  onOpenSchedule,
}: UnitAuditHistoryModalProps) {
  const [tab, setTab] = useState<DetailTab>("TIMELINE");
  if (!item) {
    return null;
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="2xl"
      title={
        <span className="flex flex-col gap-1">
          <span className="text-[13px] font-bold text-slate-500">
            Riwayat audit truk
          </span>
          <span className="text-2xl font-extrabold">{item.truck.unitCode}</span>
          <span className="text-sm font-medium text-slate-700">
            {item.truck.plateNumber}
          </span>
        </span>
      }
      description={
        <span className="mt-3 flex items-center gap-2.5">
          <ComplianceTierBadge tier={item.tier} />
          <span className="text-sm font-bold text-slate-700">
            Tepat waktu{" "}
            {item.onTimeRatePercent === null
              ? "–"
              : `${item.onTimeRatePercent}%`}{" "}
            · {item.onTimeCount} dari {item.closedMonthCount} bulan
          </span>
        </span>
      }
      footer={
        tab === "LATEST" && onOpenSchedule ? (
          <>
            <Button variant="outline" onClick={onClose}>
              Tutup
            </Button>
            <Button variant="secondary" onClick={onOpenSchedule}>
              Buka di Jadwal Audit
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
        )
      }>
      <Tabs items={DETAIL_TABS} activeId={tab} onChange={setTab} />
      {tab === "TIMELINE" ? (
        <UnitAuditTimeline item={item} />
      ) : (
        <UnitAuditLatestStatus item={item} />
      )}
    </Modal>
  );
}
