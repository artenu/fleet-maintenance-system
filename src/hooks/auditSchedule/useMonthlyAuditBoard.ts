// src/hooks/auditSchedule/useMonthlyAuditBoard.ts
import { useMemo, useState } from "react";
import { mockPastMonthlyAuditHistory } from "@/data/mockAuditHistory";
import { useMonthlyAuditsQuery } from "@/hooks/queries";
import { USE_API_DATA } from "@/lib/api-client";
import type {
  AuditDispensationInput,
  MonthlyAuditRow,
} from "@/types/TireAuditScheduleView";
import type { TruckFleetTireItem } from "@/types/TireManagement/tires";
import { toMonthlyAuditRow } from "@/utils/apiAdapters";
import {
  addDays,
  buildMonthlyAuditRow,
  isMonthlyAuditOverdue,
} from "@/utils/auditSchedule";
import {
  diffInDays,
  getMonthEnd,
  getTodayDateOnly,
  shiftMonthKey,
  toMonthKey,
} from "@/utils/dateLabels";

const DEFAULT_DISPENSATION_DAYS = 7;

interface UseMonthlyAuditBoardProps {
  truckList: TruckFleetTireItem[];
  onPlanAudit: (row: MonthlyAuditRow, plannedDate: string | null) => void;
  onRescheduleTruck: (
    row: MonthlyAuditRow,
    input: AuditDispensationInput,
  ) => void;
}

/** Urutan "Belum selesai": lewat batas ➔ ada jadwal (terdekat) ➔ belum dijadwalkan */
function comparePendingRows(today: string) {
  return (a: MonthlyAuditRow, b: MonthlyAuditRow): number => {
    const overdueDiff =
      Number(isMonthlyAuditOverdue(b, today)) -
      Number(isMonthlyAuditOverdue(a, today));
    if (overdueDiff !== 0) {
      return overdueDiff;
    }
    const aPlan = a.plannedDate ?? "9999-12-31";
    const bPlan = b.plannedDate ?? "9999-12-31";
    if (aPlan !== bPlan) {
      return aPlan.localeCompare(bPlan);
    }
    return a.truck.unitCode.localeCompare(b.truck.unitCode);
  };
}

function compareCompletedRows(a: MonthlyAuditRow, b: MonthlyAuditRow): number {
  return (a.completedAt ?? "").localeCompare(b.completedAt ?? "");
}

/** Batas baru dispensasi: dari batas sekarang (atau hari ini jika sudah lewat) + N hari */
export function getDispensationDueDate(
  currentDueDate: string,
  today: string,
  extendDays: number,
): string {
  const base = currentDueDate >= today ? currentDueDate : today;
  return addDays(base, extendDays);
}

/**
 * State halaman Jadwal Audit "versi sederhana": satu bulan, satu daftar, kalender kecil.
 */
