// src/components/suppliers/SupplierCategoryField.tsx
import { Checkbox } from "@/components/forms";
import type { SupplierCategoryDto } from "@/types/apiDtos";
import { SUPPLIER_CATEGORIES, SUPPLIER_CATEGORY_LABEL } from "@/utils/suppliers";

interface SupplierCategoryFieldProps {
  value: SupplierCategoryDto[];
  onChange: (value: SupplierCategoryDto[]) => void;
}

/** Yang dijual supplier; menentukan PO mana yang bisa memakainya */
export default function SupplierCategoryField({ value, onChange }: SupplierCategoryFieldProps) {
  const toggle = (category: SupplierCategoryDto, isChecked: boolean) =>
    onChange(SUPPLIER_CATEGORIES.filter((item) => (item === category ? isChecked : value.includes(item))));

  return (
    <div className="space-y-2">
      <span className="block text-xs font-bold text-slate-700">Jenis layanan (boleh lebih dari satu)</span>
      <div className="flex gap-6">
        {SUPPLIER_CATEGORIES.map((category) => (
          <Checkbox
            key={category}
            label={SUPPLIER_CATEGORY_LABEL[category]}
            checked={value.includes(category)}
            onChange={(isChecked) => toggle(category, isChecked)}
          />
        ))}
      </div>
    </div>
  );
}
