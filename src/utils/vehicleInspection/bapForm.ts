// src/utils/vehicleInspection/bapForm.ts
// Isi form BAP: form baru per unit, ringkasan temuan, dan payload ke BE (fungsi murni)
import {
  DEFAULT_BATTERY_CHECK,
  DEFAULT_INSPECTION_LOCATIONS,
  INITIAL_PHYSICAL_CHECK_ITEMS,
  INITIAL_TOOL_DOC_ITEMS,
} from "@/constants/vehicleInspection";
import type {
  CreateVehicleInspectionDto,
  VehicleInspectionDto,
} from "@/types/apiDtos";
import { formatActorBadge, type AuthUser } from "@/types/auth/auth";
import type {
  ChassisTrailerAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import type {
  BapFormState,
  BapMetrics,
  BatteryCheckData,
  ComponentConditionStatus,
  ToolDocStatus,
  VehicleInspectionHeader,
} from "@/types/VehicleInspection";
import { getTodayDateOnly } from "@/utils/dateLabels";

const NO_DRIVER = "-";

/** "09:05" (waktu lokal) */
export function toTimeInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Tanggal + jam form (WIB) ➔ Date */
export function getInspectedAt(
  header: Pick<VehicleInspectionHeader, "inspectionDate" | "inspectionTime">,
): Date {
  return new Date(
    `${header.inspectionDate}T${header.inspectionTime || "00:00"}:00+07:00`,
  );
}

export function buildBapHeader(
  truck: TruckFleetTireItem | undefined,
  chassis: ChassisTrailerAsset | undefined,
  user: AuthUser,
): VehicleInspectionHeader {
  return {
    unitCode: truck?.unitCode ?? "",
    plateNumber: truck?.plateNumber ?? "",
    chassisCode: chassis?.chassisCode ?? "",
    chassisLengthCategory: chassis?.lengthCategory ?? "20FT",
    chassisType: chassis?.type ?? "2_AXLE",
    odometer: truck?.currentOdometer ?? 0,
    driverName: truck && truck.driver !== NO_DRIVER ? truck.driver : "",
    mechanicName: formatActorBadge(user),
    inspectorName: user.name,
    inspectorNik: user.nik,
    inspectionDate: getTodayDateOnly(),
    inspectionTime: toTimeInput(new Date()),
    location: DEFAULT_INSPECTION_LOCATIONS[0],
  };
}

export function createBapForm(header: VehicleInspectionHeader): BapFormState {
  return {
    header,
    toolDocs: INITIAL_TOOL_DOC_ITEMS,
    physicalChecks: INITIAL_PHYSICAL_CHECK_ITEMS,
    battery: DEFAULT_BATTERY_CHECK,
    driverPhotoUrl: null,
    overallNotes: "",
  };
}

/** Aturan sama dengan BE `computeFitness`: tools rusak = temuan, tapi unit tetap layak jalan */
export function getBapMetrics(form: BapFormState): BapMetrics {
  const { battery } = form;
  const damagedComponentsCount = form.physicalChecks.filter(
    (item) => item.status !== "B",
  ).length;
  const missingToolsCount = form.toolDocs.filter(
    (item) => item.status === "H" || item.status === "T",
  ).length;
  const damagedToolsCount = form.toolDocs.filter(
    (item) => item.status === "R",
  ).length;
  const hasBatteryIssues =
    battery.battery1.condition !== "B" ||
    battery.battery2.condition !== "B" ||
    !battery.caseLockedWithChain;
  return {
    totalDefectsCount:
      damagedComponentsCount + missingToolsCount + damagedToolsCount,
    damagedComponentsCount,
    missingToolsCount,
    damagedToolsCount,
    hasBatteryIssues,
    isFitForOperation:
      damagedComponentsCount === 0 &&
      missingToolsCount === 0 &&
      !hasBatteryIssues,
    hasDriverPhoto: Boolean(form.driverPhotoUrl),
  };
}

/** Yang harus diperbaiki sebelum disimpan (null = siap) */
export function getBapFormError(form: BapFormState, now: Date): string | null {
  const inspectedAt = getInspectedAt(form.header);
  if (Number.isNaN(inspectedAt.getTime())) {
    return "Isi tanggal dan jam inspeksi.";
  }
  if (inspectedAt > now) {
    return "Tanggal dan jam inspeksi tidak boleh di masa depan.";
  }
  return null;
}

/** Isian lengkap (62 item + aki); foto dikirim terpisah sebagai lampiran */
export function toBapPayload(
  form: BapFormState,
  vehicleId: string,
  chassisId: string | undefined,
): CreateVehicleInspectionDto {
  const { header } = form;
  return {
    vehicleId,
    chassisId,
    inspectedAt: getInspectedAt(header).toISOString(),
    odometerKm: header.odometer > 0 ? header.odometer : undefined,
    locationName: header.location,
    driverName: header.driverName.trim(),
    mechanicName: header.inspectorName,
    battery: form.battery,
    items: [...form.toolDocs, ...form.physicalChecks].map((item) => ({
      itemCode: item.id,
      condition: item.status,
      notes: item.notes || undefined,
      documentExpiryDate:
        "expiryDate" in item ? item.expiryDate || undefined : undefined,
    })),
    overallNotes: form.overallNotes,
  };
}

function toBatteryForm(battery: VehicleInspectionDto["battery"]): BatteryCheckData {
  if (!battery) {
    return DEFAULT_BATTERY_CHECK;
  }
  const toSlot = (slot: typeof battery.battery1) => ({
    brand: slot.brand ?? "",
    serialNumber: slot.serialNumber ?? "",
    condition: slot.condition,
    notes: slot.notes ?? "",
  });
  return {
    battery1: toSlot(battery.battery1),
    battery2: toSlot(battery.battery2),
    caseLockedWithChain: battery.caseLockedWithChain,
    notes: battery.notes ?? "",
  };
}

/** Draft BE ➔ isi form (dilanjutkan oleh petugas yang login) */
export function toBapForm(
  draft: VehicleInspectionDto,
  header: VehicleInspectionHeader,
  driverPhotoUrl: string | null,
): BapFormState {
  const saved = new Map(draft.items.map((item) => [item.itemCode, item]));
  const inspectedAt = new Date(draft.inspectedAt);
  const blank = createBapForm(header);
  return {
    header: {
      ...header,
      odometer: draft.odometerKm ?? header.odometer,
      driverName: draft.driverName ?? header.driverName,
      location: draft.locationName ?? header.location,
      inspectionDate: getTodayDateOnly(inspectedAt),
      inspectionTime: toTimeInput(inspectedAt),
    },
    toolDocs: blank.toolDocs.map((item) => {
      const row = saved.get(item.id);
      return row
        ? {
            ...item,
            status: row.condition as ToolDocStatus,
            notes: row.notes ?? "",
            expiryDate: row.documentExpiryDate ?? undefined,
          }
        : item;
    }),
    physicalChecks: blank.physicalChecks.map((item) => {
      const row = saved.get(item.id);
      return row
        ? {
            ...item,
            status: row.condition as ComponentConditionStatus,
            notes: row.notes ?? "",
          }
        : item;
    }),
    battery: toBatteryForm(draft.battery),
    driverPhotoUrl,
    overallNotes: draft.overallNotes ?? "",
  };
}
