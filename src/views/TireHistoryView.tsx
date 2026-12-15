// src/views/TireHistoryView.tsx
import { useState } from "react";
import { Download } from "lucide-react";
import { usePermissions } from "@/hooks/auth";
import { useTireMutationLog } from "@/hooks/history";
import {
  MUTATION_FILTER_KINDS,
  MUTATION_RANGE_OPTIONS,
  type MutationFilter,
} from "@/constants/tireDetail";
import type { TireLifecycleRecord } from "@/types/TireLifecycleView";
import { Container } from "@/components/layout";
import {
  Button,
  Card,
  FilterChips,
  SearchInput,
  Select,
  type FilterChipItem,
} from "@/components/common";
import { TireDetailModal } from "@/components/tireDetail";
import { MutationFeed, MutationLegend } from "@/components/tireHistory";
import { downloadCsv } from "@/utils/exportCsv";
import {
  MUTATION_EXPORT_HEADERS,
  buildMutationExportRows,
} from "@/utils/tireDetail";

export interface TireHistoryViewProps {
  records: TireLifecycleRecord[];
}

/** Log Mutasi & Rotasi — feed aktivitas per hari + diagram posisi (desain 1b · A) */
export default function TireHistoryView({ records }: TireHistoryViewProps) {
  const log = useTireMutationLog(records);
  const { canViewFinancials } = usePermissions();
  const [selectedTireId, setSelectedTireId] = useState<string | null>(null);
  const selectedRecord =
    records.find((record) => record.tireId === selectedTireId) ?? null;
  const rangeLabel =
    MUTATION_RANGE_OPTIONS.find((o) => o.value === log.range)?.label ?? "";

  const chips: FilterChipItem<MutationFilter>[] = [
    { id: "ALL", label: "Semua", count: log.counts.ALL },
    ...(
      Object.keys(MUTATION_FILTER_KINDS) as Exclude<MutationFilter, "ALL">[]
    ).map((id) => ({
      id,
      label: MUTATION_FILTER_KINDS[id].label,
      count: log.counts[id],
    })),
  ];

  const handleExport = () => {
    downloadCsv(
      `log-mutasi-rotasi-${log.today}`,
      MUTATION_EXPORT_HEADERS,
      buildMutationExportRows(log.filteredEntries),
    );
  };

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <header className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Log Mutasi &amp; Rotasi
          </h1>
          <p className="text-[15px] text-slate-600">
            Setiap perpindahan ban tercatat otomatis.{" "}
            <strong className="text-slate-900">
              {log.totalInRange} kejadian
            </strong>{" "}
            {log.range === "ALL"
              ? "tercatat"
              : `dalam ${rangeLabel.toLowerCase()}`}
            .
          </p>
        </div>
        <Button
          variant="outline"
          icon={Download}
          onClick={handleExport}
          disabled={log.filteredEntries.length === 0}>
          Unduh Excel
        </Button>
      </header>

      <div className="flex items-center gap-3">
        <SearchInput
          value={log.searchQuery}
          onChange={log.setSearchQuery}
          placeholder="Cari nomor seri ban atau kode truk…"
          className="max-w-[380px]"
        />
        <div className="w-52">
          <Select
            options={MUTATION_RANGE_OPTIONS}
            value={log.range}
            isSearchable={false}
            onChange={(e) => log.setRange(e.target.value)}
          />
        </div>
      </div>

      <FilterChips
        items={chips}
        activeId={log.filter}
        onChange={log.setFilter}
      />
      <MutationLegend />

      {log.visibleEntries.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-10! text-center">
          <p className="text-sm font-bold text-slate-700">
            Belum ada perpindahan ban{" "}
            {log.range === "ALL" ? "" : `dalam ${rangeLabel.toLowerCase()}`}.
          </p>
          {log.range !== "ALL" && (
            <Button variant="outline" size="sm" onClick={() => log.setRange("ALL")}>
              Lihat semua waktu
            </Button>
          )}
        </Card>
      ) : (
        <MutationFeed
          entries={log.visibleEntries}
          today={log.today}
          onSelectTire={setSelectedTireId}
        />
      )}

      {log.hasMore && (
        <button
          type="button"
          onClick={log.showMore}
          className="mx-auto cursor-pointer text-sm font-bold text-blue-700 hover:underline">
          Tampilkan lebih banyak
        </button>
      )}

      <TireDetailModal
        key={selectedTireId ?? "none"}
        record={selectedRecord}
        onClose={() => setSelectedTireId(null)}
        canViewFinancials={canViewFinancials}
      />
    </Container>
  );
}
