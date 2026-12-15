// src/views/FleetHealthDashboardView.tsx
// Dashboard Armada (desain 4b): siapa yang boleh jalan hari ini & apa yang harus dikerjakan
import { useFleetDashboard } from "@/hooks/analytics";
import type {
  DashboardAction,
  FleetHealthDashboardViewProps,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import { formatLongDate } from "@/utils/dateLabels";
import { Container } from "@/components/layout";
import { Card, SearchInput } from "@/components/common";
import {
  ActionListCard,
  FleetReadinessCard,
  FleetTruckTable,
  MonthlyAuditCard,
  TireStockCard,
  TruckDetailModal,
} from "@/components/dashboard";

function LeadSentence({
  readyCount,
  total,
  urgentCount,
  weekCount,
}: {
  readyCount: number;
  total: number;
  urgentCount: number;
  weekCount: number;
}) {
  return (
    <p className="text-[15px] text-slate-700">
      <strong className="text-slate-900">
        {readyCount} dari {total} truk
      </strong>{" "}
      siap jalan hari ini.{" "}
      {urgentCount > 0 ? (
        <>
          Ada{" "}
          <strong className="text-red-700">{urgentCount} hal mendesak</strong>{" "}
          dan {weekCount} hal untuk minggu ini.
        </>
      ) : (
        <>Tidak ada hal mendesak, {weekCount} hal untuk minggu ini.</>
      )}
    </p>
  );
}

export default function FleetHealthDashboardView({
  truckList,
  chassisList,
  warehouseTires,
  lifecycleRecords,
  inspections,
  auditRows,
  onOpenDigitalTwin,
  onOpenBap,
  onNavigateScheduling,
  onNavigateTireHistory,
}: FleetHealthDashboardViewProps) {
  const dashboard = useFleetDashboard({
    truckList,
    chassisList,
    warehouseTires,
    lifecycleRecords,
    inspections,
    auditRows,
  });

  const handleAction = (action: DashboardAction) => {
    const { target } = action;
    if (target.kind === "TRUCK") {
      onOpenDigitalTwin(target.unitCode);
    } else if (target.kind === "BAP") {
      onOpenBap(target.unitCode);
    } else if (target.kind === "AUDIT") {
      onNavigateScheduling();
    } else {
      onNavigateTireHistory();
    }
  };

  return (
    <Container className="flex flex-col gap-6 pb-12 animate-in fade-in duration-200">
      <header className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold text-slate-500">
          {formatLongDate(dashboard.today)}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Dashboard Armada
        </h1>
        <LeadSentence
          readyCount={dashboard.readinessCounts.READY}
          total={dashboard.rows.length}
          urgentCount={dashboard.urgentCount}
          weekCount={dashboard.weekCount}
        />
      </header>

      <FleetReadinessCard
        counts={dashboard.readinessCounts}
        total={dashboard.rows.length}
        updatedAt={dashboard.updatedAt}
      />

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <ActionListCard actions={dashboard.actions} onAction={handleAction} />
        <div className="flex flex-col gap-5">
          <TireStockCard stock={dashboard.stock} />
          <MonthlyAuditCard
            audit={dashboard.audit}
            onOpenSchedule={onNavigateScheduling}
          />
        </div>
      </div>

      <Card className="overflow-hidden p-0!">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <h2 className="text-base font-extrabold text-slate-900">
            Semua truk ({dashboard.rows.length})
          </h2>
          <SearchInput
            value={dashboard.searchQuery}
            onChange={dashboard.setSearchQuery}
            placeholder="Cari kode truk atau nopol…"
            className="max-w-[280px]"
          />
        </div>
        <FleetTruckTable
          rows={dashboard.visibleRows}
          today={dashboard.today}
          onOpenTruck={dashboard.openTruck}
        />
        {dashboard.hiddenCount > 0 && (
          <button
            type="button"
            onClick={dashboard.showAllRows}
            className="w-full cursor-pointer border-t border-slate-100 py-3 text-sm font-bold text-blue-700 hover:bg-slate-50"
          >
            Tampilkan {dashboard.hiddenCount} truk lainnya
          </button>
        )}
      </Card>

      <TruckDetailModal
        key={dashboard.selectedRow?.truck.id ?? "none"}
        row={dashboard.selectedRow}
        today={dashboard.today}
        warehouseTires={warehouseTires}
        lifecycleRecords={lifecycleRecords}
        onClose={dashboard.closeTruck}
        onOpenDigitalTwin={onOpenDigitalTwin}
      />
    </Container>
  );
}
