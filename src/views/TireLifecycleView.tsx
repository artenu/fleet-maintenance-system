// src/views/TireLifecycleView.tsx
import { useState } from "react";
import { Download } from "lucide-react";
import { Container } from "@/components/layout";
import {
  Button,
  FilterChips,
  SearchInput,
  Select,
  SimplePager,
  type FilterChipItem,
} from "@/components/common";
import {
  TireDisposalModal,
  TireLifecycleTable,
} from "@/components/tireLifecycle";
import { TireDetailModal } from "@/components/tireDetail";
import { useTireLifecycleFilter } from "@/hooks/history";
import { usePermissions } from "@/hooks/auth";
import {
  TIRE_LOCATION_FILTER_ORDER,
  TIRE_LOCATION_STYLES,
} from "@/constants/tireDetail";
import type {
  TireDisposalPayload,
  TireLifecycleRecord,
  TireLifecycleStatusFilter,
} from "@/types/TireLifecycleView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { downloadCsv } from "@/utils/exportCsv";
import {
  buildLifecycleExportRows,
  getLifecycleExportHeaders,
} from "@/utils/tireDetail";

export interface TireLifecycleViewProps {
  records: TireLifecycleRecord[];
  onDisposeTire: (payload: TireDisposalPayload) => void;
}

/**
 * Historical Ban — perjalanan setiap ban dari pembelian sampai status akhir.
 */
export default function TireLifecycleView({
  records,
  onDisposeTire,
}: TireLifecycleViewProps) {
  const table = useTireLifecycleFilter(records);
  const { metrics, statusCounts } = table;
  const { canViewFinancials, canDisposeTire } = usePermissions();
  const today = getTodayDateOnly();

  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [disposalTargetId, setDisposalTargetId] = useState<string | null>(null);

  const selectedRecord =
    records.find((r) => r.tireId === selectedRecordId) ?? null;
  const disposalRecord =
    records.find((r) => r.tireId === disposalTargetId) ?? null;

  const chips: FilterChipItem<TireLifecycleStatusFilter>[] = [
    { id: "ALL", label: "Semua", count: statusCounts.ALL ?? 0 },
    ...TIRE_LOCATION_FILTER_ORDER.map((status) => ({
      id: status,
      label: TIRE_LOCATION_STYLES[status].label,
      count: statusCounts[status] ?? 0,
      dotClassName: TIRE_LOCATION_STYLES[status].dotClassName,
    })),
  ];

  const brandOptions = [
    { value: "ALL", label: "Semua merek" },
    ...table.brandOptions.map((brand) => ({ value: brand, label: brand })),
  ];

  const finishedCount = metrics.scrappedCount + metrics.soldCount;

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <header className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Historical Ban
          </h1>
          <p className="text-[15px] text-slate-600">
            <strong className="text-slate-900">{metrics.totalTires} ban</strong>{" "}
            tercatat: {metrics.mountedCount} terpasang, {metrics.warehouseCount}{" "}
            di gudang &amp; vulkanisir,{" "}
            {metrics.pendingDisposalCount > 0 ? (
              <strong className="text-orange-700">
                {metrics.pendingDisposalCount} menunggu status akhir
              </strong>
            ) : (
              "0 menunggu status akhir"
            )}
            , {finishedCount} sudah selesai.
          </p>
        </div>
        <Button
          variant="outline"
          icon={Download}
          disabled={table.filteredRecords.length === 0}
          onClick={() =>
            downloadCsv(
              `historical-ban-${today}`,
              getLifecycleExportHeaders(canViewFinancials),
              buildLifecycleExportRows(
                table.filteredRecords,
                canViewFinancials,
              ),
            )
          }
        >
          Unduh Excel
        </Button>
      </header>

      <div className="flex items-center gap-3">
        <SearchInput
          value={table.searchTerm}
          onChange={table.setSearchTerm}
          placeholder="Cari nomor seri, merek, atau truk…"
          className="max-w-[380px]"
        />
        <div className="w-56">
          <Select
            options={brandOptions}
            value={table.brandFilter}
            onChange={(e) => table.setBrandFilter(e.target.value)}
          />
        </div>
      </div>

      <FilterChips
        items={chips}
        activeId={table.statusFilter}
        onChange={table.setStatusFilter}
      />

      <div className="flex flex-col gap-3">
        <TireLifecycleTable
          records={table.pageRecords}
          today={today}
          onSelectRecord={(rec) => setSelectedRecordId(rec.tireId)}
        />
        <SimplePager
          page={table.page}
          pageSize={table.pageSize}
          total={table.filteredRecords.length}
          onPageChange={table.setPage}
          itemLabel="ban"
        />
      </div>

      <TireDetailModal
        key={selectedRecord?.tireId ?? "none"}
        record={selectedRecord}
        onClose={() => setSelectedRecordId(null)}
        canViewFinancials={canViewFinancials}
        onSetFinalStatus={
          canDisposeTire
            ? (rec) => {
                setSelectedRecordId(null);
                setDisposalTargetId(rec.tireId);
              }
            : undefined
        }
      />

      <TireDisposalModal
        isOpen={Boolean(disposalRecord)}
        onClose={() => setDisposalTargetId(null)}
        record={disposalRecord}
        canViewFinancials={canViewFinancials}
        onConfirmDisposal={onDisposeTire}
      />
    </Container>
  );
}
