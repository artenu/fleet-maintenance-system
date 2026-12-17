// src/views/ScrapTiresView.tsx
import { useMemo } from "react";
import { Container } from "@/components/layout";
import { SimplePager, type FilterChipItem } from "@/components/common";
import {
  ScrapTireTable,
  TireActionDialogs,
  TireTableToolbar,
} from "@/components/tireInventory";
import { SCRAP_STATUS_STYLES } from "@/constants/tireInventory";
import { usePermissions } from "@/hooks/auth";
import { useScrapTires, useTireActionDialogs } from "@/hooks/inventory";
import type {
  ScrapFilter,
  ScrapStatus,
  ScrapTiresViewProps,
} from "@/types/TireInventoryView";
import { getTodayDateOnly } from "@/utils/dateLabels";

const SCRAP_STATUS_ORDER: ScrapStatus[] = ["DECIDE", "WAITING_FINANCE", "DONE"];

/** Area Afkir & Scrap — ban yang harus diputuskan: dijual atau dimusnahkan */
export default function ScrapTiresView({
  lifecycleRecords,
  onDisposeTire,
  isApi = false,
  notify,
}: ScrapTiresViewProps) {
  const { canViewFinancials } = usePermissions();
  const scrap = useScrapTires(lifecycleRecords);
  const { table, totals } = scrap;
  const recordById = useMemo(
    () => new Map(lifecycleRecords.map((r) => [r.tireId, r])),
    [lifecycleRecords],
  );
  const dialogs = useTireActionDialogs({ recordById, isApi });

  const chips: FilterChipItem<ScrapFilter>[] = [
    ...SCRAP_STATUS_ORDER.map((status) => ({
      id: status,
      count: scrap.counts[status],
      ...SCRAP_STATUS_STYLES[status],
    })),
    { id: "ALL", label: "Semua", count: scrap.counts.ALL },
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Area Afkir &amp; Scrap
        </h1>
        <p className="text-[15px] text-slate-600">
          {totals.DECIDE > 0 ? (
            <>
              <strong className="text-slate-900">
                {totals.DECIDE} ban perlu diputuskan:
              </strong>{" "}
              dijual atau dimusnahkan.
            </>
          ) : (
            "Tidak ada ban yang perlu diputuskan."
          )}
          {totals.WAITING_FINANCE > 0 &&
            ` ${totals.WAITING_FINANCE} ban menunggu penjualan oleh Finance.`}
        </p>
      </header>

      <TireTableToolbar
        chips={chips}
        activeChip={scrap.status}
        onChipChange={scrap.setStatus}
        brands={scrap.brands}
        brand={scrap.brand}
        onBrandChange={scrap.setBrand}
        search={scrap.search}
        onSearchChange={scrap.setSearch}
        searchPlaceholder="Cari nomor seri, alasan, truk…"
      />
      <ScrapTireTable
        rows={table.paginatedData}
        today={getTodayDateOnly()}
        canViewFinancials={canViewFinancials}
        actions={dialogs.actions}
        getSortDirection={table.getSortDirection}
        onSort={table.toggleSort}
      />
      <SimplePager
        page={table.page}
        pageSize={table.limit}
        total={table.total}
        onPageChange={table.setPage}
        itemLabel="ban"
      />

      <TireActionDialogs
        dialogs={dialogs}
        canViewFinancials={canViewFinancials}
        onDisposeTire={onDisposeTire}
        notify={notify}
      />
    </Container>
  );
}
