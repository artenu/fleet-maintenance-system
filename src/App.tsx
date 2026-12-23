// src/App.tsx
import { useState, useEffect, lazy, Suspense } from "react";
import Sidebar, { type TireMaintenanceView } from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import { DataStatus, Spinner } from "./components/common";
import ToastContainer from "./components/common/Toast";
import EmptyFleetNotice from "./components/digitalTwin/EmptyFleetNotice";

// Modal-modal Terisolasi (Lazy Loaded on Demand)
const TireInspectionModal = lazy(
  () => import("./components/digitalTwin/inspection/TireInspectionModal"),
);
const TireRotationModal = lazy(
  () => import("./components/digitalTwin/rotation/TireRotationModal"),
);
const ReceiveTireModal = lazy(
  () => import("@/components/tireInventory/ReceiveTireModal"),
);

// Views Terisolasi (Route-Level Code Splitting)
const DigitalTwinView = lazy(() => import("./views/DigitalTwinView"));
const ScrapTiresView = lazy(() => import("./views/ScrapTiresView"));
const TireInventoryView = lazy(() => import("./views/TireInventoryView"));
const TireHistoryView = lazy(() => import("./views/TireHistoryView"));
const TireLifecycleView = lazy(() => import("./views/TireLifecycleView"));
const TireAnalyticsView = lazy(() => import("./views/TireAnalyticsView"));
const TireAuditScheduleView = lazy(
  () => import("./views/TireAuditScheduleView"),
);
const UnitAuditHistoryView = lazy(() => import("./views/UnitAuditHistoryView"));
const FleetHealthDashboardView = lazy(
  () => import("./views/FleetHealthDashboardView"),
);
const VehicleInspectionView = lazy(
  () => import("./views/VehicleInspectionView"),
);
const TruckCouplingView = lazy(() => import("./views/TruckCouplingView"));
const LoginView = lazy(() => import("./views/LoginView"));
const SparepartStockView = lazy(() => import("./views/SparepartStockView"));
const PurchasingView = lazy(() => import("./views/PurchasingView"));
const SuppliersView = lazy(() => import("./views/SuppliersView"));
const TireBrandsView = lazy(() => import("./views/TireBrandsView"));
const UserManagementView = lazy(() => import("./views/UserManagementView"));
const WorkOrdersView = lazy(() => import("./views/WorkOrdersView"));
const ServiceScheduleView = lazy(() => import("./views/ServiceScheduleView"));

// Custom Hooks & Constants
import { useToast } from "@/hooks/common";
import { useAuth } from "@/hooks/auth";
import { useLogoutMutation } from "@/hooks/mutations";
import { isAfkirTire, isStandbyTire } from "@/utils/tireManagement/warehouseTires";
import { useAuditScheduleApi } from "@/hooks/auditSchedule";
import { useFleetDataSource, useFleetMaintenance } from "@/hooks/fleet";
import { useTireApiOperations, useTireDisposalApi } from "@/hooks/tireManagement";
import { useCouplingApi } from "@/hooks/truckCoupling";
import { countIncompleteTiresTrucks } from "@/utils/truckCoupling/chassisOperations";
import { countLateAudits } from "@/utils/auditSchedule";
import { VIEW_TITLES } from "./constants/sidebar";
import { ROLE_LABELS, type AuthUser } from "./types/auth/auth";

interface AuthenticatedWorkspaceProps {
  currentUser: AuthUser;
  onLogout: () => void;
  isLoggingOut: boolean;
  addToast: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
  toasts: ReturnType<typeof useToast>["toasts"];
  removeToast: ReturnType<typeof useToast>["removeToast"];
}

