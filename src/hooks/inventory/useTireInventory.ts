// src/hooks/inventory/useTireInventory.ts
import { useState, useMemo } from "react";
import type { RetreadStatus } from "@/types/TireManagement/tires";
import { useCurrentUser, usePermissions } from "@/hooks/auth";
import type {
  UseTireInventoryProps,
  RetreadFilterType,
  InventoryMetrics,
} from "@/types/TireInventoryView/TireInventoryViewTypes";

export function useTireInventory({
  truckList,
  warehouseTires,
  initialRetreadFilter = "ALL",
}: UseTireInventoryProps & { initialRetreadFilter?: RetreadFilterType }) {
  const currentUser = useCurrentUser();
  const permissions = usePermissions();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [retreadFilter, setRetreadFilter] =
    useState<RetreadFilterType>(initialRetreadFilter);
  const [selectedBrand, setSelectedBrand] = useState<string>("ALL");

  // RBAC Privasi Finansial (Hanya ADMIN dan FINANCE yang dapat melihat harga)
  const canViewFinancials = permissions.canViewFinancials;

  // Daftar unik merk di gudang
  const brandList = useMemo(() => {
    const brands = new Set<string>();
    warehouseTires.forEach((t) => brands.add(t.brand));
    return Array.from(brands);
  }, [warehouseTires]);

  // Filter Data Ban Gudang
  const filteredTires = useMemo(() => {
    return warehouseTires.filter((t) => {
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        t.serialNumber.toLowerCase().includes(query) ||
        t.brand.toLowerCase().includes(query) ||
        t.size.toLowerCase().includes(query);

      const matchesBrand = selectedBrand === "ALL" || t.brand === selectedBrand;

      let matchesRetread = true;
      const isStandby =
        t.currentPosition === "GUDANG" && t.retreadStatus !== "AFKIR";
      const isAfkir =
        t.currentPosition === "AFKIR" || t.retreadStatus === "AFKIR";
      const isVulkanisir = t.currentPosition === "VULKANISIR";

      if (retreadFilter === "STANDBY") {
        matchesRetread = isStandby;
      } else if (retreadFilter === "R0") {
        matchesRetread = isStandby && t.retreadStatus === "R0";
      } else if (retreadFilter === "RETREAD") {
        matchesRetread = isStandby && t.retreadStatus !== "R0";
      } else if (retreadFilter === "VULKANISIR") {
        matchesRetread = isVulkanisir;
      } else if (retreadFilter === "AFKIR") {
        matchesRetread = isAfkir;
      } else if (retreadFilter !== "ALL") {
        matchesRetread = t.retreadStatus === (retreadFilter as RetreadStatus);
      }

      return matchesSearch && matchesBrand && matchesRetread;
    });
  }, [warehouseTires, searchTerm, retreadFilter, selectedBrand]);

  // Kalkulasi Metrik Agregat (Pisahkan Standby Gudang vs Vulkanisir vs Area Afkir/Scrap)
  const standbyTires = useMemo(() => {
    return warehouseTires.filter(
      (w) => w.currentPosition === "GUDANG" && w.retreadStatus !== "AFKIR",
    );
  }, [warehouseTires]);

  const totalMountedTires = useMemo(() => {
    return truckList.reduce((acc, t) => acc + t.tires.length, 0);
  }, [truckList]);

  const r0Count = useMemo(() => {
    return standbyTires.filter((w) => w.retreadStatus === "R0").length;
  }, [standbyTires]);

  const retreadCount = useMemo(() => {
    return standbyTires.filter((w) => w.retreadStatus !== "R0").length;
  }, [standbyTires]);

  const afkirCount = useMemo(() => {
    return warehouseTires.filter(
      (w) => w.currentPosition === "AFKIR" || w.retreadStatus === "AFKIR",
    ).length;
  }, [warehouseTires]);

  const vulkanisirCount = useMemo(() => {
    return warehouseTires.filter((w) => w.currentPosition === "VULKANISIR")
      .length;
  }, [warehouseTires]);

  const averagePhysicalPercent = useMemo(() => {
    if (standbyTires.length === 0) {
      return 0;
    }
    const total = standbyTires.reduce(
      (acc, t) => acc + (t.lastInspectionPercent || 100),
      0,
    );
    return Math.round(total / standbyTires.length);
  }, [standbyTires]);

  return {
    searchTerm,
    setSearchTerm,
    retreadFilter,
    setRetreadFilter,
    selectedBrand,
    setSelectedBrand,
    brandList,
    filteredTires,
    canViewFinancials,
    permissions,
    currentUser,
    metrics: {
      totalMountedTires,
      totalWarehouseTires: standbyTires.length,
      r0Count,
      retreadCount,
      afkirCount,
      vulkanisirCount,
      averagePhysicalPercent,
    } as InventoryMetrics,
  };
}
