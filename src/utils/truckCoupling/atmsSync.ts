// src/utils/truckCoupling/atmsSync.ts
// Kalimat hasil sinkron ATMS di halaman Coupling
import type { AtmsStatusDto, AtmsSyncRunDto } from "@/types/apiDtos";
import { formatDateTime } from "@/utils/userManagement/activityDetail";

export function getLastSyncText(status: AtmsStatusDto): string {
  if (!status.lastSuccessAt) {
    return "Pasangan mengikuti ATMS, belum pernah disinkronkan.";
  }
  const text = `Pasangan mengikuti ATMS, diperbarui ${formatDateTime(status.lastSuccessAt)}.`;
  return status.lastRun?.status === "FAILED"
    ? `${text} Sinkron terakhir gagal.`
    : text;
}

const RESULT_TITLES: Record<AtmsSyncRunDto["status"], string> = {
  OK: "Data ATMS sudah disinkronkan",
  PARTIAL: "Sebagian data ATMS gagal diambil",
  FAILED: "Sinkron ATMS gagal",
};

export function getSyncResult(run: AtmsSyncRunDto): {
  type: "success" | "warning";
  title: string;
  text: string;
} {
  const { counts, issues } = run;
  const changed = [
    [counts.vehiclesCreated + counts.vehiclesUpdated, "truk"],
    [counts.chassisCreated + counts.chassisUpdated, "sasis"],
    [counts.pairingsChanged, "rangkaian"],
    [counts.odometersRecorded, "odometer"],
  ]
    .filter(([count]) => Number(count) > 0)
    .map(([count, label]) => `${count} ${label}`)
    .join(", ");
  const notes = issues.length > 0 ? ` ${issues.length} hal perlu dicek.` : "";
  return {
    type: run.status === "OK" ? "success" : "warning",
    title: RESULT_TITLES[run.status],
    text: `${changed ? `Diperbarui: ${changed}.` : "Tidak ada perubahan."}${notes}`,
  };
}