export function useMonthlyAuditBoard({
  truckList,
  onPlanAudit,
  onRescheduleTruck,
}: UseMonthlyAuditBoardProps) {
  const today = getTodayDateOnly();
  const currentMonthKey = toMonthKey(today);

  const [monthKey, setMonthKey] = useState<string>(currentMonthKey);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [planningTruckId, setPlanningTruckId] = useState<string | null>(null);
  const [dispensationRow, setDispensationRow] =
    useState<MonthlyAuditRow | null>(null);
  const [dispensationReason, setDispensationReason] = useState<string>("");
  const [extendDays, setExtendDays] = useState<number>(
    DEFAULT_DISPENSATION_DAYS,
  );

  const isCurrentMonth = monthKey === currentMonthKey;

  const apiAudits = useMonthlyAuditsQuery(monthKey, USE_API_DATA);

  const rows = useMemo(() => {
    if (USE_API_DATA) {
      const trucks = new Map(truckList.map((truck) => [truck.id, truck]));
      return (apiAudits.data ?? []).map((audit) =>
        toMonthlyAuditRow(audit, trucks),
      );
    }
    return truckList.map((truck) =>
      buildMonthlyAuditRow(truck, monthKey, mockPastMonthlyAuditHistory, today),
    );
  }, [truckList, monthKey, today, apiAudits.data]);

  const pendingRows = useMemo(() => {
    return rows
      .filter((row) => !row.isDone)
      .filter((row) => !selectedDay || row.plannedDate === selectedDay)
      .sort(comparePendingRows(today));
  }, [rows, selectedDay, today]);

  const allCompletedRows = useMemo(() => {
    return rows.filter((row) => row.isDone).sort(compareCompletedRows);
  }, [rows]);

  const completedRows = useMemo(() => {
    return allCompletedRows.filter(
      (row) => !selectedDay || row.completedAt === selectedDay,
    );
  }, [allCompletedRows, selectedDay]);

  const plannedDates = useMemo(() => {
    return new Set(
      rows
        .filter((row) => !row.isDone && row.plannedDate)
        .map((row) => row.plannedDate as string),
    );
  }, [rows]);

  /** Tanggal ada truk yang menyelesaikan audit (titik hijau di kalender) */
  const completedDates = useMemo(() => {
    return new Set(
      allCompletedRows
        .filter((row) => row.completedAt)
        .map((row) => row.completedAt as string),
    );
  }, [allCompletedRows]);

  const monthDueDate = getMonthEnd(monthKey);

  /** Buka bulan lain (tidak boleh melewati bulan berjalan), reset filter tanggal */
  const openMonth = (key: string) => {
    if (key > currentMonthKey) {
      return;
    }
    setMonthKey(key);
    setSelectedDay(null);
    setPlanningTruckId(null);
  };

  const goToMonth = (delta: number) => {
    openMonth(shiftMonthKey(monthKey, delta));
  };

  const goToCurrentMonth = () => {
    openMonth(currentMonthKey);
  };

  const toggleSelectedDay = (date: string) => {
    setSelectedDay((prev) => (prev === date ? null : date));
  };

  const togglePlanning = (truckId: string) => {
    setPlanningTruckId((prev) => (prev === truckId ? null : truckId));
  };

  const confirmPlan = (truckId: string, plannedDate: string | null) => {
    const row = rows.find((r) => r.truck.id === truckId);
    if (row) {
      onPlanAudit(row, plannedDate);
    }
    setPlanningTruckId(null);
  };

  const openDispensation = (row: MonthlyAuditRow) => {
    setDispensationRow(row);
    setDispensationReason("");
    setExtendDays(DEFAULT_DISPENSATION_DAYS);
  };

  const closeDispensation = () => {
    setDispensationRow(null);
  };

  const dispensationDueDate = dispensationRow
    ? getDispensationDueDate(dispensationRow.dueDate, today, extendDays)
    : null;

  const confirmDispensation = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!dispensationRow || !dispensationDueDate || extendDays < 1) {
      return;
    }
    onRescheduleTruck(dispensationRow, {
      reason: dispensationReason.trim(),
      newDueDate: dispensationDueDate,
      extendDays,
    });
    setDispensationRow(null);
  };

  return {
    today,
    monthKey,
    isLoading: USE_API_DATA && apiAudits.isLoading,
    loadError: USE_API_DATA ? apiAudits.error : null,
    isCurrentMonth,
    canGoNext: monthKey < currentMonthKey,
    goToMonth,
    goToCurrentMonth,
    openMonth,
    currentMonthKey,
    monthDueDate,
    daysToMonthDue: diffInDays(today, monthDueDate),
    totalCount: rows.length,
    doneCount: allCompletedRows.length,
    pendingCount: rows.length - allCompletedRows.length,
    pendingRows,
    completedRows,
    plannedDates,
    completedDates,
    selectedDay,
    toggleSelectedDay,
    clearSelectedDay: () => setSelectedDay(null),
    planningTruckId,
    togglePlanning,
    confirmPlan,
    dispensationRow,
    dispensationReason,
    setDispensationReason,
    extendDays,
    setExtendDays,
    dispensationDueDate,
    openDispensation,
    closeDispensation,
    confirmDispensation,
  };
}
