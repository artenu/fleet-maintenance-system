// src/views/TireBrandsView.tsx
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button, DataStatus, FilterChips, SearchInput, type FilterChipItem } from "@/components/common";
import { Container } from "@/components/layout";
import { PageIntro } from "@/components/sparepart";
import { TireBrandFormModal, TireBrandsTable } from "@/components/tireBrands";
import { usePermissions } from "@/hooks/auth";
import { useTireBrandsQuery } from "@/hooks/queries";
import type { BrandTierDto, TireBrandDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { BRAND_TIERS, BRAND_TIER_LABEL, filterBrands } from "@/utils/tireBrands";

type Editing = { brand: TireBrandDto | null } | null;
type TierFilter = BrandTierDto | "ALL";

/** Master Data → Merk Ban: semua bisa melihat, hanya Admin yang menambah & mengubah */
export default function TireBrandsView({ notify }: { notify: Notify }) {
  const { canManageTireBrands, canViewFinancials } = usePermissions();
  const query = useTireBrandsQuery();
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<TierFilter>("ALL");
  const [editing, setEditing] = useState<Editing>(null);
  const brands = useMemo(() => query.data ?? [], [query.data]);
  const visible = useMemo(() => filterBrands(brands, search, tier), [brands, search, tier]);
  const chips: FilterChipItem<TierFilter>[] = [
    { id: "ALL", label: "Semua", count: brands.length },
    ...BRAND_TIERS.map((id) => ({ id, label: BRAND_TIER_LABEL[id], count: brands.filter((brand) => brand.tier === id).length })),
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro
        title="Merk Ban"
        actions={
          canManageTireBrands && (
            <Button variant="primary" icon={Plus} onClick={() => setEditing({ brand: null })}>
              Tambah merk
            </Button>
          )
        }>
        Merk yang bisa dipilih saat menambah jenis ban dan mendaftarkan ban. Tier dan pengali toleransi menentukan batas KM ban
        {canManageTireBrands ? "." : "; hanya Admin yang bisa mengubahnya."}
      </PageIntro>
      <SearchInput value={search} onChange={setSearch} placeholder="Cari nama merk…" className="max-w-[380px]" />
      <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
      {query.data && (
        <>
          <FilterChips items={chips} activeId={tier} onChange={setTier} />
          <TireBrandsTable
            brands={visible}
            showPrice={canViewFinancials}
            onSelect={canManageTireBrands ? (brand) => setEditing({ brand }) : undefined}
          />
        </>
      )}
      {editing && (
        <TireBrandFormModal
          key={editing.brand?.id ?? "new"}
          brand={editing.brand}
          brands={brands}
          notify={notify}
          onClose={() => setEditing(null)}
        />
      )}
    </Container>
  );
}
