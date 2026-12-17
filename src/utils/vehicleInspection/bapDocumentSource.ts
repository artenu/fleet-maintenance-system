// src/utils/vehicleInspection/bapDocumentSource.ts
// Form BAP / BAP dari BE ➔ isi dokumen cetak (fungsi murni)
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type {
  BapDocument,
  BapFormState,
  BapMetrics,
  PhysicalCheckItem,
} from "@/types/VehicleInspection";
import { formatThousand } from "@/utils/formatters";
import { getInspectedAt, toBatteryForm } from "./bapForm";
import {
  BAP_STATUS,
  formatDateTime,
  formatInspector,
  getFitnessStyle,
} from "./labels";

const joinUnit = (code: string, plate: string | null | undefined): string =>
  [code, plate].filter(Boolean).join(" · ");

const odometerText = (km: number | null): string =>
  km ? `${formatThousand(km)} KM` : "";

function getFormFitness(metrics: BapMetrics): string {
  if (metrics.gaps.length > 0) {
    return "Belum dinilai, pemeriksaan belum lengkap";
  }
  return getFitnessStyle({
    isFitForDispatch: metrics.isFitForOperation,
    totalDefects: metrics.totalDefectsCount,
    damagedComponentsCount: metrics.damagedComponentsCount,
    missingToolsCount: metrics.missingToolsCount,
    damagedToolsCount: metrics.damagedToolsCount,
    hasBatteryIssues: metrics.hasBatteryIssues,
  }).label;
}

export interface FormDocumentInput {
  form: BapFormState;
  metrics: BapMetrics;
  /** null = belum disimpan sama sekali */
  number: string | null;
  isSubmitted: boolean;
  headMechanicName: string;
}

/** Form yang sedang diisi; item kosong tercetak sebagai kotak kosong */
export function formToBapDocument({
  form,
  metrics,
  number,
  isSubmitted,
  headMechanicName,
}: FormDocumentInput): BapDocument {
  const { header } = form;
  const inspectedAt = getInspectedAt(header);
  return {
    number: number ?? "Formulir BAP",
    statusText: isSubmitted ? BAP_STATUS.SUBMITTED.label : "Belum dikirim",
    fitnessText: getFormFitness(metrics),
    unit: joinUnit(header.unitCode, header.plateNumber),
    chassis: header.chassisCode,
    inspectedAt: Number.isNaN(inspectedAt.getTime())
      ? ""
      : formatDateTime(inspectedAt.toISOString()),
    odometer: odometerText(header.odometer),
    location: header.location,
    driverName: header.driverName,
    inspectorName: formatInspector(header.inspectorName, header.inspectorNik),
    headMechanicName,
    tools: form.toolDocs.map((item) => ({
      name: item.name,
      condition: item.status,
      notes: item.notes ?? "",
    })),
    components: form.physicalChecks.map((item) => ({
      name: item.name,
      condition: item.status,
      notes: item.notes ?? "",
      section: item.section,
    })),
    battery: form.battery,
    overallNotes: form.overallNotes,
    photoUrl: form.driverPhotoUrl,
  };
}

/** BAP yang tersimpan di server (tab Riwayat BAP) */
export function inspectionToBapDocument(
  bap: VehicleInspectionDto,
  photoUrl: string | null,
  headMechanicName: string,
): BapDocument {
  const rows = bap.items.map((item) => ({
    name: item.itemLabel,
    condition: item.condition,
    notes: item.notes ?? "",
    section: item.section,
  }));
  return {
    number: bap.inspectionNumber,
    statusText: BAP_STATUS[bap.status].label,
    fitnessText:
      bap.status === "DRAFT"
        ? "Belum dinilai, masih draft"
        : getFitnessStyle(bap.fitness).label,
    unit: joinUnit(bap.vehicle.code, bap.vehicle.plateNumber),
    chassis: bap.chassis?.code ?? "",
    inspectedAt: formatDateTime(bap.inspectedAt),
    odometer: odometerText(bap.odometerKm),
    location: bap.locationName ?? "",
    driverName: bap.driverName ?? "",
    inspectorName: bap.verifierName ?? "",
    headMechanicName,
    tools: rows.filter((row) => row.section === "TOOLS_DOCUMENTS"),
    components: rows.filter(
      (row): row is typeof row & { section: PhysicalCheckItem["section"] } =>
        row.section !== "TOOLS_DOCUMENTS",
    ),
    battery: bap.battery ? toBatteryForm(bap.battery) : null,
    overallNotes: bap.overallNotes ?? "",
    photoUrl,
  };
}
