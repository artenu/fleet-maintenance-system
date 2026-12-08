// src/components/tireInventory/TireInventoryFilters.tsx
import { Filter } from "lucide-react";
import { Select } from "@/components/forms";
import { TIRE_INVENTORY_FILTER_OPTIONS } from "@/constants/tireInventory";
import type {
  RetreadFilterType,
  TireInventoryFiltersProps,
} from "@/types/TireInventoryView";

export default function TireInventoryFilters({
  retreadFilter,
  onRetreadFilterChange,
  selectedBrand,
  onSelectedBrandChange,
  brandList,
}: TireInventoryFiltersProps) {
  return (
    <>
      <div className="w-48">
        <Select
          icon={Filter}
          value={retreadFilter}
          onChange={(e) =>
            onRetreadFilterChange(e.target.value as RetreadFilterType)
          }
          options={TIRE_INVENTORY_FILTER_OPTIONS}
        />
      </div>

      {brandList.length > 0 && (
        <div className="w-44">
          <Select
            value={selectedBrand}
            onChange={(e) => onSelectedBrandChange(e.target.value)}
            options={[
              { value: "ALL", label: "Semua Merk" },
              ...brandList.map((brand) => ({
                value: brand,
                label: brand,
              })),
            ]}
          />
        </div>
      )}
    </>
  );
}
