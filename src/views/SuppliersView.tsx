// src/views/SuppliersView.tsx
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import { Container } from "@/components/layout";
import { PageIntro } from "@/components/sparepart";
import { SupplierFormModal, SuppliersTable } from "@/components/suppliers";
import { usePermissions } from "@/hooks/auth";
import { useSuppliersQuery } from "@/hooks/queries";
import type { SupplierDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import type { SupplierFilter } from "@/types/SuppliersView";
import { SUPPLIER_CATEGORIES, SUPPLIER_CATEGORY_LABEL, filterSuppliers, supplierMatches } from "@/utils/suppliers";

type Editing = { supplier: SupplierDto | null } | null;

const FILTERS: Array<{ id: SupplierFilter; label: string }> = [
  { id: "ALL", label: "Semua aktif" },
  ...SUPPLIER_CATEGORIES.map((id) => ({ id, label: SUPPLIER_CATEGORY_LABEL[id] })),
  { id: "INACTIVE", label: "Nonaktif" },
];

/** Master Data → Suppliers: satu master untuk ban baru, vulkanisir, dan sparepart */
export default function SuppliersView({ notify }: { notify: Notify }) {
  const { canManageSuppliers, canViewPurchasing } = usePermissions();
  const query = useSuppliersQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<SupplierFilter>("ALL");
  const [editing, setEditing] = useState<Editing>(null);
  const suppliers = useMemo(() => query.data ?? [], [query.data]);
  const visible = useMemo(() => filterSuppliers(suppliers, search, filter), [suppliers, search, filter]);
  const chips: FilterChipItem<SupplierFilter>[] = FILTERS.map((item) => ({
    ...item,
    count: suppliers.filter((supplier) => supplierMatches(supplier, item.id)).length,
  }));

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro
        title="Suppliers"
        actions={
          canManageSuppliers && (
            <Button variant="primary" icon={Plus} onClick={() => setEditing({ supplier: null })}>
              Tambah supplier
            </Button>
          )
        }>
        Vendor ban baru, vulkanisir, dan sparepart. Jenis layanan menentukan supplier yang muncul saat membuat PO.
      </PageIntro>
      <SearchInput value={search} onChange={setSearch} placeholder="Cari nama, kontak, atau telepon…" className="max-w-[380px]" />
      <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
      {query.data && (
        <>
          <FilterChips items={chips} activeId={filter} onChange={setFilter} />
          {visible.length > 0 ? (
            <SuppliersTable
              suppliers={visible}
              showBank={canViewPurchasing}
              onSelect={canManageSuppliers ? (supplier) => setEditing({ supplier }) : undefined}
            />
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">Tidak ada supplier yang cocok.</p>
          )}
        </>
      )}
      {editing && (
        <SupplierFormModal
          key={editing.supplier?.id ?? "new"}
          supplier={editing.supplier}
          notify={notify}
          onClose={() => setEditing(null)}
        />
      )}
    </Container>
  );
}
