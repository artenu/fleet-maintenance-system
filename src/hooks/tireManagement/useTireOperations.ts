// src/hooks/tireManagement/useTireOperations.ts
import { useState, type Dispatch, type SetStateAction } from "react";
import type {
  TruckFleetTireItem,
  TireAsset,
  WheelPosition,
  WheelSlotEvaluation,
} from "@/types/TireManagement/tires";
import type { RotationResultPayload } from "@/types/DigitalTwinView/DigitalTwinViewTypes";
import type { TireLifecycleEvent } from "@/types/TireLifecycleView";
import { useCurrentUser } from "@/hooks/auth";
import { formatActorBadge } from "@/types/auth/auth";
import {
  evaluateWheelSlot,
  updateTruckTireInspection,
  getNextAuditWheelSlot,
  executeTireRotation,
  installTireToSlot,
  swapTireWithSpare,
  applyMechanicOverride,
  moveTireBetweenSlots,
  transferTireFromOtherTruck,
  removeTireToAfkir,
  getTotalPunctureCount,
} from "@/utils/tireManagement";
import {
  markTireInspectionCompleted,
  isMonthlyAuditDone,
  formatDateOnly,
} from "@/utils/auditSchedule";

interface UseTireOperationsProps {
  truckList: TruckFleetTireItem[];
  setTruckList: Dispatch<SetStateAction<TruckFleetTireItem[]>>;
  activeTruck: TruckFleetTireItem;
  warehouseTires: TireAsset[];
  setWarehouseTires: Dispatch<SetStateAction<TireAsset[]>>;
  addToast: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
  onLogActivity?: (
    desc: string,
    type: "ROTASI_GANDAR" | "GANTI_BARU" | "VULKANISIR" | "AFKIR",
  ) => void;
  onRecordTireEvent?: (event: Omit<TireLifecycleEvent, "id">) => void;
}

