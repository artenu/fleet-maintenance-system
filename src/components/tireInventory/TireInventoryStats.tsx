// src/components/tireInventory/TireInventoryStats.tsx
import { Flame, Layers, RefreshCw, Sparkles, Warehouse } from "lucide-react";
import { StatCard } from "@/components/common";
import { Grid } from "@/components/layout";
import type { InventoryMetrics } from "@/types/TireInventoryView/TireInventoryViewTypes";

interface TireInventoryStatsProps {
  metrics: InventoryMetrics;
  truckCount: number;
}

/** Kartu KPI inventaris ban */
export default function TireInventoryStats({ metrics, truckCount }: TireInventoryStatsProps) {
  return (
    <Grid cols={1} mdCols={2} lgCols={5} gap="md">
      <StatCard
        title="Total Ban Terpasang"
        value={`${metrics.totalMountedTires} Unit`}
        subValue="Di Armada"
        subtitle={`Terdistribusi di ${truckCount} unit truk`}
        icon={Layers}
        variant="default"
      />
      <StatCard
        title="Stok Gudang (Standby)"
        value={`${metrics.totalWarehouseTires} Unit`}
        subValue="Siap Pakai"
        subtitle="Tersedia di gudang pool"
        icon={Warehouse}
        variant="info"
      />
      <StatCard
        title="Ban Baru (R0)"
        value={`${metrics.r0Count} Unit`}
        subValue="Casing Baru"
        subtitle="Khusus gandar steer & armada baru"
        icon={Sparkles}
        variant="success"
      />
      <StatCard
        title="Vulkanisir (R1 - R3)"
        value={`${metrics.retreadCount} Unit`}
        subValue={`${metrics.vulkanisirCount} Proses Vulkanisir`}
        subtitle="Siap pakai gandar drive & trailer"
        icon={RefreshCw}
        variant="purple"
      />
      <StatCard
        title="Area Afkir / Scrap"
        value={`${metrics.afkirCount} Unit`}
        subValue="Keluar Armada"
        subtitle="Tercatat dari Digital Twin"
        icon={Flame}
        variant="danger"
      />
    </Grid>
  );
}
