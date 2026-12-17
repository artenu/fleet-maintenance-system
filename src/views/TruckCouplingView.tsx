// src/views/TruckCouplingView.tsx
import { FilterChips, SearchInput } from "@/components/common";
import { Container } from "@/components/layout";
import {
  AtmsIssueNotice,
  CouplingHeader,
  CouplingTable,
  HookChassisModal,
} from "@/components/truckCoupling";
import { usePermissions } from "@/hooks/auth";
import { useCouplingTable, useTruckCoupling } from "@/hooks/truckCoupling";
import type {
  CouplingRowActions,
  TruckCouplingViewProps,
} from "@/types/TruckCouplingView/TruckCouplingViewTypes";

export default function TruckCouplingView({
  truckList,
  chassisList,
  isSaving = false,
  atmsStatus,
  isSyncingAtms = false,
  onSyncAtms,
  isSavingAxle = false,
  onChangeAxle,
  onCouple,
  onUncouple,
}: TruckCouplingViewProps) {
  const { canCoupleChassis, canRegisterMasterFleet } = usePermissions();
  const hook = useTruckCoupling({
    truckList,
    chassisList,
    onCouple,
    onUncouple,
  });
  const table = useCouplingTable(truckList, chassisList);

  // Kalau ATMS terhubung, pasangan truk dan sasis hanya bisa diubah di ATMS
  const connectedAtms = atmsStatus?.isEnabled ? atmsStatus : undefined;
  const canEditPairs = canCoupleChassis && !connectedAtms;
  const hasAvailableChassis = hook.availableChassis.length > 0;
  const actions: CouplingRowActions = {
    onChangeAxle: canRegisterMasterFleet ? onChangeAxle : undefined,
    onHook:
      canEditPairs && hasAvailableChassis
        ? hook.handleOpenHookModal
        : undefined,
    onUncouple: canEditPairs ? onUncouple : undefined,
  };
  const coupledCount = chassisList.filter(
    (chassis) => chassis.status === "ATTACHED",
  ).length;

  return (
    <Container className="flex flex-col gap-4 pb-12 animate-in fade-in duration-200">
      <CouplingHeader
        coupledCount={coupledCount}
        atmsStatus={connectedAtms}
        isSyncing={isSyncingAtms}
        onSync={canRegisterMasterFleet ? onSyncAtms : undefined}
      />

      {connectedAtms?.lastRun && (
        <AtmsIssueNotice
          key={connectedAtms.lastRun.startedAt}
          issues={connectedAtms.lastRun.issues}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          items={table.chips}
          activeId={table.filter}
          onChange={table.setFilter}
        />
        <div className="w-64">
          <SearchInput
            value={table.search}
            onChange={table.setSearch}
            placeholder="Cari truk, sasis, sopir…"
          />
        </div>
      </div>

      <CouplingTable
        rows={table.rows}
        actions={actions}
        isSaving={isSaving || isSavingAxle}
        getSortDirection={table.getSortDirection}
        onSort={table.toggleSort}
      />

      <HookChassisModal
        isOpen={hook.isHookModalOpen}
        onClose={() => hook.setIsHookModalOpen(false)}
        selectedTruckId={hook.selectedTruckId}
        truckUnitCode={
          truckList.find((truck) => truck.id === hook.selectedTruckId)
            ?.unitCode ?? ""
        }
        selectedChassisId={hook.selectedChassisId}
        onSelectedChassisIdChange={hook.setSelectedChassisId}
        overrideWheelConfig={hook.overrideWheelConfig}
        onOverrideWheelConfigChange={hook.setOverrideWheelConfig}
        availableChassis={hook.availableChassis}
        onConfirmHook={hook.handleExecuteHook}
      />
    </Container>
  );
}
