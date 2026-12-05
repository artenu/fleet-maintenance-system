// src/App.tsx
import { useState, useEffect, lazy, Suspense } from "react";
import Sidebar, { type TireMaintenanceView } from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import { Spinner } from "./components/common";
import ToastContainer from "./components/common/Toast";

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
const TireInventoryView = lazy(() => import("./views/TireInventoryView"));
const TireHistoryView = lazy(() => import("./views/TireHistoryView"));
const TireLifecycleView = lazy(() => import("./views/TireLifecycleView"));
const TireAnalyticsView = lazy(() => import("./views/TireAnalyticsView"));
const TireAuditScheduleView = lazy(
  () => import("./views/TireAuditScheduleView"),
);
const FleetHealthDashboardView = lazy(
  () => import("./views/FleetHealthDashboardView"),
);
const VehicleInspectionView = lazy(
  () => import("./views/VehicleInspectionView"),
);
const TruckCouplingView = lazy(() => import("./views/TruckCouplingView"));
const LoginView = lazy(() => import("./views/LoginView"));

// Custom Hooks & Constants
import { useToast } from "@/hooks/common";
import { useAuth } from "@/hooks/auth";
import { useLogoutMutation } from "@/hooks/mutations";
import { useFleetMaintenance } from "@/hooks/fleet";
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
  const standbyWarehouseTires = fleet.warehouseTires.filter(
    (t) => t.currentPosition === "GUDANG" && t.retreadStatus !== "AFKIR",
  );
  const afkirWarehouseCount = fleet.warehouseTires.filter(
    (t) => t.currentPosition === "AFKIR" || t.retreadStatus === "AFKIR",
  ).length;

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
        overdueCount={fleet.overdueCount}
        incompleteTiresTruckCount={fleet.incompleteTiresTruckCount}
        standbyWarehouseCount={standbyWarehouseTires.length}
        afkirWarehouseCount={afkirWarehouseCount}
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
            }>
            {activeView === "digital-twin" && (
              <DigitalTwinView
                activeTruck={fleet.activeTruck}
                chassisList={fleet.chassisList}
                warehouseTires={standbyWarehouseTires}
                selectedSlot={fleet.selectedSlot}
                onSelectSlot={fleet.setSelectedSlot}
                truckList={fleet.truckList}
                onSelectTruck={(truckId) => {
                  fleet.setSelectedTruckId(truckId);
                  fleet.setSelectedSlot(null);
                }}
                onOpenInspection={() => setIsInspectionModalOpen(true)}
                onOpenRotation={() => setIsRotationModalOpen(true)}
                onEmergencySwapSpare={fleet.handleEmergencySwapSpare}
                onApplyMechanicOverride={fleet.handleApplyMechanicOverride}
                onInstallTire={fleet.handleInstallTire}
                onMoveTireBetweenSlots={fleet.handleMoveTireBetweenSlots}
                onTransferTireFromOtherTruck={
                  fleet.handleTransferTireFromOtherTruck
                }
                onRemoveTireToAfkir={fleet.handleRemoveTireToAfkir}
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

            {activeView === "fleet-health" && (
              <FleetHealthDashboardView
                truckList={fleet.truckList}
                chassisList={fleet.chassisList}
                warehouseTires={fleet.warehouseTires}
                onSelectTruck={(truckId) => {
                  fleet.setSelectedTruckId(truckId);
                  setActiveView("digital-twin");
                }}
                onNavigateCoupling={() => setActiveView("coupling")}
                onNavigateScheduling={() => setActiveView("audit-schedule")}
                onNavigateInventory={() => setActiveView("inventory")}
                onNavigateUpdateTires={(plateNumber) => {
                  if (plateNumber) {
                    const target = fleet.truckList.find((t) => {
                      return t.plateNumber === plateNumber;
                    });
                    if (target) {
                      fleet.setSelectedTruckId(target.id);
                      fleet.setSelectedSlot(null);
                    }
                  }
                  setActiveView("digital-twin");
                }}
              />
            )}

            {activeView === "coupling" && (
              <TruckCouplingView
                truckList={fleet.truckList}
                chassisList={fleet.chassisList}
                onCouple={fleet.handleCoupleChassis}
                onUncouple={fleet.handleUncoupleChassis}
              />
            )}

            {activeView === "vehicle-inspection" && (
              <VehicleInspectionView
                key={inspectionTargetUnitCode}
                initialUnitCode={inspectionTargetUnitCode}
                truckList={fleet.truckList}
                onNavigateToTireInspection={(truckId) => {
                  fleet.setSelectedTruckId(truckId);
                  fleet.setSelectedSlot(null);
                  setActiveView("digital-twin");
                }}
                onNavigateToScheduling={() => setActiveView("audit-schedule")}
                onSuccessSubmit={(unitCode, bapId, inspectionDate) => {
                  fleet.handleCompleteVehicleInspection(
                    unitCode,
                    bapId,
                    inspectionDate,
                  );
                }}
              />
            )}

            {(activeView === "inventory" ||
              activeView === "inventory-afkir") && (
              <TireInventoryView
                key={activeView}
                truckList={fleet.truckList}
                warehouseTires={fleet.warehouseTires}
                initialRetreadFilter={
                  activeView === "inventory-afkir" ? "AFKIR" : "ALL"
                }
                lifecycleRecords={fleet.lifecycleRecords}
                onDisposeTire={fleet.handleDisposeTire}
                onReturnFromRetread={fleet.handleReturnFromRetread}
                onReceiveNewTire={() => setIsReceiveModalOpen(true)}
              />
            )}

            {activeView === "history" && (
              <TireHistoryView historyLogs={fleet.historyLogs} />
            )}

            {activeView === "tire-lifecycle" && (
              <TireLifecycleView
                records={fleet.lifecycleRecords}
                onDisposeTire={fleet.handleDisposeTire}
              />
            )}

            {activeView === "cpk-analytics" && (
              <TireAnalyticsView
                truckList={fleet.truckList}
                warehouseTires={standbyWarehouseTires}
              />
            )}
            {(activeView === "audit-schedule" ||
              activeView === "audit-history") && (
              <TireAuditScheduleView
                key={activeView}
                truckList={fleet.truckList}
                initialTab={
                  activeView === "audit-history"
                    ? "COMPLIANCE_HISTORY"
                    : "SCHEDULE"
                }
                onRescheduleTruck={fleet.handleRescheduleTruck}
                onNavigateTireInspection={(truckId) => {
                  fleet.setSelectedTruckId(truckId);
                  fleet.setSelectedSlot(null);
                  setActiveView("digital-twin");
                }}
                onNavigateSurveyorInspection={(unitCode) => {
                  setInspectionTargetUnitCode(unitCode);
                  setActiveView("vehicle-inspection");
                }}
              />
            )}
          </Suspense>
        </main>
      </div>

      {/* Modal Inspeksi Surveyor (Lazy Mounted) */}
      {isInspectionModalOpen && (
        <Suspense fallback={null}>
          <TireInspectionModal
            isOpen={isInspectionModalOpen}
            onClose={() => setIsInspectionModalOpen(false)}
            slot={fleet.selectedSlot}
            truckUnitCode={fleet.activeTruck.unitCode}
            currentOdometer={fleet.activeTruck.currentOdometer}
            onSaveInspection={(t, odo) => {
              fleet.handleSaveInspection(t, odo);
              addToast(
                "success",
                `Audit Roda ${t.currentPosition} Berhasil Disimpan`,
              );
            }}
            onSaveAndNext={fleet.handleSaveAndNext}
          />
        </Suspense>
      )}

      {/* Modal Rotasi Ban Mekanik (Lazy Mounted) */}
      {isRotationModalOpen && (
        <Suspense fallback={null}>
          <TireRotationModal
            isOpen={isRotationModalOpen}
            onClose={() => setIsRotationModalOpen(false)}
            sourceSlot={fleet.selectedSlot}
            allTruckTires={fleet.activeTruck.tires}
            warehouseTires={standbyWarehouseTires}
            chassisType={
              fleet.chassisList.find(
                (c) => c.attachedHeadId === fleet.activeTruck.id,
              )?.type || fleet.activeTruck.chassisType
            }
            truckUnitCode={fleet.activeTruck.unitCode}
            currentOdometer={fleet.activeTruck.currentOdometer}
            onExecuteRotation={fleet.handleExecuteRotation}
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
          }>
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
