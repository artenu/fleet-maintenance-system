// src/components/tireInventory/TireTableToolbar.tsx
import {
  FilterChips,
  SearchInput,
  Select,
  type FilterChipItem,
} from "@/components/common";

interface TireTableToolbarProps<T extends string> {
  chips: FilterChipItem<T>[];
  activeChip: T;
  onChipChange: (id: T) => void;
  brands: string[];
  brand: string;
  onBrandChange: (brand: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
}

/** Baris filter di atas tabel: chip status di kiri, merek & pencarian di kanan */
export default function TireTableToolbar<T extends string>({
  chips,
  activeChip,
  onChipChange,
  brands,
  brand,
  onBrandChange,
  search,
  onSearchChange,
  searchPlaceholder,
}: TireTableToolbarProps<T>) {
  const brandOptions = [
    { value: "ALL", label: "Semua merek" },
    ...brands.map((name) => ({ value: name, label: name })),
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <FilterChips items={chips} activeId={activeChip} onChange={onChipChange} />
      <div className="flex items-center gap-3">
        <div className="w-48">
          <Select
            options={brandOptions}
            value={brand}
            onChange={(e) => onBrandChange(e.target.value)}
          />
        </div>
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          className="w-72"
        />
      </div>
    </div>
  );
}
