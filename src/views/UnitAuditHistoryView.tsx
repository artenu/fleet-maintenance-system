// src/views/UnitAuditHistoryView.tsx
import { Download } from "lucide-react";
import { useUnitAuditHistory } from "@/hooks/auditSchedule";
import type { ComplianceTierFilter } from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import {
  COMPLIANCE_TIER_STYLES,
  TIER_FILTER_ORDER,
  UNIT_HISTORY_RANGE_OPTIONS,
} from "@/constants/auditSchedule";
import { downloadCsv } from "@/utils/exportCsv";
import {
  buildUnitComplianceExportRows,
  getUnitComplianceExportHeaders,
} from "@/utils/auditSchedule";
import { Container } from "@/components/layout";
import {
  Button,
  DataStatus,
  FilterChips,
  SearchInput,
  Select,
  type FilterChipItem,
} from "@/components/common";
import {
  AuditStatusLegend,
  UnitAuditHistoryModal,
  UnitComplianceTable,
} from "@/components/auditSchedule/unitHistory";

interface UnitAuditHistoryViewProps {
  truckList: TruckFleetTireItem[];
  onNavigateSchedule: () => void;
}

/** Historical Unit — kepatuhan audit per truk, 6 bulan terakhir */
export default function UnitAuditHistoryView({
  truckList,
  onNavigateSchedule,
}: UnitAuditHistoryViewProps) {
  const history = useUnitAuditHistory(truckList);
  const { tierCounts } = history;

  const chips: FilterChipItem<ComplianceTierFilter>[] = [
    { id: "ALL", label: "Semua", count: tierCounts.ALL },
    ...TIER_FILTER_ORDER.map((tier) => ({
      id: tier,
      label: COMPLIANCE_TIER_STYLES[tier].label,
      count: tierCounts[tier],
      dotClassName: COMPLIANCE_TIER_STYLES[tier].dotClassName,
    })),
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <header className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Historical Unit
          </h1>
          <p className="text-[15px] text-slate-600">
            <strong className="text-slate-900">
              {tierCounts.TERKONTROL_BAIK} dari {history.totalCount} truk
            </strong>{" "}
            terkontrol baik dalam {history.monthCount} bulan terakhir.{" "}
            {tierCounts.KURANG_TERKONTROL > 0 && (
              <strong className="text-red-700">
                {tierCounts.KURANG_TERKONTROL} truk kurang terkontrol.
              </strong>
            )}
          </p>
        </div>
        <Button
          variant="outline"
          icon={Download}
          onClick={() =>
            downloadCsv(
              `historical-unit-${history.today}`,
              getUnitComplianceExportHeaders(history.monthKeys),
              buildUnitComplianceExportRows(history.compliances),
            )
          }
        >
          Unduh Excel
        </Button>
      </header>

      <DataStatus isLoading={history.isLoading} error={history.loadError} />

      <div className="flex items-center gap-3">
        <SearchInput
          value={history.searchQuery}
          onChange={history.setSearchQuery}
          placeholder="Cari kode truk atau nopol…"
          className="max-w-[340px]"
        />
        <div className="w-52">
          <Select
            options={UNIT_HISTORY_RANGE_OPTIONS}
            value={String(history.monthCount)}
            isSearchable={false}
            onChange={(e) => history.setMonthCount(Number(e.target.value))}
          />
        </div>
      </div>
      <FilterChips
        items={chips}
        activeId={history.tierFilter}
        onChange={history.setTierFilter}
      />
      <AuditStatusLegend />

      <UnitComplianceTable
        rows={history.visibleRows}
        monthKeys={history.monthKeys}
        onOpenDetail={history.openDetail}
      />
      <p className="text-xs text-slate-500">
        Diurutkan dari yang paling perlu perhatian. Tepat waktu = audit selesai
        paling lambat batas bulan itu tanpa dispensasi, dihitung dari bulan yang
        sudah ditutup.
      </p>

      <UnitAuditHistoryModal
        key={history.selected?.truck.id ?? "none"}
        item={history.selected}
        onClose={history.closeDetail}
        onOpenSchedule={() => {
          history.closeDetail();
          onNavigateSchedule();
        }}
      />
    </Container>
  );
}
