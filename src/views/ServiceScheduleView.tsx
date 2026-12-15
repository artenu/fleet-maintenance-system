// src/views/ServiceScheduleView.tsx
import { useMemo, useState } from "react";
import { Container } from "@/components/layout";
import { DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import {
  RecordServiceModal,
  ServiceFleetTable,
  ServiceHistoryModal,
  ServiceTruckModal,
} from "@/components/serviceSchedule";
import { PageIntro } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import { useFleetServiceQuery } from "@/hooks/queries";
import type { Notify, ServiceFilter } from "@/types/SparepartView";
import { filterRigs, serviceMatches } from "@/utils/sparepart";

type ServiceModal = "detail" | "work" | "history";

const CHIPS: Array<{ id: ServiceFilter; label: string; dot?: string }> = [
  { id: "ALL", label: "Semua" },
  { id: "OVERDUE", label: "Terlambat", dot: "bg-red-500" },
  { id: "DUE_SOON", label: "Segera", dot: "bg-amber-500" },
  { id: "NO_RECORD", label: "Ada yang belum dicatat", dot: "bg-slate-400" },
  { id: "OK", label: "Aman", dot: "bg-emerald-500" },
];

/** Servis Berkala (PM): satu baris per truk, catat servis beberapa pekerjaan sekaligus */
export default function ServiceScheduleView({ notify }: { notify: Notify }) {
  const permissions = usePermissions();
  const fleet = useFleetServiceQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ServiceFilter>("ALL");
  const [selected, setSelected] = useState<{ vehicleId: string; modal: ServiceModal } | null>(null);

  const rigs = useMemo(() => fleet.data ?? [], [fleet.data]);
  const visible = useMemo(() => filterRigs(rigs, search, filter), [rigs, search, filter]);
  const rig = rigs.find((r) => r.vehicle.id === selected?.vehicleId) ?? null;
  const overdue = rigs.filter((r) => r.status === "OVERDUE").length;
  const dueSoon = rigs.filter((r) => r.status === "DUE_SOON").length;

  const chips: FilterChipItem<ServiceFilter>[] = CHIPS.map((chip) => ({
    id: chip.id,
    label: chip.label,
    count: rigs.filter((r) => serviceMatches(r, chip.id)).length,
    dotClassName: chip.dot,
  }));

  const open = (modal: ServiceModal) => setSelected((prev) => (prev ? { ...prev, modal } : prev));
  const close = () => setSelected(null);

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro title="Servis Berkala (PM)">
        <strong className="text-slate-900">{rigs.length} truk</strong>:{" "}
        {overdue > 0 ? <strong className="text-red-700">{overdue} terlambat servis</strong> : "0 terlambat"},{" "}
        {dueSoon} segera (≤ 1.000 KM atau ≤ 30 hari). Klik truk untuk mencatat servis.
      </PageIntro>

      <div className="flex items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari kode unit, plat, atau sasis…" className="max-w-[380px]" />
      </div>
      <FilterChips items={chips} activeId={filter} onChange={setFilter} />

      <DataStatus isLoading={fleet.isLoading} error={fleet.error} onRetry={() => void fleet.refetch()} />
      {fleet.data && <ServiceFleetTable rigs={visible} onSelect={(r) => setSelected({ vehicleId: r.vehicle.id, modal: "detail" })} />}

      {rig && selected?.modal === "detail" && (
        <ServiceTruckModal
          rig={rig}
          canRecordWork={permissions.canManageSparepartStock}
          canRecordHistory={permissions.canRecordServiceHistory}
          onRecordWork={() => open("work")}
          onRecordHistory={() => open("history")}
          onClose={close}
        />
      )}
      {rig && selected?.modal === "work" && <RecordServiceModal rig={rig} notify={notify} onClose={() => open("detail")} />}
      {rig && selected?.modal === "history" && <ServiceHistoryModal rig={rig} notify={notify} onClose={() => open("detail")} />}
    </Container>
  );
}