export function useTireOperations({
  truckList,
  setTruckList,
  activeTruck,
  warehouseTires,
  setWarehouseTires,
  addToast,
  onLogActivity,
  onRecordTireEvent,
}: UseTireOperationsProps) {
  const currentUser = useCurrentUser();
  const currentActorLabel = formatActorBadge(currentUser);
  const [selectedSlot, setSelectedSlot] = useState<WheelSlotEvaluation | null>(
    null,
  );

  const handleSaveInspection = (
    updatedTire: TireAsset,
    newOdometer: number,
  ) => {
    // 1. Terapkan hasil inspeksi ban ke truk aktif
    const [inspectedTruck] = updateTruckTireInspection(
      [activeTruck],
      activeTruck.id,
      updatedTire,
      newOdometer,
    );

    // 2. Jika semua ban sudah diinspeksi ➔ tandai bagian Inspeksi Ban selesai (tutup penuh jika Form Surveyor BAP juga selesai)
    const isTireAuditCompleted = isMonthlyAuditDone(inspectedTruck);
    const tireDoneDate =
      updatedTire.lastInspectionDate || formatDateOnly(new Date());
    const auditCompletion = isTireAuditCompleted
      ? markTireInspectionCompleted(inspectedTruck.auditSchedule, tireDoneDate)
      : null;

    const finalTruck: TruckFleetTireItem = auditCompletion
      ? {
          ...inspectedTruck,
          auditSchedule: auditCompletion.updatedSchedule,
        }
      : inspectedTruck;

    setTruckList((prev) => {
      return prev.map((t) => {
        if (t.id === finalTruck.id) {
          return finalTruck;
        }
        return t;
      });
    });
    setSelectedSlot(
      evaluateWheelSlot(updatedTire.currentPosition, updatedTire, newOdometer),
    );

    if (auditCompletion) {
      if (auditCompletion.fullyCompleted) {
        addToast(
          "success",
          `Audit Bulanan ${activeTruck.unitCode} Lengkap (2/2)!`,
          `Seluruh ban & Form Surveyor BAP selesai. Jadwal audit berikutnya: ${finalTruck.auditSchedule.nextAuditSchedule}`,
        );
      } else {
        addToast(
          "info",
          `Inspeksi Ban ${activeTruck.unitCode} Selesai (1/2)`,
          "Seluruh ban sudah diinspeksi. Lanjutkan pengisian Form Surveyor (BAP) agar audit bulanan tuntas.",
        );
      }
    }

    if (onRecordTireEvent) {
      const prevTire = activeTruck.tires.find((t) => t.id === updatedTire.id);
      const todayStr =
        updatedTire.lastInspectionDate ||
        new Date().toISOString().split("T")[0];
      const actor = updatedTire.inspectorName || currentActorLabel;

      onRecordTireEvent({
        tireId: updatedTire.id,
        serialNumber: updatedTire.serialNumber,
        eventType: "INSPECTED",
        eventDate: todayStr,
        toPosition: updatedTire.currentPosition,
        plateNumberSnapshot: activeTruck.plateNumber,
        unitCodeSnapshot: activeTruck.unitCode,
        odometerKm: newOdometer,
        kmDelta: Math.max(0, newOdometer - (updatedTire.installOdometer || 0)),
        physicalPercent: updatedTire.lastInspectionPercent,
        retreadStatusBefore: prevTire?.retreadStatus,
        retreadStatusAfter: updatedTire.retreadStatus,
        notes:
          updatedTire.inspectionNotes ||
          `Inspeksi fisik ${updatedTire.lastInspectionPercent}% (${updatedTire.pressurePsi || "-"} PSI)`,
        actorName: actor,
      });

      const prevPunctures = getTotalPunctureCount(prevTire);
      const nextPunctures = getTotalPunctureCount(updatedTire);
      if (nextPunctures > prevPunctures) {
        const cycleKey =
          updatedTire.retreadStatus === "AFKIR"
            ? "R3"
            : updatedTire.retreadStatus;
        onRecordTireEvent({
          tireId: updatedTire.id,
          serialNumber: updatedTire.serialNumber,
          eventType: "PUNCTURE_REPAIRED",
          eventDate: todayStr,
          toPosition: updatedTire.currentPosition,
          plateNumberSnapshot: activeTruck.plateNumber,
          unitCodeSnapshot: activeTruck.unitCode,
          odometerKm: newOdometer,
          physicalPercent: updatedTire.lastInspectionPercent,
          retreadCycle: cycleKey,
          notes: `Update jumlah tambal/bocor menjadi ${nextPunctures}x (siklus ${updatedTire.retreadStatus})`,
          actorName: actor,
        });
      }

      if (
        updatedTire.retreadStatus === "AFKIR" &&
        prevTire?.retreadStatus !== "AFKIR"
      ) {
        if (onLogActivity) {
          onLogActivity(
            `Ban ${updatedTire.serialNumber} pada posisi ${updatedTire.currentPosition} unit ${activeTruck.unitCode} ditandai AFKIR saat inspeksi surveyor.`,
            "AFKIR",
          );
        }
        onRecordTireEvent({
          tireId: updatedTire.id,
          serialNumber: updatedTire.serialNumber,
          eventType: "MARKED_AFKIR",
          eventDate: todayStr,
          toPosition: updatedTire.currentPosition,
          plateNumberSnapshot: activeTruck.plateNumber,
          unitCodeSnapshot: activeTruck.unitCode,
          odometerKm: newOdometer,
          physicalPercent: updatedTire.lastInspectionPercent,
          retreadStatusBefore: prevTire?.retreadStatus,
          retreadStatusAfter: "AFKIR",
          notes: "Ban ditandai AFKIR saat inspeksi surveyor",
          actorName: actor,
        });
      }
    }
  };

  const handleExecuteRotation = (payload: RotationResultPayload) => {
    const result = executeTireRotation(
      truckList,
      warehouseTires,
      activeTruck.id,
      payload,
    );
    setTruckList(result.updatedTruckList);
    setWarehouseTires(result.updatedWarehouseTires);
    setSelectedSlot(null);

    if (onLogActivity) {
      if (payload.mode === "SWAP_POSITION") {
        const targetText = payload.targetPosition
          ? ` ➔ ${payload.targetPosition}`
          : "";
        onLogActivity(
          `Rotasi Gandar pada unit ${activeTruck.unitCode}: ${payload.reason || "Rotasi tapak ban rutin"} (${payload.sourcePosition}${targetText}).`,
          "ROTASI_GANDAR",
        );
      } else if (payload.mode === "REPLACE_FROM_WAREHOUSE") {
        const dest = payload.sourceTireDestination || "GUDANG";
        if (dest === "AFKIR") {
          onLogActivity(
            `Afkir ban ${payload.sourceTire.serialNumber} dari slot ${payload.sourcePosition} unit ${activeTruck.unitCode} (${payload.reason}) — dipindahkan ke Area Afkir/Scrap Gudang.`,
            "AFKIR",
          );
        } else if (dest === "VULKANISIR") {
          onLogActivity(
            `Pengiriman ban ${payload.sourceTire.serialNumber} dari slot ${payload.sourcePosition} unit ${activeTruck.unitCode} ke Vendor Vulkanisir (${payload.reason}).`,
            "VULKANISIR",
          );
        } else {
          onLogActivity(
            `Pelepasan ban ${payload.sourceTire.serialNumber} dari slot ${payload.sourcePosition} unit ${activeTruck.unitCode} ke Gudang Pool (${payload.reason}).`,
            "ROTASI_GANDAR",
          );
        }

        if (payload.warehouseTireToInstall) {
          const replacement = payload.warehouseTireToInstall;
          onLogActivity(
            `Pemasangan ban pengganti ${replacement.serialNumber} (${replacement.brand} ${replacement.retreadStatus}) dari Gudang ke slot ${payload.sourcePosition} unit ${activeTruck.unitCode}.`,
            replacement.retreadStatus === "R0" ? "GANTI_BARU" : "ROTASI_GANDAR",
          );
        }
      }
    }

    if (onRecordTireEvent) {
      const todayStr = new Date().toISOString().split("T")[0];
      if (payload.mode === "SWAP_POSITION" && payload.targetPosition) {
        onRecordTireEvent({
          tireId: payload.sourceTire.id,
          serialNumber: payload.sourceTire.serialNumber,
          eventType: "ROTATED",
          eventDate: todayStr,
          fromPosition: payload.sourcePosition,
          toPosition: payload.targetPosition,
          plateNumberSnapshot: activeTruck.plateNumber,
          unitCodeSnapshot: activeTruck.unitCode,
          odometerKm: payload.odometer,
          physicalPercent: payload.sourceTire.lastInspectionPercent,
          notes: `${payload.reason} (${payload.sourcePosition} ➔ ${payload.targetPosition})`,
          actorName: payload.mechanicPic,
        });
      } else if (
        payload.mode === "REPLACE_FROM_WAREHOUSE" &&
        payload.warehouseTireToInstall
      ) {
        const dest = payload.sourceTireDestination || "GUDANG";
        onRecordTireEvent({
          tireId: payload.sourceTire.id,
          serialNumber: payload.sourceTire.serialNumber,
          eventType:
            dest === "VULKANISIR"
              ? "SENT_TO_RETREAD"
              : dest === "AFKIR"
                ? "MARKED_AFKIR"
                : "REMOVED",
          eventDate: todayStr,
          fromPosition: payload.sourcePosition,
          toPosition: dest,
          plateNumberSnapshot: activeTruck.plateNumber,
          unitCodeSnapshot: activeTruck.unitCode,
          odometerKm: payload.odometer,
          kmDelta: Math.max(
            0,
            payload.odometer - (payload.sourceTire.installOdometer || 0),
          ),
          physicalPercent: payload.sourceTire.lastInspectionPercent,
          retreadStatusBefore: payload.sourceTire.retreadStatus,
          retreadStatusAfter:
            dest === "AFKIR" ? "AFKIR" : payload.sourceTire.retreadStatus,
          notes: `Dilepas dari ${payload.sourcePosition} ke ${dest} (${payload.reason})`,
          actorName: payload.mechanicPic,
        });
        onRecordTireEvent({
          tireId: payload.warehouseTireToInstall.id,
          serialNumber: payload.warehouseTireToInstall.serialNumber,
          eventType: "INSTALLED",
          eventDate: todayStr,
          fromPosition: "GUDANG",
          toPosition: payload.sourcePosition,
          plateNumberSnapshot: activeTruck.plateNumber,
          unitCodeSnapshot: activeTruck.unitCode,
          odometerKm: payload.odometer,
          physicalPercent: payload.warehouseTireToInstall.lastInspectionPercent,
          retreadStatusAfter: payload.warehouseTireToInstall.retreadStatus,
          notes: `Dipasang dari gudang ke ${payload.sourcePosition} unit ${activeTruck.plateNumber}`,
          actorName: payload.mechanicPic,
        });
      }
    }
  };

  const handleInstallTire = (position: WheelPosition, newTire: TireAsset) => {
    const enrichedTire: TireAsset = {
      ...newTire,
      initialPlateNumber: newTire.initialPlateNumber || activeTruck.plateNumber,
      initialPosition: newTire.initialPosition || position,
      initialPhysicalPercent:
        newTire.initialPhysicalPercent ?? newTire.lastInspectionPercent,
    };

    const result = installTireToSlot(
      truckList,
      warehouseTires,
      activeTruck.id,
      position,
      enrichedTire,
    );
    setTruckList(result.updatedTruckList);
    setWarehouseTires(result.updatedWarehouseTires);

    setSelectedSlot(
      evaluateWheelSlot(position, enrichedTire, activeTruck.currentOdometer),
    );

    addToast(
      "success",
      `Ban ${enrichedTire.serialNumber} Berhasil Dipasang di Slot ${position}!`,
      `Status: ${enrichedTire.retreadStatus}, Merk: ${enrichedTire.brand}, Odo Pasang: ${activeTruck.currentOdometer.toLocaleString("id-ID")} KM`,
    );

    if (onLogActivity) {
      const isNew = enrichedTire.retreadStatus === "R0";
      onLogActivity(
        `Pemasangan ban ${enrichedTire.serialNumber} (${enrichedTire.brand} ${enrichedTire.retreadStatus}) ke slot ${position} unit ${activeTruck.unitCode} dari stok gudang pool.`,
        isNew ? "GANTI_BARU" : "ROTASI_GANDAR",
      );
    }

    if (onRecordTireEvent) {
      onRecordTireEvent({
        tireId: enrichedTire.id,
        serialNumber: enrichedTire.serialNumber,
        eventType: "INSTALLED",
        eventDate:
          enrichedTire.installDate || new Date().toISOString().split("T")[0],
        fromPosition: "GUDANG",
        toPosition: position,
        plateNumberSnapshot: activeTruck.plateNumber,
        unitCodeSnapshot: activeTruck.unitCode,
        odometerKm: activeTruck.currentOdometer,
        physicalPercent: enrichedTire.lastInspectionPercent,
        retreadStatusAfter: enrichedTire.retreadStatus,
        notes: `Dipasang di slot ${position} unit ${activeTruck.plateNumber} (${activeTruck.unitCode})`,
        actorName: currentActorLabel,
      });
    }
  };

  const handleSaveAndNext = (updatedTire: TireAsset, newOdometer: number) => {
    handleSaveInspection(updatedTire, newOdometer);
    addToast(
      "success",
      `Audit Posisi ${updatedTire.currentPosition} Tersimpan`,
      `Kondisi fisik: ${updatedTire.lastInspectionPercent}%, Odo: ${newOdometer.toLocaleString("id-ID")} KM`,
    );

    const nextSlot = getNextAuditWheelSlot(
      updatedTire.currentPosition,
      activeTruck.chassisType,
      activeTruck.tires,
      Math.max(activeTruck.currentOdometer, newOdometer),
    );
    setSelectedSlot(nextSlot);
  };

  const handleEmergencySwapSpare = (position: WheelPosition) => {
    setTruckList((prev) => {
      return swapTireWithSpare(prev, activeTruck.id, position);
    });
    setSelectedSlot(null);

    if (onLogActivity) {
      onLogActivity(
        `Tukar darurat ban serep: Roda di posisi ${position} ditukar dengan Ban Serep (Spare) pada unit ${activeTruck.unitCode}.`,
        "ROTASI_GANDAR",
      );
    }
  };

  const handleApplyMechanicOverride = (
    position: WheelPosition,
    mechanicName: string,
    reason: string,
    overridePhotoUrl?: string,
  ) => {
    const result = applyMechanicOverride(
      truckList,
      activeTruck.id,
      position,
      mechanicName,
      reason,
      overridePhotoUrl,
    );
    setTruckList(result.updatedTruckList);

    if (result.updatedTire) {
      setSelectedSlot(
        evaluateWheelSlot(
          position,
          result.updatedTire,
          activeTruck.currentOdometer,
        ),
      );
    }
  };

  const handleMoveTireBetweenSlots = (
    fromPosition: WheelPosition,
    toPosition: WheelPosition,
  ) => {
    const updatedList = moveTireBetweenSlots(
      truckList,
      activeTruck.id,
      fromPosition,
      toPosition,
    );
    setTruckList(updatedList);

    const movedTire = activeTruck.tires.find((t) => {
      return t.currentPosition === fromPosition;
    });

    if (movedTire) {
      setSelectedSlot(
        evaluateWheelSlot(
          toPosition,
          { ...movedTire, currentPosition: toPosition },
          activeTruck.currentOdometer,
        ),
      );
    } else {
      setSelectedSlot(null);
    }

    addToast(
      "success",
      `Ban Berhasil Dipindahkan ke Slot ${toPosition}!`,
      `Dipindahkan dari posisi ${fromPosition} pada unit ${activeTruck.unitCode}.`,
    );

    if (onLogActivity) {
      onLogActivity(
        `Rotasi internal: Ban ${movedTire?.serialNumber || ""} dipindahkan dari slot ${fromPosition} ke slot ${toPosition} pada unit ${activeTruck.unitCode}.`,
        "ROTASI_GANDAR",
      );
    }
  };

  const handleTransferTireFromOtherTruck = (
    sourceTruckId: string,
    sourceTireId: string,
    targetPosition: WheelPosition,
  ) => {
    const sourceTruck = truckList.find((t) => {
      return t.id === sourceTruckId;
    });
    const sourceTire = sourceTruck?.tires.find((t) => {
      return t.id === sourceTireId;
    });

    const updatedList = transferTireFromOtherTruck(
      truckList,
      sourceTruckId,
      sourceTireId,
      activeTruck.id,
      targetPosition,
      activeTruck.currentOdometer,
    );
    setTruckList(updatedList);

    if (sourceTire) {
      setSelectedSlot(
        evaluateWheelSlot(
          targetPosition,
          {
            ...sourceTire,
            currentVehicleId: activeTruck.id,
            currentPosition: targetPosition,
            installOdometer: activeTruck.currentOdometer,
          },
          activeTruck.currentOdometer,
        ),
      );
    } else {
      setSelectedSlot(null);
    }

    addToast(
      "success",
      `Mutasi Ban Lintas Armada Berhasil!`,
      `Ban ${sourceTire?.serialNumber || ""} dipindahkan dari unit ${sourceTruck?.unitCode || sourceTruckId} ke slot ${targetPosition} unit ${activeTruck.unitCode}.`,
    );

    if (onLogActivity) {
      onLogActivity(
        `Mutasi kanibalisasi: Ban ${sourceTire?.serialNumber || ""} dipindahkan dari unit ${sourceTruck?.unitCode || sourceTruckId} ke slot ${targetPosition} unit ${activeTruck.unitCode}.`,
        "ROTASI_GANDAR",
      );
    }
  };

  const handleRemoveTireToAfkir = (
    position: WheelPosition,
    reason: string = "Ban rusak / tidak layak pakai — dilepas dari Digital Twin ke Area Afkir Gudang",
  ) => {
    const prevTire = activeTruck.tires.find(
      (t) => t.currentPosition === position,
    );
    const result = removeTireToAfkir(
      truckList,
      warehouseTires,
      activeTruck.id,
      position,
      activeTruck.currentOdometer,
      reason,
    );
    if (!result.removedTire) {
      return;
    }

    setTruckList(result.updatedTruckList);
    setWarehouseTires(result.updatedWarehouseTires);
    setSelectedSlot(
      evaluateWheelSlot(position, null, activeTruck.currentOdometer),
    );

    const removed = result.removedTire;
    addToast(
      "warning",
      `Ban ${removed.serialNumber} Diafkirkan & Masuk Gudang Scrap`,
      `Dilepas dari slot ${position} unit ${activeTruck.unitCode}, tercatat di Riwayat Mutasi & Pencatatan Gudang (Area Afkir).`,
    );

    if (onLogActivity) {
      onLogActivity(
        `Afkir & lepas ban ${removed.serialNumber} dari slot ${position} unit ${activeTruck.unitCode} ke Area Afkir/Scrap Gudang (${reason}).`,
        "AFKIR",
      );
    }

    if (onRecordTireEvent) {
      onRecordTireEvent({
        tireId: removed.id,
        serialNumber: removed.serialNumber,
        eventType: "MARKED_AFKIR",
        eventDate:
          removed.warehouseEntryDate || new Date().toISOString().split("T")[0],
        fromPosition: position,
        toPosition: "AFKIR",
        plateNumberSnapshot: activeTruck.plateNumber,
        unitCodeSnapshot: activeTruck.unitCode,
        odometerKm: activeTruck.currentOdometer,
        kmDelta: Math.max(
          0,
          activeTruck.currentOdometer - (prevTire?.installOdometer || 0),
        ),
        physicalPercent: removed.lastInspectionPercent,
        retreadStatusBefore: prevTire?.retreadStatus,
        retreadStatusAfter: "AFKIR",
        notes: `Dilepas & diafkirkan dari Digital Twin ke Area Scrap Gudang. ${reason}`,
        actorName: currentActorLabel,
      });
    }
  };

  return {
    selectedSlot,
    setSelectedSlot,
    handleSaveInspection,
    handleExecuteRotation,
    handleInstallTire,
    handleMoveTireBetweenSlots,
    handleTransferTireFromOtherTruck,
    handleRemoveTireToAfkir,
    handleSaveAndNext,
    handleEmergencySwapSpare,
    handleApplyMechanicOverride,
  };
}
