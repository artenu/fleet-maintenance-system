// src/hooks/history/useTireLifecycle.ts
import { useState, useMemo, type Dispatch, type SetStateAction } from "react";
import type {
  TireAsset,
  TruckFleetTireItem,
  WheelPosition,
} from "@/types/TireManagement/tires";
import type {
  TireDisposalPayload,
  TireLifecycleEvent,
  TireLifecycleLocationStatus,
  TireLifecycleMetrics,
  TireLifecycleRecord,
  TireLifecycleStatusFilter,
} from "@/types/TireLifecycleView";
import {
  mockDisposedTires,
  mockInitialTireEvents,
} from "@/data/mockTireLifecycle";
import { getTotalPunctureCount } from "@/utils/tireManagement/tireCalculations";
import { useCurrentUser } from "@/hooks/auth";
import { formatActorBadge } from "@/types/auth/auth";
import { getLastChangeEvent } from "@/utils/tireDetail";

interface UseTireLifecycleProps {
  truckList: TruckFleetTireItem[];
  setTruckList: Dispatch<SetStateAction<TruckFleetTireItem[]>>;
  warehouseTires: TireAsset[];
  setWarehouseTires: Dispatch<SetStateAction<TireAsset[]>>;
  addToast?: (
    type: "success" | "warning" | "info",
    title: string,
    description?: string,
  ) => void;
  onLogActivity?: (
    truck: string,
    desc: string,
    type: "ROTASI_GANDAR" | "GANTI_BARU" | "VULKANISIR" | "AFKIR",
  ) => void;
}

