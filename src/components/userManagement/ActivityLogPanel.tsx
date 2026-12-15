// src/components/userManagement/ActivityLogPanel.tsx
import { useState } from "react";
import { Download } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, SimplePager, type FilterChipItem } from "@/components/common";
import { DateInput, Select } from "@/components/forms";
import { usePermissions } from "@/hooks/auth";
import { useDebouncedValue } from "@/hooks/common";
import { AUDIT_LOG_PAGE_SIZE, useAuditLogsQuery, useUsersQuery } from "@/hooks/queries";
import { auditLogService, type AuditLogFilters } from "@/services";
import type { AuditLogModuleDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { getTodayDateOnly } from "@/utils/dateLabels";
import { downloadCsv } from "@/utils/exportCsv";
import { ACTIVITY_EXPORT_HEADERS, ACTIVITY_MODULES, toActivityExportRow } from "@/utils/userManagement";
import ActivityLogTable from "./ActivityLogTable";

type ModuleFilter = AuditLogModuleDto | "ALL";

const MODULE_CHIPS: FilterChipItem<ModuleFilter>[] = [{ id: "ALL", label: "Semua" }, ...ACTIVITY_MODULES];

interface ActivityFilterForm {
  module: ModuleFilter;
  userId: string;
  dateFrom: string;
  dateTo: string;
}

const EMPTY_FILTER: ActivityFilterForm = { module: "ALL", userId: "", dateFrom: "", dateTo: "" };

/** Log aktivitas: siapa melakukan apa, kapan, pada objek mana (tidak bisa diubah) */
export default function ActivityLogPanel({ notify }: { notify: Notify }) {
  const { canManageUsers } = usePermissions();
  const users = useUsersQuery(canManageUsers);
  const [filter, setFilter] = useState<ActivityFilterForm>(EMPTY_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const debouncedSearch = useDebouncedValue(search.trim());

  const filters: AuditLogFilters = {
    module: filter.module === "ALL" ? undefined : filter.module,
    userId: filter.userId || undefined,
    dateFrom: filter.dateFrom || undefined,
    dateTo: filter.dateTo || undefined,
    search: debouncedSearch || undefined,
  };
  const query = useAuditLogsQuery(filters, page);

  /** Setiap ganti filter kembali ke halaman 1 */
  const changeFilter = (patch: Partial<ActivityFilterForm>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const exportLog = async () => {
    setIsExporting(true);
    try {
      const rows = await auditLogService.listAll(filters);
      downloadCsv(`log-aktivitas-${getTodayDateOnly()}`, ACTIVITY_EXPORT_HEADERS, rows.map(toActivityExportRow));
    } catch (error) {
      notify("warning", "Log gagal diunduh", error instanceof Error ? error.message : undefined);
    } finally {
      setIsExporting(false);
    }
  };

  const userOptions = [
    { value: "", label: "Semua pengguna" },
    ...(users.data ?? []).map((user) => ({ value: user.id, label: user.name })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-3">
        <SearchInput
          value={search}
          onChange={changeSearch}
          placeholder="Cari nama, nomor seri, unit, atau No. PO…"
          className="min-w-0 flex-1"
        />
        {canManageUsers && (
          <div className="w-48 shrink-0">
            <Select label="Pengguna" options={userOptions} value={filter.userId} onChange={(e) => changeFilter({ userId: e.target.value })} />
          </div>
        )}
        <div className="w-36 shrink-0">
          <DateInput label="Dari" value={filter.dateFrom} max={filter.dateTo || undefined} onChange={(e) => changeFilter({ dateFrom: e.target.value })} />
        </div>
        <div className="w-36 shrink-0">
          <DateInput label="Sampai" value={filter.dateTo} min={filter.dateFrom || undefined} onChange={(e) => changeFilter({ dateTo: e.target.value })} />
        </div>
        <Button
          variant="outline"
          icon={Download}
          className="h-10 shrink-0"
          isLoading={isExporting}
          disabled={!query.data?.meta.total}
          onClick={() => void exportLog()}>
          Unduh Excel
        </Button>
      </div>
      <FilterChips items={MODULE_CHIPS} activeId={filter.module} onChange={(module) => changeFilter({ module })} />
      <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
      {query.data && (
        <>
          <ActivityLogTable logs={query.data.items} />
          <SimplePager
            page={page}
            pageSize={AUDIT_LOG_PAGE_SIZE}
            total={query.data.meta.total}
            itemLabel="aktivitas"
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
