// src/components/tireDetail/TireDetailModal.tsx
import { useState } from "react";
import { Button, Modal, Tabs, type TabItem } from "@/components/common";
import { usePermissions } from "@/hooks/auth/usePermissions";
import { useTireQuery } from "@/hooks/queries";
import { USE_API_DATA } from "@/lib/api-client";
import type {
  TireLifecycleLocationStatus,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import { getTireLocationText } from "@/utils/tireDetail";
import { TireLocationBadge } from "./TireBadges";
import TireEditModal from "./TireEditModal";
import TireEventTimeline from "./TireEventTimeline";
import TireLatestStatus from "./TireLatestStatus";

type DetailTab = "TIMELINE" | "LATEST";

const DETAIL_TABS: TabItem<DetailTab>[] = [
  { id: "TIMELINE", label: "Timeline" },
  { id: "LATEST", label: "Status terakhir" },
];

/** Ban yang menunggu keputusan afkir / sudah dimusnahkan / dijual tidak bisa dikoreksi */
const LOCKED_STATUSES: TireLifecycleLocationStatus[] = [
  "PENDING_DISPOSAL",
  "DISPOSED_SCRAPPED",
  "DISPOSED_SOLD",
];

export interface TireDetailModalProps {
  record: TireLifecycleRecord | null;
  onClose: () => void;
  canViewFinancials: boolean;
  /** Tombol "Tetapkan status akhir" (hanya untuk ban diafkir & role berhak) */
  onSetFinalStatus?: (record: TireLifecycleRecord) => void;
}

function getHeaderLine(record: TireLifecycleRecord): string {
  return [
    record.brand,
    record.size,
    `buatan ${record.productionYear}`,
    record.currentRetreadStatus,
  ].join(" · ");
}

/** Modal "Detail ban" dengan tab Timeline / Status terakhir */
export default function TireDetailModal({
  record,
  onClose,
  canViewFinancials,
  onSetFinalStatus,
}: TireDetailModalProps) {
  const [tab, setTab] = useState<DetailTab>("TIMELINE");
  const [isEditing, setIsEditing] = useState(false);
  const { canEditTires } = usePermissions();
  // Data ban lengkap (updatedAt, brand.id, fromPurchaseOrder) baru diambil saat Edit diklik
  const tireDetail = useTireQuery(isEditing && record ? record.tireId : null);
  if (!record) {
    return null;
  }
  const canDecide =
    record.currentLocationStatus === "PENDING_DISPOSAL" &&
    Boolean(onSetFinalStatus);
  // Mode mock: tireId tidak ada di BE, jadi edit hanya untuk data API
  const canEdit =
    USE_API_DATA &&
    canEditTires &&
    !LOCKED_STATUSES.includes(record.currentLocationStatus);

  return (
    <>
      <Modal
        isOpen
        onClose={onClose}
        size="2xl"
        title={
          <span className="flex flex-col gap-1">
            <span className="text-[13px] font-bold text-slate-500">
              Detail ban
            </span>
            <span className="text-2xl font-extrabold">
              {record.serialNumber}
            </span>
            <span className="text-sm font-medium text-slate-700">
              {getHeaderLine(record)}
            </span>
          </span>
        }
        description={
          <span className="mt-3 flex items-center gap-2">
            <TireLocationBadge status={record.currentLocationStatus} />
            <span className="text-sm font-bold text-slate-700">
              {getTireLocationText(record)}
            </span>
          </span>
        }
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              {canEdit ? (
                <Button
                  variant="outline"
                  isLoading={isEditing && tireDetail.isLoading}
                  onClick={() => setIsEditing(true)}
                >
                  Edit data
                </Button>
              ) : null}
              {isEditing && tireDetail.isError ? (
                <span className="text-sm text-rose-600">
                  {tireDetail.error.message}
                </span>
              ) : null}
            </span>
            <span className="flex gap-2">
              {canDecide ? (
                <>
                  <Button variant="outline" onClick={onClose}>
                    Tutup
                  </Button>
                  <Button
                    variant="secondary"
                    className="bg-orange-700! hover:bg-orange-800!"
                    onClick={() => onSetFinalStatus?.(record)}
                  >
                    Tetapkan status akhir
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={onClose}>
                  Tutup
                </Button>
              )}
            </span>
          </div>
        }
      >
        <Tabs items={DETAIL_TABS} activeId={tab} onChange={setTab} />
        {tab === "TIMELINE" ? (
          <TireEventTimeline
            record={record}
            canViewFinancials={canViewFinancials}
          />
        ) : (
          <TireLatestStatus
            record={record}
            canViewFinancials={canViewFinancials}
          />
        )}
      </Modal>
      {isEditing && tireDetail.data ? (
        <TireEditModal
          tire={tireDetail.data}
          onClose={() => setIsEditing(false)}
        />
      ) : null}
    </>
  );
}
