// src/views/VehicleInspectionView.tsx
import { useState } from "react";
import { Tabs, type TabItem } from "@/components/common";
import { Container } from "@/components/layout";
import { BapFormPanel, BapHistoryPanel } from "@/components/vehicleInspection";
import { usePermissions } from "@/hooks/auth";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type { VehicleInspectionViewProps } from "@/types/VehicleInspection";

type BapTab = "form" | "history";

const TABS: TabItem<BapTab>[] = [
  { id: "form", label: "Isi BAP" },
  { id: "history", label: "Riwayat BAP" },
];

/** Inspeksi fisik unit (BAP): isi form, lalu lihat / setujui / revisi riwayatnya */
export default function VehicleInspectionView(
  props: VehicleInspectionViewProps,
) {
  const { canSubmitBap } = usePermissions();
  const { isApi, notify } = props;
  const [tab, setTab] = useState<BapTab>(
    isApi && !canSubmitBap ? "history" : "form",
  );
  /** BAP yang sedang direvisi di tab form */
  const [revision, setRevision] = useState<VehicleInspectionDto | null>(null);
  const canFillForm = !isApi || canSubmitBap;

  const startRevision = (inspection: VehicleInspectionDto) => {
    setRevision(inspection);
    setTab("form");
  };

  const finishRevision = () => {
    setRevision(null);
    setTab("history");
  };

  return (
    <Container className="space-y-5 pb-16 animate-in fade-in duration-200">
      {isApi && canSubmitBap && (
        <Tabs
          items={TABS}
          activeId={tab}
          onChange={(next) => {
            // pindah tab = keluar dari mode revisi
            if (revision) {
              setRevision(null);
            }
            setTab(next);
          }}
        />
      )}
      {/* Form tetap terpasang supaya isian tidak hilang saat melihat riwayat / merevisi */}
      {canFillForm && (
        <div className={tab === "form" && !revision ? "" : "hidden"}>
          <BapFormPanel {...props} />
        </div>
      )}
      {revision && tab === "form" && (
        <BapFormPanel
          key={revision.id}
          {...props}
          revision={revision}
          onRevisionDone={finishRevision}
        />
      )}
      {tab === "history" && (
        <BapHistoryPanel
          notify={notify}
          onEdit={canSubmitBap ? startRevision : undefined}
        />
      )}
    </Container>
  );
}
