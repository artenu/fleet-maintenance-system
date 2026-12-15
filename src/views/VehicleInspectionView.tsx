// src/views/VehicleInspectionView.tsx
import { useState } from "react";
import { Tabs, type TabItem } from "@/components/common";
import { Container } from "@/components/layout";
import { BapFormPanel, BapHistoryPanel } from "@/components/vehicleInspection";
import { usePermissions } from "@/hooks/auth";
import type { VehicleInspectionViewProps } from "@/types/VehicleInspection";

type BapTab = "form" | "history";

const TABS: TabItem<BapTab>[] = [
  { id: "form", label: "Isi BAP" },
  { id: "history", label: "Riwayat BAP" },
];

/** Inspeksi fisik unit (BAP): isi form, lalu lihat / setujui riwayatnya */
export default function VehicleInspectionView(
  props: VehicleInspectionViewProps,
) {
  const { canSubmitBap } = usePermissions();
  const { isApi, notify } = props;
  const [tab, setTab] = useState<BapTab>(
    isApi && !canSubmitBap ? "history" : "form",
  );
  const canFillForm = !isApi || canSubmitBap;

  return (
    <Container className="space-y-5 pb-16 animate-in fade-in duration-200">
      {isApi && canSubmitBap && (
        <Tabs items={TABS} activeId={tab} onChange={setTab} />
      )}
      {/* Form tetap terpasang supaya isian tidak hilang saat melihat riwayat */}
      {canFillForm && (
        <div className={tab === "form" ? "" : "hidden"}>
          <BapFormPanel {...props} />
        </div>
      )}
      {tab === "history" && <BapHistoryPanel notify={notify} />}
    </Container>
  );
}
