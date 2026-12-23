// src/components/vehicleInspection/history/BapHistoryPanel.tsx
import { useState } from "react";
import {
  DataStatus,
  FilterChips,
  SimplePager,
  type FilterChipItem,
} from "@/components/common";
import { BAP_PAGE_SIZE, useVehicleInspectionsQuery } from "@/hooks/queries";
import type {
  VehicleInspectionDto,
  VehicleInspectionStatusDto,
} from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import BapDetailModal from "./BapDetailModal";
import BapHistoryTable from "./BapHistoryTable";

type BapFilter = "ALL" | VehicleInspectionStatusDto;

const FILTERS: FilterChipItem<BapFilter>[] = [
  { id: "ALL", label: "Semua" },
  { id: "SUBMITTED", label: "Menunggu persetujuan" },
  { id: "APPROVED", label: "Disetujui" },
  { id: "DRAFT", label: "Draft" },
];

interface BapHistoryPanelProps {
  notify: Notify;
  /** Buka form dalam mode revisi */
  onEdit?: (inspection: VehicleInspectionDto) => void;
}

/** Tab Riwayat BAP: lihat hasil, setujui, edit, dan hapus */
export default function BapHistoryPanel({
  notify,
  onEdit,
}: BapHistoryPanelProps) {
  const [filter, setFilter] = useState<BapFilter>("ALL");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const query = useVehicleInspectionsQuery(
    page,
    filter === "ALL" ? undefined : filter,
  );
  const inspections = query.data?.items ?? [];
  const selected = inspections.find((bap) => bap.id === selectedId);

  return (
    <div className="space-y-4">
      <FilterChips
        items={FILTERS}
        activeId={filter}
        onChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
      />
      <DataStatus
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
      />
      {query.data && inspections.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">
          Belum ada BAP di kelompok ini.
        </p>
      )}
      {query.data && inspections.length > 0 && (
        <>
          <BapHistoryTable
            inspections={inspections}
            onSelect={(bap) => setSelectedId(bap.id)}
          />
          <SimplePager
            page={page}
            pageSize={BAP_PAGE_SIZE}
            total={query.data.meta.total}
            itemLabel="BAP"
            onPageChange={setPage}
          />
        </>
      )}
      {selected && (
        <BapDetailModal
          inspection={selected}
          notify={notify}
          onClose={() => setSelectedId(null)}
          onEdit={
            onEdit
              ? (inspection) => {
                  setSelectedId(null);
                  onEdit(inspection);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
