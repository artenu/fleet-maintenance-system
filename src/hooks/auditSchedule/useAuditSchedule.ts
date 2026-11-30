// src/hooks/auditSchedule/useAuditSchedule.ts
import { useState, useMemo } from "react";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import type {
  UseAuditScheduleProps,
  AuditStatusFilter,
  AuditScheduleMetrics,
  MonthlyAuditHistoryRecord,
  TruckAuditComplianceSummary,
  AuditComplianceTier,
} from "@/types/TireAuditScheduleView/TireAuditScheduleViewTypes";
import {
  getAuditStatus,
  getExtendedDueDate,
  getDaysUntilDue,
  isCombinedAuditComplete,
  formatDateOnly,
} from "@/utils/auditSchedule";
import { mockPastMonthlyAuditHistory } from "@/data/mockAuditHistory";

/**
 * State halaman Jadwal Audit Bulanan Terpadu (Ban + Form Surveyor + Kepatuhan Historis)
 */
export function useAuditSchedule({
  truckList,
  onRescheduleTruck,
}: UseAuditScheduleProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<AuditStatusFilter>("ALL");

  // Filter tab histori bulanan
  const [historyTruckFilter, setHistoryTruckFilter] = useState<string>("ALL");

  // State Modal Reschedule
  const [targetTruck, setTargetTruck] = useState<TruckFleetTireItem | null>(
    null,
  );
  const [rescheduleReason, setRescheduleReason] = useState<string>(
    "Unit sedang membawa kontainer ekspor ke Pelabuhan Belawan",
  );
  const [extendDays, setExtendDays] = useState<number>(7);

  // Filter Data Truk (Tab 1: Jadwal Aktif)
  const filteredTrucks = useMemo(() => {
    return truckList.filter((truck) => {
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        truck.unitCode.toLowerCase().includes(query) ||
        truck.plateNumber.toLowerCase().includes(query) ||
        truck.driver.toLowerCase().includes(query) ||
        truck.auditSchedule.surveyorName.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        getAuditStatus(truck.auditSchedule) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [truckList, searchTerm, statusFilter]);

  // Gabungkan histori bulan sebelumnya + status bulan berjalan live dari `truckList`
  const combinedMonthlyHistory = useMemo<MonthlyAuditHistoryRecord[]>(() => {
    const today = new Date();
    const currentPeriodMonth = formatDateOnly(today).slice(0, 7);
    const currentPeriodLabel = today.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });

    const liveCurrentMonthRecords: MonthlyAuditHistoryRecord[] = truckList.map(
      (truck) => {
        const { auditSchedule } = truck;
        const tireDone = auditSchedule.tireInspectionCompletedAt || null;
        const vehicleDone = auditSchedule.vehicleInspectionCompletedAt || null;
        const completed = isCombinedAuditComplete(auditSchedule)
          ? auditSchedule.lastAuditDate || vehicleDone || tireDone
          : null;
        const daysLeft = getDaysUntilDue(auditSchedule, today);
        const daysDelay =
          !completed && daysLeft !== null && daysLeft < 0
            ? Math.abs(daysLeft)
            : 0;
        const isOnTime =
          Boolean(completed) &&
          (auditSchedule.rescheduleCount || 0) === 0 &&
          daysDelay === 0;

        return {
          id: `AUD-${truck.id}-${currentPeriodMonth}`,
          truckId: truck.id,
          unitCode: truck.unitCode,
          plateNumber: truck.plateNumber,
          periodMonth: currentPeriodMonth,
          periodLabel: `${currentPeriodLabel} (Bulan Ini)`,
          dueDate:
            auditSchedule.rescheduledTo ||
            auditSchedule.nextAuditSchedule ||
            "-",
          tireInspectionCompletedAt: tireDone,
          vehicleInspectionCompletedAt: vehicleDone,
          completedAt: completed,
          rescheduleCount: auditSchedule.rescheduleCount || 0,
          daysDelay,
          isOnTime,
          surveyorName: auditSchedule.surveyorName,
        };
      },
    );

    return [...liveCurrentMonthRecords, ...mockPastMonthlyAuditHistory].sort(
      (a, b) => b.periodMonth.localeCompare(a.periodMonth),
    );
  }, [truckList]);

  // Skor kepatuhan jadwal per unit truk (MOM 21 #4: unit mana yang cukup terkontrol)
  const complianceSummaries = useMemo<TruckAuditComplianceSummary[]>(() => {
    return truckList
      .map((truck) => {
        const truckLogs = combinedMonthlyHistory.filter(
          (r) => r.truckId === truck.id,
        );
        const totalCycles = truckLogs.length;
        const onTimeCount = truckLogs.filter((r) => r.isOnTime).length;
        const onTimeRatePercent =
          totalCycles > 0 ? Math.round((onTimeCount / totalCycles) * 100) : 0;
        const totalReschedules = truckLogs.reduce(
          (sum, r) => sum + r.rescheduleCount,
          0,
        );
        const avgDelayDays =
          totalCycles > 0
            ? Math.round(
                (truckLogs.reduce((sum, r) => sum + r.daysDelay, 0) /
                  totalCycles) *
                  10,
              ) / 10
            : 0;

        const tireDoneThisMonth = Boolean(
          truck.auditSchedule.tireInspectionCompletedAt,
        );
        const surveyorDoneThisMonth = Boolean(
          truck.auditSchedule.vehicleInspectionCompletedAt,
        );
        const completedThisMonth =
          (tireDoneThisMonth && surveyorDoneThisMonth) ||
          getAuditStatus(truck.auditSchedule) === "COMPLETED";

        let tier: AuditComplianceTier = "KURANG_TERKONTROL";
        if (onTimeRatePercent >= 80) {
          tier = "TERKONTROL_BAIK";
        } else if (onTimeRatePercent >= 50) {
          tier = "CUKUP_TERKONTROL";
        }

        return {
          truck,
          totalCycles,
          onTimeCount,
          completedThisMonth,
          tireDoneThisMonth,
          surveyorDoneThisMonth,
          onTimeRatePercent,
          totalReschedules,
          avgDelayDays,
          tier,
        };
      })
      .sort((a, b) => {
        if (b.onTimeRatePercent !== a.onTimeRatePercent) {
          return b.onTimeRatePercent - a.onTimeRatePercent;
        }
        return a.avgDelayDays - b.avgDelayDays;
      });
  }, [truckList, combinedMonthlyHistory]);

  const filteredHistoryRecords = useMemo(() => {
    if (historyTruckFilter === "ALL") {
      return combinedMonthlyHistory;
    }
    return combinedMonthlyHistory.filter(
      (r) => r.truckId === historyTruckFilter,
    );
  }, [combinedMonthlyHistory, historyTruckFilter]);

  // Metrik Agregat Kepatuhan Audit
  const metrics = useMemo<AuditScheduleMetrics>(() => {
    const statuses = truckList.map((t) => getAuditStatus(t.auditSchedule));
    const countOf = (status: AuditStatusFilter) => {
      return statuses.filter((s) => s === status).length;
    };
    const completedThisMonthCount = complianceSummaries.filter(
      (c) => c.completedThisMonth,
    ).length;
    const wellControlledCount = complianceSummaries.filter(
      (c) => c.tier === "TERKONTROL_BAIK" || c.tier === "CUKUP_TERKONTROL",
    ).length;

    return {
      totalTrucks: truckList.length,
      overdueCount: countOf("OVERDUE"),
      dueSoonCount: countOf("DUE_SOON"),
      rescheduledCount: countOf("RESCHEDULED"),
      completedCount: countOf("COMPLETED"),
      completedThisMonthCount,
      wellControlledCount,
    };
  }, [truckList, complianceSummaries]);

  // Modal Handlers
  const handleOpenReschedule = (truck: TruckFleetTireItem) => {
    setTargetTruck(truck);
    setRescheduleReason(
      "Unit sedang membawa muatan rute luar kota / ekspedisi",
    );
    setExtendDays(7);
  };

  const handleCloseReschedule = () => {
    setTargetTruck(null);
  };

  const handleConfirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTruck || extendDays < 1) {
      return;
    }
    const newDueDate = getExtendedDueDate(
      targetTruck.auditSchedule,
      extendDays,
    );
    onRescheduleTruck(targetTruck.id, rescheduleReason, newDueDate);
    setTargetTruck(null);
  };

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredTrucks,
    historyTruckFilter,
    setHistoryTruckFilter,
    filteredHistoryRecords,
    complianceSummaries,
    extendDays,
    setExtendDays,
    targetTruck,
    rescheduleReason,
    setRescheduleReason,
    handleOpenReschedule,
    handleCloseReschedule,
    handleConfirmReschedule,
    metrics,
  };
}
