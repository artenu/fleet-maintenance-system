// src/hooks/auditSchedule/useAuditReschedule.ts
import { useMemo, type Dispatch, type SetStateAction } from "react";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import {
  getAuditStatus,
  markVehicleInspectionCompleted,
  formatDateOnly,
} from "@/utils/auditSchedule";

interface UseAuditRescheduleProps {
  truckList: TruckFleetTireItem[];
  setTruckList: Dispatch<SetStateAction<TruckFleetTireItem[]>>;
  addToast?: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
}

/**
 * State global dispensasi audit & penyelesaian Form Surveyor BAP (dipakai di useFleetMaintenance)
 */
export function useAuditReschedule({
  truckList,
  setTruckList,
  addToast,
}: UseAuditRescheduleProps) {
  const overdueCount = useMemo(() => {
    return truckList.filter((t) => {
      return getAuditStatus(t.auditSchedule) === "OVERDUE";
    }).length;
  }, [truckList]);

  const handleRescheduleTruck = (
    truckId: string,
    reason: string,
    newDate: string,
  ) => {
    setTruckList((prev) => {
      return prev.map((t) => {
        if (t.id === truckId) {
          return {
            ...t,
            auditSchedule: {
              ...t.auditSchedule,
              rescheduledTo: newDate,
              rescheduleReason: reason,
              rescheduleCount: (t.auditSchedule.rescheduleCount || 0) + 1,
            },
          };
        }
        return t;
      });
    });
  };

  const handleCompleteVehicleInspection = (
    unitCode: string,
    bapId: string,
    inspectionDate: string = formatDateOnly(new Date()),
  ) => {
    let fullyCompletedUnit = false;
    let nextDueDate = "";

    setTruckList((prev) => {
      return prev.map((t) => {
        if (t.unitCode !== unitCode) {
          return t;
        }
        const { updatedSchedule, fullyCompleted } =
          markVehicleInspectionCompleted(t.auditSchedule, bapId, inspectionDate);
        fullyCompletedUnit = fullyCompleted;
        nextDueDate = updatedSchedule.nextAuditSchedule || "";
        return {
          ...t,
          auditSchedule: updatedSchedule,
        };
      });
    });

    if (addToast) {
      if (fullyCompletedUnit) {
        addToast(
          "success",
          `Audit Bulanan ${unitCode} Lengkap (2/2)!`,
          `Inspeksi Ban & Form Surveyor BAP telah selesai. Jadwal berikutnya: ${nextDueDate}`,
        );
      } else {
        addToast(
          "info",
          `Form Surveyor BAP ${unitCode} Tersimpan (1/2)`,
          "Silakan lengkapi inspeksi seluruh ban di Digital Twin agar audit bulanan selesai penuh.",
        );
      }
    }
  };

  return {
    overdueCount,
    handleRescheduleTruck,
    handleCompleteVehicleInspection,
  };
}
