// src/utils/dashboard/truckTimeline.ts
// Timeline modal detail truk: inspeksi ban, perpindahan ban, BAP (terbaru dulu)
import { TIRE_EVENT_KIND_STYLES } from "@/constants/tireDetail";
import { TRUCK_TIMELINE_LIMIT } from "@/constants/dashboard";
import { TIRE_THRESHOLDS } from "@/constants/truck/tireRules";
import type {
  LatestVehicleInspection,
  TruckTimelineEntry,
} from "@/types/FleetHealthDashboardView/FleetHealthDashboardViewTypes";
import type {
  TireLifecycleEvent,
  TireLifecycleRecord,
} from "@/types/TireLifecycleView";
import type {
  TireAsset,
  TruckFleetTireItem,
} from "@/types/TireManagement/tires";
import { describeEventShort, formatKm, getEventKind } from "@/utils/tireDetail";

const SKIPPED_EVENT_TYPES = new Set([
  "PURCHASED",
  "RECEIVED_TO_WAREHOUSE",
  "INSPECTED", // diganti ringkasan inspeksi per tanggal dari ban terpasang
]);

function getInspectionDot(percent: number): string {
  if (percent < TIRE_THRESHOLDS.CRITICAL_PHYSICAL_PERCENT) {
    return "bg-red-600";
  }
  if (percent <= TIRE_THRESHOLDS.WARNING_PHYSICAL_PERCENT) {
    return "bg-amber-600";
  }
  return TIRE_EVENT_KIND_STYLES.INSPEKSI.dotClassName;
}

function groupByInspectionDate(tires: TireAsset[]): Map<string, TireAsset[]> {
  const groups = new Map<string, TireAsset[]>();
  tires.forEach((tire) => {
    if (!tire.lastInspectionDate) {
      return;
    }
    const list = groups.get(tire.lastInspectionDate) ?? [];
    list.push(tire);
    groups.set(tire.lastInspectionDate, list);
  });
  return groups;
}

/** Satu entri per tanggal: "6 ban diperiksa · terendah H2 GT-23-0090 18% → ditandai berbahaya" */
function buildInspectionEntries(
  truck: TruckFleetTireItem,
): TruckTimelineEntry[] {
  return [...groupByInspectionDate(truck.tires)].map(([date, tires]) => {
    const lowest = tires.reduce((min, t) =>
      t.lastInspectionPercent < min.lastInspectionPercent ? t : min,
    );
    const percent = lowest.lastInspectionPercent;
    const flag =
      percent < TIRE_THRESHOLDS.CRITICAL_PHYSICAL_PERCENT
        ? " → ditandai berbahaya"
        : "";
    return {
      id: `inspect-${date}`,
      date,
      dotClassName: getInspectionDot(percent),
      label: "Inspeksi ban",
      text: `${tires.length} ban diperiksa · terendah ${lowest.currentPosition} ${lowest.serialNumber} kondisi ${percent}%${flag}`,
      meta: tires.find((t) => t.inspectorName)?.inspectorName ?? "",
    };
  });
}

interface TruckTireEvent {
  event: TireLifecycleEvent;
  serialNumber: string;
}

function collectTruckTireEvents(
  truck: TruckFleetTireItem,
  records: TireLifecycleRecord[],
): TruckTireEvent[] {
  return records.flatMap((record) =>
    record.events
      .filter(
        (event) =>
          event.unitCodeSnapshot === truck.unitCode &&
          !SKIPPED_EVENT_TYPES.has(event.eventType),
      )
      .map((event) => ({ event, serialNumber: record.serialNumber })),
  );
}

/** Kelompokkan kejadian sejenis di hari yang sama (mis. pasang 14 ban sekaligus) */
function groupSameDayEvents(items: TruckTireEvent[]): TruckTireEvent[][] {
  const groups = new Map<string, TruckTireEvent[]>();
  items.forEach((item) => {
    const key = `${item.event.eventDate}|${item.event.eventType}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  return [...groups.values()];
}

function getGroupText(group: TruckTireEvent[]): string {
  if (group.length === 1) {
    const [{ event, serialNumber }] = group;
    return `${describeEventShort(event)} · ${serialNumber}`;
  }
  const positions = group.map(
    ({ event }) => event.toPosition ?? event.fromPosition ?? "-",
  );
  const shown = positions.slice(0, 4).join(", ");
  const more = positions.length > 4 ? ` +${positions.length - 4}` : "";
  return `${group.length} ban · ${shown}${more}`;
}

function buildTireEventEntries(
  truck: TruckFleetTireItem,
  records: TireLifecycleRecord[],
): TruckTimelineEntry[] {
  return groupSameDayEvents(collectTruckTireEvents(truck, records)).map(
    (group) => {
      const { event } = group[0];
      const kind = TIRE_EVENT_KIND_STYLES[getEventKind(event.eventType)];
      const meta = [
        group.length === 1 && event.odometerKm
          ? formatKm(event.odometerKm)
          : "",
        event.actorName,
      ];
      return {
        id: event.id,
        date: event.eventDate,
        dotClassName: kind.dotClassName,
        label: kind.label,
        text: getGroupText(group),
        meta: meta.filter(Boolean).join(" · "),
      };
    },
  );
}

function buildBapEntry(bap: LatestVehicleInspection): TruckTimelineEntry {
  const verdict = bap.isFitForDispatch ? "layak jalan" : "tidak layak jalan";
  const defect = bap.mainDefect ? ` (${bap.mainDefect})` : "";
  return {
    id: bap.id,
    date: bap.inspectedAt,
    dotClassName: bap.isFitForDispatch ? "bg-emerald-600" : "bg-red-600",
    label: "BAP",
    text: `${bap.inspectionNumber} · ${verdict}, ${bap.totalDefects} kerusakan${defect}`,
    meta: bap.surveyorName,
  };
}

/** Kejadian truk terbaru dulu (maks. TRUCK_TIMELINE_LIMIT) */
export function buildTruckTimeline(
  truck: TruckFleetTireItem,
  bap: LatestVehicleInspection | null,
  records: TireLifecycleRecord[],
): TruckTimelineEntry[] {
  const entries = [
    ...buildInspectionEntries(truck),
    ...buildTireEventEntries(truck, records),
    ...(bap ? [buildBapEntry(bap)] : []),
  ];
  return entries
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, TRUCK_TIMELINE_LIMIT);
}
