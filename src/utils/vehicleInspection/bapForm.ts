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
  BapGap,
  BapMetrics,
  BatteryCheckData,
  BatterySlotData,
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

const BATTERY_SLOTS = [
  { key: "battery1", label: "Aki 1" },
  { key: "battery2", label: "Aki 2" },
] as const;

/** Aki atau gembok yang sudah dinyatakan bermasalah (yang belum diisi tidak dihitung) */
export function hasBatteryIssues(battery: BatteryCheckData): boolean {
  const isBad = ({ condition }: BatterySlotData) =>
    condition !== null && condition !== "B";
  return (
    isBad(battery.battery1) ||
    isBad(battery.battery2) ||
    battery.caseLockedWithChain === false
  );
}

/** Isian aki yang masih kosong; nomor seri tidak diminta jika akinya hilang */
export function getBatteryGaps(battery: BatteryCheckData): string[] {
  const slotGaps = BATTERY_SLOTS.flatMap(({ key, label }) => {
    const slot = battery[key];
    const needsSerial = slot.condition !== "H" && !slot.serialNumber.trim();
    return [
      ...(slot.condition === null ? [`kondisi ${label}`] : []),
      ...(needsSerial ? [`nomor seri ${label}`] : []),
    ];
  });
  return battery.caseLockedWithChain === null
    ? [...slotGaps, "gembok kotak aki"]
    : slotGaps;
}

const countEmpty = (items: Array<{ status: string | null }>): number =>
  items.filter((item) => item.status === null).length;

/** Yang masih harus diisi sebelum BAP boleh dikirim; aturan sama dengan BE `submit` */
export function getBapGaps(form: BapFormState): BapGap[] {
  const emptyTools = countEmpty(form.toolDocs);
  const emptyComponents = countEmpty(form.physicalChecks);
  const batteryGaps = getBatteryGaps(form.battery);
  const gaps: Array<BapGap | false> = [
    emptyTools > 0 && {
      tab: "TOOLS",
      text: `${emptyTools} dari ${form.toolDocs.length} tools & dokumen`,
    },
    emptyComponents > 0 && {
      tab: "PHYSICAL",
      text: `${emptyComponents} dari ${form.physicalChecks.length} item fisik`,
    },
    batteryGaps.length > 0 && {
      tab: "BATTERY",
      text: `Aki: ${batteryGaps.join(", ")}`,
    },
    !form.driverPhotoUrl && {
      tab: "CONFIRMATION",
      text: "Foto supir di depan unit",
    },
  ];
  return gaps.filter((gap): gap is BapGap => Boolean(gap));
}

/** Aturan sama dengan BE `computeFitness`: tools rusak = temuan, tapi unit tetap layak jalan */
export function getBapMetrics(form: BapFormState): BapMetrics {
  const gaps = getBapGaps(form);
  const damagedComponentsCount = form.physicalChecks.filter(
    (item) => item.status !== null && item.status !== "B",
  ).length;
  const missingToolsCount = form.toolDocs.filter(
    (item) => item.status === "H" || item.status === "T",
  ).length;
  const damagedToolsCount = form.toolDocs.filter(
    (item) => item.status === "R",
  ).length;
  const isBatteryBad = hasBatteryIssues(form.battery);
  return {
    gaps,
    totalDefectsCount:
      damagedComponentsCount + missingToolsCount + damagedToolsCount,
    damagedComponentsCount,
    missingToolsCount,
    damagedToolsCount,
    hasBatteryIssues: isBatteryBad,
    isFitForOperation:
      damagedComponentsCount === 0 &&
      missingToolsCount === 0 &&
      !isBatteryBad &&
      gaps.length === 0,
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

/** BE menyimpan aki sebagai satu kesatuan: tanpa kondisi & gembok belum bisa disimpan */
function toBatteryPayload(
  battery: BatteryCheckData,
): CreateVehicleInspectionDto["battery"] {
  const { battery1, battery2, caseLockedWithChain } = battery;
  if (
    battery1.condition === null ||
    battery2.condition === null ||
    caseLockedWithChain === null
  ) {
    return undefined;
  }
  return {
    battery1: { ...battery1, condition: battery1.condition },
    battery2: { ...battery2, condition: battery2.condition },
    caseLockedWithChain,
    notes: battery.notes,
  };
}

const hasBatteryInput = ({ battery1, battery2, ...rest }: BatteryCheckData) =>
  [battery1, battery2].some(
    (slot) =>
      slot.condition !== null || slot.serialNumber.trim() || slot.brand.trim(),
  ) || rest.caseLockedWithChain !== null;

/** Isian yang belum ikut tersimpan di draft karena kondisinya belum dipilih */
export function getUnsavedParts(form: BapFormState): string[] {
  const orphanNotes = [...form.toolDocs, ...form.physicalChecks].filter(
    (item) => item.status === null && item.notes?.trim(),
  ).length;
  const isBatteryPartial =
    hasBatteryInput(form.battery) && !toBatteryPayload(form.battery);
  return [
    ...(orphanNotes > 0 ? [`${orphanNotes} catatan tanpa kondisi`] : []),
    ...(isBatteryPartial ? ["data aki (kondisi & gembok belum lengkap)"] : []),
  ];
}

/** Isian yang sudah ada (draft boleh sebagian); foto dikirim terpisah sebagai lampiran */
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
    battery: toBatteryPayload(form.battery),
    items: [...form.toolDocs, ...form.physicalChecks].flatMap((item) =>
      item.status === null
        ? []
        : [
            {
              itemCode: item.id,
              condition: item.status,
              notes: item.notes || undefined,
              documentExpiryDate:
                "expiryDate" in item ? item.expiryDate || undefined : undefined,
            },
          ],
    ),
    overallNotes: form.overallNotes,
  };
}

export function toBatteryForm(
  battery: VehicleInspectionDto["battery"],
): BatteryCheckData {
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
