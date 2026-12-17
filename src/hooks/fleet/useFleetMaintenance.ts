// src/hooks/fleet/useFleetMaintenance.ts
import { useState, useMemo } from "react";
import { mockTruckTireList } from "@/data/mockTires";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { useChassisOperations } from "@/hooks/truckCoupling";
import { useAuditReschedule } from "@/hooks/auditSchedule";
import { useTireOperations, useWarehouseTires } from "@/hooks/tireManagement";
import { useTireHistory, useTireLifecycle } from "@/hooks/history";

export function useFleetMaintenance(
  addToast: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void,
) {
  // 1. Master Fleet State
  const [truckList, setTruckList] =
    useState<TruckFleetTireItem[]>(mockTruckTireList);
  const [selectedTruckId, setSelectedTruckId] = useState<string>(
    mockTruckTireList[0].id,
  );

  const activeTruck = useMemo(() => {
    return (
      truckList.find((t) => {
        return t.id === selectedTruckId;
      }) || truckList[0]
    );
  }, [truckList, selectedTruckId]);

  // 2. Modul Audit Trail Riwayat Mutasi & Rotasi
  const historyOps = useTireHistory();

  // 3. Modul Operasi Sasis (Coupling)
  const chassisOps = useChassisOperations({
    truckList,
    setTruckList,
    addToast,
    onLogActivity: (truckCode, desc, type) => {
      historyOps.appendHistoryLog(truckCode, desc, type);
    },
  });

  // 4. Modul Gudang Ban Pool
  const warehouseOps = useWarehouseTires({
    addToast,
    onLogActivity: (truck, desc, type) => {
      historyOps.appendHistoryLog(truck, desc, type);
    },
  });

  // 5. Modul Audit & Penundaan Izin (Reschedule) + Integrasi BAP Surveyor
  const auditOps = useAuditReschedule({
    truckList,
    setTruckList,
    addToast,
  });

  // 6. Modul Siklus Hidup & Status Akhir Ban (MOM 23 #7)
  const lifecycleOps = useTireLifecycle({
    truckList,
    setTruckList,
    warehouseTires: warehouseOps.warehouseTires,
    setWarehouseTires: warehouseOps.setWarehouseTires,
    addToast,
    onLogActivity: (truck, desc, type) => {
      historyOps.appendHistoryLog(truck, desc, type);
    },
  });

  // 7. Modul Operasi Ban (Tires)
  const tireOps = useTireOperations({
    truckList,
    setTruckList,
    activeTruck,
    warehouseTires: warehouseOps.warehouseTires,
    setWarehouseTires: warehouseOps.setWarehouseTires,
    addToast,
    onLogActivity: (desc, type) => {
      historyOps.appendHistoryLog(activeTruck.unitCode, desc, type);
    },
    onRecordTireEvent: lifecycleOps.appendTireEvent,
  });

  // Sinkronkan juga penerimaan ban gudang baru ke timeline lifecycle
  const handleConfirmReceiveTireWithLifecycle = (
    newTire: Parameters<typeof warehouseOps.handleConfirmReceiveTire>[0],
  ) => {
    warehouseOps.handleConfirmReceiveTire(newTire);
    const todayStr = new Date().toISOString().split("T")[0];
    const actor = newTire.supplierName || "Admin Gudang Pool";
    if (newTire.retreadStatus === "R0") {
      lifecycleOps.appendTireEvent({
        tireId: newTire.id,
        serialNumber: newTire.serialNumber,
        eventType: "PURCHASED",
        eventDate: newTire.purchaseDate || todayStr,
        physicalPercent: newTire.lastInspectionPercent,
        retreadStatusAfter: "R0",
        amount: newTire.purchasePrice,
        notes: `Pembelian ban baru ${newTire.brand} (Tahun ${newTire.productionYear || "-"})`,
        actorName: actor,
      });
    } else {
      lifecycleOps.appendTireEvent({
        tireId: newTire.id,
        serialNumber: newTire.serialNumber,
        eventType: "RETREADED",
        eventDate: newTire.warehouseEntryDate || todayStr,
        physicalPercent: newTire.lastInspectionPercent,
        retreadStatusAfter: newTire.retreadStatus,
        amount: newTire.purchasePrice,
        notes: `Selesai vulkanisir (${newTire.retreadStatus}) masuk gudang`,
        actorName: actor,
      });
    }
    lifecycleOps.appendTireEvent({
      tireId: newTire.id,
      serialNumber: newTire.serialNumber,
      eventType: "RECEIVED_TO_WAREHOUSE",
      eventDate: newTire.warehouseEntryDate || todayStr,
      toPosition: "GUDANG",
      physicalPercent: newTire.lastInspectionPercent,
      retreadStatusAfter: newTire.retreadStatus,
      notes: "Masuk stok gudang pool (Exp 5 tahun jika tidak terpakai)",
      actorName: "Admin Gudang Pool",
    });
  };

  const handleReturnFromRetreadWithLifecycle = (tireId: string) => {
    const returned = warehouseOps.handleReturnFromRetread(tireId);
    if (!returned) {
      return;
    }
    const todayStr = new Date().toISOString().split("T")[0];
    lifecycleOps.appendTireEvent({
      tireId: returned.id,
      serialNumber: returned.serialNumber,
      eventType: "RETREADED",
      eventDate: todayStr,
      fromPosition: "VULKANISIR",
      toPosition: "GUDANG",
      physicalPercent: returned.lastInspectionPercent,
      retreadStatusAfter: returned.retreadStatus,
      notes: `Selesai vulkanisir (${returned.retreadStatus}) dan kembali ke rak Gudang Standby`,
      actorName: "Admin Gudang Pool",
    });
  };

  const handleCoupleChassisWithSlotReset = (
    truckId: string,
    newChassis: Parameters<typeof chassisOps.handleCoupleChassis>[1],
  ) => {
    chassisOps.handleCoupleChassis(truckId, newChassis);
    if (truckId === selectedTruckId) {
      tireOps.setSelectedSlot(null);
    }
  };

  const handleUncoupleChassisWithSlotReset = (truckId: string) => {
    chassisOps.handleUncoupleChassis(truckId);
    if (truckId === selectedTruckId) {
      tireOps.setSelectedSlot(null);
    }
  };

  // Mengembalikan data lengkap
  return {
    truckList,
    setTruckList,
    selectedTruckId,
    setSelectedTruckId,
    activeTruck,
    // Operasi Sasis
    ...chassisOps,
    handleCoupleChassis: handleCoupleChassisWithSlotReset,
    handleUncoupleChassis: handleUncoupleChassisWithSlotReset,
    // Operasi Audit / Reschedule
    ...auditOps,
    // Operasi Ban
    ...tireOps,
    // Operasi Gudang
    ...warehouseOps,
    handleConfirmReceiveTire: handleConfirmReceiveTireWithLifecycle,
    handleReturnFromRetread: handleReturnFromRetreadWithLifecycle,
    // Operasi Riwayat Mutasi (Audit Trail)
    ...historyOps,
    // Operasi Siklus Hidup & Status Akhir Ban
    ...lifecycleOps,
  };
}