function deriveYearFromDate(dateStr?: string | null): number {
  if (dateStr && /^\d{4}/.test(dateStr)) {
    const parsed = Number(dateStr.slice(0, 4));
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return 2026;
}

function buildFallbackEvents(
  tire: TireAsset,
  truck: TruckFleetTireItem | null,
): TireLifecycleEvent[] {
  const purchaseDate =
    tire.purchaseDate ||
    tire.warehouseEntryDate ||
    tire.installDate ||
    tire.lastInspectionDate ||
    "2026-01-15";
  const events: TireLifecycleEvent[] = [
    {
      id: `SYN-PUR-${tire.id}`,
      tireId: tire.id,
      serialNumber: tire.serialNumber,
      eventType: "PURCHASED",
      eventDate: purchaseDate,
      physicalPercent: 100,
      retreadStatusAfter: "R0",
      amount: tire.purchasePrice,
      notes: `Registrasi awal ban ${tire.brand} (${tire.size})`,
      actorName: tire.supplierName || "Purchasing Pool PT ALN",
    },
  ];

  const isInWarehouse = tire.currentPosition === "GUDANG";
  if (isInWarehouse) {
    events.push({
      id: `SYN-WH-${tire.id}`,
      tireId: tire.id,
      serialNumber: tire.serialNumber,
      eventType: "RECEIVED_TO_WAREHOUSE",
      eventDate: tire.warehouseEntryDate || purchaseDate,
      toPosition: "GUDANG",
      physicalPercent: tire.lastInspectionPercent,
      retreadStatusAfter: tire.retreadStatus,
      notes: "Disimpan di gudang pool sebagai stok siap pasang",
      actorName: "Admin Gudang Pool",
    });
  } else if (truck) {
    const installDate =
      tire.installDate || tire.lastInspectionDate || purchaseDate;
    events.push({
      id: `SYN-INS-${tire.id}`,
      tireId: tire.id,
      serialNumber: tire.serialNumber,
      eventType: "INSTALLED",
      eventDate: installDate,
      fromPosition: "GUDANG",
      toPosition: tire.initialPosition || tire.currentPosition,
      plateNumberSnapshot: tire.initialPlateNumber || truck.plateNumber,
      unitCodeSnapshot: truck.unitCode,
      odometerKm: tire.installOdometer,
      physicalPercent: tire.initialPhysicalPercent ?? 100,
      retreadStatusAfter:
        tire.retreadStatus === "R0" ? "R0" : tire.retreadStatus,
      notes: `Dipasang pada posisi ${tire.initialPosition || tire.currentPosition} unit ${truck.plateNumber}`,
      actorName: "Mekanik Pool PT ALN",
    });

    if (tire.lastInspectionDate) {
      events.push({
        id: `SYN-CHK-${tire.id}`,
        tireId: tire.id,
        serialNumber: tire.serialNumber,
        eventType: "INSPECTED",
        eventDate: tire.lastInspectionDate,
        toPosition: tire.currentPosition,
        plateNumberSnapshot: truck.plateNumber,
        unitCodeSnapshot: truck.unitCode,
        odometerKm: truck.currentOdometer,
        kmDelta: Math.max(
          0,
          truck.currentOdometer - (tire.installOdometer || 0),
        ),
        physicalPercent: tire.lastInspectionPercent,
        retreadStatusAfter: tire.retreadStatus,
        notes: `Pemeriksaan kondisi fisik terakhir (${tire.lastInspectionPercent}%)`,
        actorName: tire.inspectorName || "Surveyor Lapangan",
      });
    }
  }

  return events;
}

function resolveLocationStatus(
  tire: TireAsset,
  isMountedOnTruck: boolean,
): TireLifecycleLocationStatus {
  if (tire.finalDisposition === "SCRAPPED") {
    return "DISPOSED_SCRAPPED";
  }
  if (tire.finalDisposition === "SOLD") {
    return "DISPOSED_SOLD";
  }
  if (tire.retreadStatus === "AFKIR" || tire.currentPosition === "AFKIR") {
    return "PENDING_DISPOSAL";
  }
  if (tire.currentPosition === "VULKANISIR") {
    return "RETREAD";
  }
  if (tire.currentPosition === "GUDANG" || !isMountedOnTruck) {
    return "WAREHOUSE";
  }
  return "MOUNTED";
}

/**
 * Hook pengelola paspor historis unit ban (`TireLifecycleRecord`), `tire_events` append-only,
 * serta penetapan status akhir (Afkir/Dimusnahkan atau Dijual).
 */
export function useTireLifecycle({
  truckList,
  setTruckList,
  warehouseTires,
  setWarehouseTires,
  addToast,
  onLogActivity,
}: UseTireLifecycleProps) {
  const currentUser = useCurrentUser();
  const [disposedTires, setDisposedTires] =
    useState<TireAsset[]>(mockDisposedTires);
  const [tireEvents, setTireEvents] = useState<TireLifecycleEvent[]>(
    mockInitialTireEvents,
  );

  const appendTireEvent = (event: Omit<TireLifecycleEvent, "id">) => {
    const nextEvent: TireLifecycleEvent = {
      ...event,
      id: `EVT-${Date.now().toString().slice(-5)}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
    };
    setTireEvents((prev) => [...prev, nextEvent]);
  };

  // Gabungkan seluruh unit ban lintas armada, gudang, dan arsip disposal
  const lifecycleRecords = useMemo<TireLifecycleRecord[]>(() => {
    const eventsByTireId = new Map<string, TireLifecycleEvent[]>();
    tireEvents.forEach((evt) => {
      const existing = eventsByTireId.get(evt.tireId) || [];
      existing.push(evt);
      eventsByTireId.set(evt.tireId, existing);
    });

    const seenIds = new Set<string>();
    const results: TireLifecycleRecord[] = [];

    const registerTire = (
      tire: TireAsset,
      truck: TruckFleetTireItem | null,
    ) => {
      if (seenIds.has(tire.id)) {
        return;
      }
      seenIds.add(tire.id);

      const rawEvents = eventsByTireId.get(tire.id);
      const events = (
        rawEvents && rawEvents.length > 0
          ? [...rawEvents]
          : buildFallbackEvents(tire, truck)
      ).sort((a, b) => a.eventDate.localeCompare(b.eventDate));

      const purchaseEvent = events.find((e) => e.eventType === "PURCHASED");
      const firstInstallEvent = events.find((e) => e.eventType === "INSTALLED");

      const purchaseDate =
        tire.purchaseDate ||
        purchaseEvent?.eventDate ||
        tire.warehouseEntryDate ||
        tire.installDate ||
        tire.lastInspectionDate ||
        "2026-01-15";

      const productionYear =
        tire.productionYear || deriveYearFromDate(purchaseDate);

      const initialPlateNumber =
        tire.initialPlateNumber ||
        firstInstallEvent?.plateNumberSnapshot ||
        truck?.plateNumber ||
        null;

      const initialUnitCode =
        firstInstallEvent?.unitCodeSnapshot || truck?.unitCode || null;

      const initialPosition =
        (tire.initialPosition as WheelPosition | null) ||
        (firstInstallEvent?.toPosition as WheelPosition | null) ||
        (truck ? tire.currentPosition : null);

      const initialPhysicalPercent =
        tire.initialPhysicalPercent ??
        firstInstallEvent?.physicalPercent ??
        (truck ? 100 : tire.lastInspectionPercent);

      const initialInstallDate =
        tire.installDate || firstInstallEvent?.eventDate || null;

      const currentLocationStatus = resolveLocationStatus(tire, Boolean(truck));
      const mountedKm = truck
        ? Math.max(0, truck.currentOdometer - (tire.installOdometer || 0))
        : 0;
      const accumulatedKm =
        tire.accumulatedKm !== undefined
          ? Math.max(tire.accumulatedKm, mountedKm)
          : mountedKm;

      results.push({
        tireId: tire.id,
        serialNumber: tire.serialNumber,
        brand: tire.brand,
        size: tire.size,
        productionYear,
        purchaseDate,
        purchasePrice: tire.purchasePrice ?? purchaseEvent?.amount,
        supplierName: tire.supplierName,
        initialPlateNumber,
        initialUnitCode,
        initialPosition,
        initialPhysicalPercent,
        initialInstallDate,
        currentLocationStatus,
        currentPlateNumber: truck?.plateNumber || null,
        currentUnitCode: truck?.unitCode || null,
        currentPosition: tire.currentPosition,
        currentRetreadStatus: tire.retreadStatus,
        lastPhysicalPercent: tire.lastInspectionPercent,
        lastInspectionDate: tire.lastInspectionDate,
        accumulatedKm,
        totalPunctures: getTotalPunctureCount(tire),
        expiryDate: tire.expiryDate || null,
        finalDisposition: tire.finalDisposition || null,
        disposedAt: tire.disposedAt || null,
        disposalReason: tire.disposalReason || null,
        salePrice: tire.salePrice,
        buyerName: tire.buyerName || null,
        events,
        sourceTire: tire,
      });
    };

    // 1. Ban terpasang di truk aktif
    truckList.forEach((truck) => {
      truck.tires.forEach((tire) => {
        registerTire(tire, truck);
      });
    });

    // 2. Ban standby di gudang pool / vulkanisir
    warehouseTires.forEach((tire) => {
      registerTire(tire, null);
    });

    // 3. Ban yang sudah masuk arsip Afkir / Disposal (SCRAPPED / SOLD)
    disposedTires.forEach((tire) => {
      registerTire(tire, null);
    });

    return results;
  }, [truckList, warehouseTires, disposedTires, tireEvents]);

  // Penetapan status akhir resmi ban (SCRAPPED = Afkir/Dimusnahkan atau SOLD = Dijual)
  const handleDisposeTire = (payload: TireDisposalPayload) => {
    let targetTire: TireAsset | null = null;
    let sourceTruck: TruckFleetTireItem | null = null;

    for (const truck of truckList) {
      const found = truck.tires.find((t) => t.id === payload.tireId);
      if (found) {
        targetTire = found;
        sourceTruck = truck;
        break;
      }
    }

    if (!targetTire) {
      targetTire =
        warehouseTires.find((t) => t.id === payload.tireId) ||
        disposedTires.find((t) => t.id === payload.tireId) ||
        null;
    }

    if (!targetTire) {
      return;
    }

    const kmDelta = sourceTruck
      ? Math.max(
          0,
          sourceTruck.currentOdometer - (targetTire.installOdometer || 0),
        )
      : 0;
    const accumulatedKm = Math.max(targetTire.accumulatedKm || 0, kmDelta);

    const finalizedTire: TireAsset = {
      ...targetTire,
      retreadStatus: "AFKIR",
      currentVehicleId: null,
      currentPosition: "AFKIR",
      accumulatedKm,
      finalDisposition: payload.disposition,
      disposedAt: payload.disposedAt,
      disposalReason: payload.reason,
      buyerName: payload.disposition === "SOLD" ? payload.buyerName : undefined,
      salePrice: payload.disposition === "SOLD" ? payload.salePrice : undefined,
    };

    // Lepas dari truk atau gudang jika masih aktif
    if (sourceTruck) {
      setTruckList((prev) =>
        prev.map((truck) => {
          if (truck.id !== sourceTruck?.id) {
            return truck;
          }
          return {
            ...truck,
            tires: truck.tires.filter((t) => t.id !== payload.tireId),
          };
        }),
      );
    }

    setWarehouseTires((prev) => prev.filter((t) => t.id !== payload.tireId));
    setDisposedTires((prev) => [
      finalizedTire,
      ...prev.filter((t) => t.id !== payload.tireId),
    ]);

    const actorLabel = formatActorBadge(currentUser);
    const isSold = payload.disposition === "SOLD";
    appendTireEvent({
      tireId: targetTire.id,
      serialNumber: targetTire.serialNumber,
      eventType: isSold ? "DISPOSED_SOLD" : "DISPOSED_SCRAPPED",
      eventDate: payload.disposedAt,
      fromPosition: targetTire.currentPosition,
      toPosition: "AFKIR",
      plateNumberSnapshot: sourceTruck?.plateNumber || null,
      unitCodeSnapshot: sourceTruck?.unitCode || null,
      odometerKm: sourceTruck?.currentOdometer,
      kmDelta: kmDelta > 0 ? kmDelta : undefined,
      physicalPercent: targetTire.lastInspectionPercent,
      retreadStatusBefore: targetTire.retreadStatus,
      retreadStatusAfter: "AFKIR",
      amount: isSold ? payload.salePrice : undefined,
      notes: isSold
        ? `Dijual ke ${payload.buyerName || "Pembeli"}` +
          (payload.salePrice
            ? ` seharga Rp ${payload.salePrice.toLocaleString("id-ID")}`
            : "") +
          `. Keterangan: ${payload.reason}`
        : `Diafkirkan / Dimusnahkan. Alasan: ${payload.reason}`,
      actorName: actorLabel,
    });

    if (onLogActivity) {
      onLogActivity(
        sourceTruck?.unitCode || "GUDANG / ARSIP",
        `Penetapan status akhir ban ${targetTire.serialNumber}: ${
          isSold
            ? `DIJUAL ke ${payload.buyerName || "-"}`
            : "DIAFKIRKAN / DIMUSNAHKAN"
        } (${payload.reason}).`,
        "AFKIR",
      );
    }

    if (addToast) {
      addToast(
        isSold ? "info" : "warning",
        `Status Akhir Ban ${targetTire.serialNumber} Ditetapkan`,
        isSold
          ? `Ban tercatat resmi DIJUAL ke ${payload.buyerName || "Pembeli"}.`
          : "Ban tercatat resmi DIAFKIRKAN / DIMUSNAHKAN dari armada.",
      );
    }
  };

  return {
    disposedTires,
    tireEvents,
    lifecycleRecords,
    appendTireEvent,
    handleDisposeTire,
  };
}

/** Tanggal perubahan terakhir (untuk urutan tabel: yang baru berubah di atas) */
function getLastChangeDate(record: TireLifecycleRecord): string {
  return getLastChangeEvent(record)?.eventDate ?? "";
}

function matchesLifecycleSearch(rec: TireLifecycleRecord, query: string) {
  if (!query) {
    return true;
  }
  return [
    rec.serialNumber,
    rec.brand,
    rec.currentUnitCode,
    rec.currentPlateNumber,
    rec.initialPlateNumber,
    String(rec.productionYear),
  ].some((value) => (value ?? "").toLowerCase().includes(query));
}

const LIFECYCLE_PAGE_SIZE = 10;

/**
 * Hook halaman Historical Ban: cari, chip status (dengan jumlah), filter merek, paginasi
 */
export function useTireLifecycleFilter(records: TireLifecycleRecord[]) {
  const [searchTerm, setSearchTermState] = useState<string>("");
  const [statusFilter, setStatusFilterState] =
    useState<TireLifecycleStatusFilter>("ALL");
  const [brandFilter, setBrandFilterState] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(records.map((r) => r.brand)));
    return unique.sort();
  }, [records]);

  const searchedRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return records
      .filter(
        (rec) =>
          matchesLifecycleSearch(rec, query) &&
          (brandFilter === "ALL" || rec.brand === brandFilter),
      )
      .sort((a, b) => getLastChangeDate(b).localeCompare(getLastChangeDate(a)));
  }, [records, searchTerm, brandFilter]);

  const statusCounts = useMemo(() => {
    const counts: Partial<Record<TireLifecycleStatusFilter, number>> = {
      ALL: searchedRecords.length,
    };
    searchedRecords.forEach((rec) => {
      counts[rec.currentLocationStatus] =
        (counts[rec.currentLocationStatus] ?? 0) + 1;
    });
    return counts;
  }, [searchedRecords]);

  const filteredRecords = useMemo(
    () =>
      searchedRecords.filter(
        (rec) =>
          statusFilter === "ALL" || rec.currentLocationStatus === statusFilter,
      ),
    [searchedRecords, statusFilter],
  );

  const metrics: TireLifecycleMetrics = useMemo(() => {
    const countOf = (status: TireLifecycleLocationStatus) =>
      records.filter((r) => r.currentLocationStatus === status).length;
    return {
      totalTires: records.length,
      mountedCount: countOf("MOUNTED"),
      warehouseCount: countOf("WAREHOUSE") + countOf("RETREAD"),
      pendingDisposalCount: countOf("PENDING_DISPOSAL"),
      scrappedCount: countOf("DISPOSED_SCRAPPED"),
      soldCount: countOf("DISPOSED_SOLD"),
    };
  }, [records]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / LIFECYCLE_PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);

  const withPageReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  return {
    searchTerm,
    setSearchTerm: withPageReset(setSearchTermState),
    statusFilter,
    setStatusFilter: withPageReset(setStatusFilterState),
    brandFilter,
    setBrandFilter: withPageReset(setBrandFilterState),
    brandOptions,
    statusCounts,
    filteredRecords,
    pageRecords: filteredRecords.slice(
      (safePage - 1) * LIFECYCLE_PAGE_SIZE,
      safePage * LIFECYCLE_PAGE_SIZE,
    ),
    page: safePage,
    pageSize: LIFECYCLE_PAGE_SIZE,
    setPage,
    metrics,
  };
}
