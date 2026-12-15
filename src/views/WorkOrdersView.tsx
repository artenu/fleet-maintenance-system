// src/views/WorkOrdersView.tsx
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import {
  Button,
  DataStatus,
  FilterChips,
  SearchInput,
  type FilterChipItem,
} from "@/components/common";
import { Container } from "@/components/layout";
import { PageIntro } from "@/components/sparepart";
import {
  WorkOrderDetailModal,
  WorkOrderFormModal,
  WorkOrderTable,
} from "@/components/workOrder";
import { usePermissions } from "@/hooks/auth";
import { useWorkOrdersQuery } from "@/hooks/queries";
import type { WorkOrderDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { WorkOrderFilter } from "@/types/WorkOrdersView";
import { WORK_ORDER_STATUS, matchesSearch } from "@/utils/workOrder";

const FILTERS: WorkOrderFilter[] = ["OPEN", "COMPLETED", "CANCELLED"];

type Form = { order: WorkOrderDto | null } | null;

/** SPK bengkel: unit masuk, sparepart dipakai, selesai, biaya tercatat */
export default function WorkOrdersView({ notify }: { notify: Notify }) {
  const { canManageWorkOrders, canViewFinancials } = usePermissions();
  const query = useWorkOrdersQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<WorkOrderFilter>("OPEN");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(null);

  const orders = useMemo(() => query.data ?? [], [query.data]);
  const visible = useMemo(
    () =>
      orders.filter(
        (order) => order.status === filter && matchesSearch(order, search),
      ),
    [orders, filter, search],
  );
  const selected = orders.find((order) => order.id === selectedId);
  const chips: FilterChipItem<WorkOrderFilter>[] = FILTERS.map((id) => ({
    id,
    label: WORK_ORDER_STATUS[id].label,
    count: orders.filter((order) => order.status === id).length,
  }));

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro
        title="SPK Bengkel"
        actions={
          canManageWorkOrders && (
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => setForm({ order: null })}>
              Buat SPK
            </Button>
          )
        }>
        Unit yang sedang diperbaiki, sparepart yang dipakai, dan biayanya.
      </PageIntro>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Cari nomor SPK, unit, keluhan…"
        className="max-w-[380px]"
      />
      <DataStatus
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
      />
      {query.data && (
        <>
          <FilterChips items={chips} activeId={filter} onChange={setFilter} />
          {visible.length > 0 ? (
            <WorkOrderTable
              orders={visible}
              showCosts={canViewFinancials}
              onSelect={(order) => setSelectedId(order.id)}
            />
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              {search
                ? "Tidak ada SPK yang cocok."
                : `Tidak ada SPK dengan status ${WORK_ORDER_STATUS[filter].label.toLowerCase()}.`}
            </p>
          )}
        </>
      )}
      {selected && !form && (
        <WorkOrderDetailModal
          key={selected.id}
          order={selected}
          notify={notify}
          onEdit={() => setForm({ order: selected })}
          onClose={() => setSelectedId(null)}
        />
      )}
      {form && (
        <WorkOrderFormModal
          key={form.order?.id ?? "new"}
          order={form.order}
          notify={notify}
          onClose={() => setForm(null)}
        />
      )}
    </Container>
  );
}