function AuthenticatedWorkspace({
  currentUser,
  onLogout,
  isLoggingOut,
  addToast,
  toasts,
  removeToast,
}: AuthenticatedWorkspaceProps) {
  // 2. Navigasi & Responsive Sidebar
  const [activeView, setActiveView] =
    useState<TireMaintenanceView>("fleet-health");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 1280;
    }
    return false;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");
    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsSidebarCollapsed(!e.matches);
    };
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  // 3. Centralized Fleet & Tire Business Logic Hook
  const fleet = useFleetMaintenance(addToast);

  // 3b. Halaman redesign: data mock atau BE (VITE_USE_API=true)
  const source = useFleetDataSource({
    truckList: fleet.truckList,
    chassisList: fleet.chassisList,
    warehouseTires: fleet.warehouseTires,
    lifecycleRecords: fleet.lifecycleRecords,
  });
  const auditApi = useAuditScheduleApi(addToast);
  const disposalApi = useTireDisposalApi(addToast);

  // 3c. Digital Twin: aksi ban ke BE (API) atau state lokal (mock), bentuknya sama
  const tireApi = useTireApiOperations({
    truckList: source.truckList,
    chassisList: source.chassisList,
    addToast,
  });
  const twin = source.isApi ? tireApi : { ...fleet, isSaving: false };
  const couplingApi = useCouplingApi({
    truckList: source.truckList,
    isEnabled: source.isApi && activeView === "coupling",
    notify: addToast,
  });
  const coupling = source.isApi
    ? couplingApi
    : {
        ...fleet,
        isLoading: false,
        error: null,
        retry: undefined,
        isSaving: false,
        atmsStatus: undefined,
        isSyncingAtms: false,
        handleSyncAtms: undefined,
        isSavingAxle: false,
        handleChangeAxle: undefined,
      };
  const disposeTire = source.isApi
    ? disposalApi.disposeTire
    : fleet.handleDisposeTire;
  const twinTruck = twin.activeTruck;
  const twinWarehouseTires = source.warehouseTires.filter(isStandbyTire);
  const incompleteTiresTruckCount = source.isApi
    ? countIncompleteTiresTrucks(source.truckList, source.chassisList)
    : fleet.incompleteTiresTruckCount;
  const overdueCount = source.auditRows
    ? countLateAudits(source.auditRows)
    : fleet.overdueCount;
  const sourceStatus = (
    <DataStatus
      isLoading={source.isLoading}
      error={source.error}
      onRetry={source.retry}
    />
  );
  const isSourceReady = !source.isLoading && !source.error;

  // Cari truk lewat kode unit (sama di mock & API)
  const openDigitalTwin = (unitCode: string) => {
    const truck = source.truckList.find((t) => t.unitCode === unitCode);
    if (truck) {
      twin.setSelectedTruckId(truck.id);
    }
    twin.setSelectedSlot(null);
    setActiveView("digital-twin");
  };

  // 4. Modal Visibility State & Target Unit Form Surveyor
  const [inspectionTargetUnitCode, setInspectionTargetUnitCode] =
    useState<string>("TRK-001");
  const [isInspectionModalOpen, setIsInspectionModalOpen] =
    useState<boolean>(false);
  const [isRotationModalOpen, setIsRotationModalOpen] =
    useState<boolean>(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState<boolean>(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900 font-sans antialiased">
      {/* 1. Sidebar Navigasi Kiri */}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        overdueCount={overdueCount}
        incompleteTiresTruckCount={incompleteTiresTruckCount}
        standbyWarehouseCount={source.warehouseTires.filter(isStandbyTire).length}
        afkirWarehouseCount={source.warehouseTires.filter(isAfkirTire).length}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* 2. Area Konten Utama Kanan */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        {/* Reusable Navbar Component */}
        <Navbar
          title={VIEW_TITLES[activeView]}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(false)}
          currentUser={currentUser}
          onLogout={onLogout}
          isLoggingOut={isLoggingOut}
        />

        {/* Dynamic Body Content */}
        <main className="flex-1 max-w-full w-full mx-auto px-8 py-6 space-y-6">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-24">
                <Spinner size="lg" text="Memuat modul halaman..." />
              </div>
            }
          >
            {activeView === "digital-twin" && sourceStatus}
            {activeView === "digital-twin" && isSourceReady && !twinTruck && (
              <EmptyFleetNotice />
            )}
            {activeView === "digital-twin" && isSourceReady && twinTruck && (
              <DigitalTwinView
                activeTruck={twinTruck}
                chassisList={source.chassisList}
                warehouseTires={twinWarehouseTires}
                isSaving={twin.isSaving}
                selectedSlot={twin.selectedSlot}
                onSelectSlot={twin.setSelectedSlot}
                truckList={source.truckList}
                onSelectTruck={(truckId) => {
                  twin.setSelectedTruckId(truckId);
                  twin.setSelectedSlot(null);
                }}
                onOpenInspection={() => setIsInspectionModalOpen(true)}
                onOpenRotation={() => setIsRotationModalOpen(true)}
                onEmergencySwapSpare={twin.handleEmergencySwapSpare}
                onApplyMechanicOverride={twin.handleApplyMechanicOverride}
                onInstallTire={twin.handleInstallTire}
                onMoveTireBetweenSlots={twin.handleMoveTireBetweenSlots}
                onTransferTireFromOtherTruck={
                  twin.handleTransferTireFromOtherTruck
                }
                onRemoveTireToAfkir={twin.handleRemoveTireToAfkir}
                onSaveTruckTires={(updatedTruck) => {
                  fleet.setTruckList((prevList) =>
                    prevList.map((t) =>
                      t.unitCode === updatedTruck.unitCode ? updatedTruck : t,
                    ),
                  );
                  addToast(
                    "success",
                    `Data Ban Unit ${updatedTruck.unitCode} Berhasil Diperbarui!`,
                    `Total ${updatedTruck.tires.length} ban aktif tersinkronisasi ke Digital Twin.`,
                  );
                }}
              />
            )}

            {activeView === "fleet-health" && sourceStatus}
            {activeView === "fleet-health" && isSourceReady && (
              <FleetHealthDashboardView
                truckList={source.truckList}
                chassisList={source.chassisList}
                warehouseTires={source.warehouseTires}
                lifecycleRecords={source.lifecycleRecords}
                inspections={source.inspections}
                auditRows={source.auditRows}
                onOpenDigitalTwin={openDigitalTwin}
                onOpenBap={(unitCode) => {
                  setInspectionTargetUnitCode(unitCode);
                  setActiveView("vehicle-inspection");
                }}
                onNavigateScheduling={() => setActiveView("audit-schedule")}
                onNavigateTireHistory={() => setActiveView("tire-lifecycle")}
              />
            )}

            {activeView === "coupling" && sourceStatus}
            {activeView === "coupling" && isSourceReady && (
              <DataStatus
                isLoading={coupling.isLoading}
                error={coupling.error}
                onRetry={coupling.retry}
              />
            )}
            {activeView === "coupling" &&
              isSourceReady &&
              !coupling.isLoading &&
              !coupling.error && (
                <TruckCouplingView
                  truckList={source.truckList}
                  chassisList={coupling.chassisList}
                  isSaving={coupling.isSaving}
                  atmsStatus={coupling.atmsStatus}
                  isSyncingAtms={coupling.isSyncingAtms}
                  onSyncAtms={coupling.handleSyncAtms}
                  isSavingAxle={coupling.isSavingAxle}
                  onChangeAxle={coupling.handleChangeAxle}
                  onCouple={coupling.handleCoupleChassis}
                  onUncouple={coupling.handleUncoupleChassis}
                />
              )}

            {activeView === "vehicle-inspection" && sourceStatus}
            {activeView === "vehicle-inspection" && isSourceReady && (
              <VehicleInspectionView
                key={inspectionTargetUnitCode}
                initialUnitCode={inspectionTargetUnitCode}
                truckList={source.truckList}
                chassisList={source.chassisList}
                isApi={source.isApi}
                notify={addToast}
                onNavigateToTireInspection={(truckId) => {
                  const truck = source.truckList.find((t) => t.id === truckId);
                  openDigitalTwin(truck?.unitCode ?? "");
                }}
                onNavigateToScheduling={() => setActiveView("audit-schedule")}
                onSubmitted={
                  source.isApi
                    ? undefined
                    : fleet.handleCompleteVehicleInspection
                }
              />
            )}

            {(activeView === "inventory" ||
              activeView === "inventory-afkir") &&
              sourceStatus}
            {activeView === "inventory" && isSourceReady && (
              <TireInventoryView
                truckList={source.truckList}
                warehouseTires={source.warehouseTires}
                lifecycleRecords={source.lifecycleRecords}
                onDisposeTire={disposeTire}
                onReturnFromRetread={
                  source.isApi ? undefined : fleet.handleReturnFromRetread
                }
                onReceiveNewTire={() => setIsReceiveModalOpen(true)}
                isApi={source.isApi}
                notify={addToast}
              />
            )}
            {activeView === "inventory-afkir" && isSourceReady && (
              <ScrapTiresView
                lifecycleRecords={source.lifecycleRecords}
                onDisposeTire={disposeTire}
                isApi={source.isApi}
                notify={addToast}
              />
            )}

            {activeView === "history" && sourceStatus}
            {activeView === "history" && isSourceReady && (
              <TireHistoryView records={source.lifecycleRecords} />
            )}

            {activeView === "tire-lifecycle" && sourceStatus}
            {activeView === "tire-lifecycle" && isSourceReady && (
              <TireLifecycleView
                records={source.lifecycleRecords}
                onDisposeTire={disposeTire}
              />
            )}

            {activeView === "cpk-analytics" && sourceStatus}
            {activeView === "cpk-analytics" && isSourceReady && (
              <TireAnalyticsView
                truckList={source.truckList}
                records={source.lifecycleRecords}
              />
            )}
            {activeView === "audit-schedule" && (
              <TireAuditScheduleView
                truckList={source.truckList}
                onPlanAudit={
                  source.isApi
                    ? auditApi.planAudit
                    : (row, plannedDate) =>
                        fleet.handlePlanAudit(row.truck.id, plannedDate)
                }
                onRescheduleTruck={
                  source.isApi
                    ? auditApi.extendAudit
                    : (row, input) =>
                        fleet.handleRescheduleTruck(
                          row.truck.id,
                          input.reason,
                          input.newDueDate,
                        )
                }
                onNavigateTireInspection={openDigitalTwin}
                onNavigateSurveyorInspection={(unitCode) => {
                  setInspectionTargetUnitCode(unitCode);
                  setActiveView("vehicle-inspection");
                }}
              />
            )}

            {activeView === "audit-history" && (
              <UnitAuditHistoryView
                truckList={source.truckList}
                onNavigateSchedule={() => setActiveView("audit-schedule")}
              />
            )}

            {activeView === "work-orders" && (
              <WorkOrdersView notify={addToast} />
            )}
            {activeView === "spareparts" && (
              <SparepartStockView notify={addToast} />
            )}
            {activeView === "purchasing" && <PurchasingView notify={addToast} />}
            {activeView === "service-schedule" && (
              <ServiceScheduleView notify={addToast} />
            )}
            {activeView === "suppliers" && <SuppliersView notify={addToast} />}
            {activeView === "tire-brands" && <TireBrandsView notify={addToast} />}
            {activeView === "users" && <UserManagementView notify={addToast} />}
          </Suspense>
        </main>
      </div>

      {/* Modal Inspeksi Surveyor (Lazy Mounted) */}
      {isInspectionModalOpen && twinTruck && (
        <Suspense fallback={null}>
          <TireInspectionModal
            isOpen={isInspectionModalOpen}
            onClose={() => setIsInspectionModalOpen(false)}
            slot={twin.selectedSlot}
            truckUnitCode={twinTruck.unitCode}
            currentOdometer={twinTruck.currentOdometer}
            onSaveInspection={(t, odo) => {
              if (source.isApi) {
                return tireApi.handleSaveInspection(t, odo);
              }
              fleet.handleSaveInspection(t, odo);
              addToast(
                "success",
                `Audit Roda ${t.currentPosition} Berhasil Disimpan`,
              );
            }}
            onSaveAndNext={twin.handleSaveAndNext}
          />
        </Suspense>
      )}

      {/* Modal Rotasi Ban Mekanik (Lazy Mounted) */}
      {isRotationModalOpen && twinTruck && (
        <Suspense fallback={null}>
          <TireRotationModal
            isOpen={isRotationModalOpen}
            onClose={() => setIsRotationModalOpen(false)}
            sourceSlot={twin.selectedSlot}
            allTruckTires={twinTruck.tires}
            warehouseTires={twinWarehouseTires}
            chassisType={
              source.chassisList.find(
                (c) => c.attachedHeadId === twinTruck.id,
              )?.type || twinTruck.chassisType
            }
            truckUnitCode={twinTruck.unitCode}
            currentOdometer={twinTruck.currentOdometer}
            onExecuteRotation={twin.handleExecuteRotation}
          />
        </Suspense>
      )}

      {/* Modal Terima Ban Gudang (Lazy Mounted) */}
      {isReceiveModalOpen && (
        <Suspense fallback={null}>
          <ReceiveTireModal
            isOpen={isReceiveModalOpen}
            onClose={() => setIsReceiveModalOpen(false)}
            onConfirmReceive={fleet.handleConfirmReceiveTire}
          />
        </Suspense>
      )}

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default function App() {
  const { toasts, addToast, removeToast } = useToast();
  const { user, isAuthenticated, isInitializing, clearAuthSession } = useAuth();

  const logoutMutation = useLogoutMutation({
    onSettled: () => {
      clearAuthSession();
      addToast("info", "Sesi Berakhir", "Anda telah keluar dari sistem FMS.");
    },
  });

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <Spinner size="lg" text="Memverifikasi sesi autentikasi..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
              <Spinner size="lg" text="Memuat halaman login..." />
            </div>
          }
        >
          <LoginView
            onLoginSuccess={(userName, role) => {
              const roleLabel =
                role in ROLE_LABELS
                  ? ROLE_LABELS[role as keyof typeof ROLE_LABELS]
                  : role;
              addToast(
                "success",
                `Selamat datang, ${userName}`,
                `Login aktif sebagai ${roleLabel}.`,
              );
            }}
          />
        </Suspense>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </>
    );
  }

  return (
    <AuthenticatedWorkspace
      currentUser={user}
      onLogout={() => logoutMutation.mutate(undefined)}
      isLoggingOut={logoutMutation.isPending}
      addToast={addToast}
      toasts={toasts}
      removeToast={removeToast}
    />
  );
}
