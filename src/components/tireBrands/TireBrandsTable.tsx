// src/components/tireBrands/TireBrandsTable.tsx
import { ChevronRight } from "lucide-react";
import { Badge, Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from "@/components/common";
import type { BadgeVariant } from "@/types/components/common/commonTypes";
import type { BrandTierDto, TireBrandDto } from "@/types/apiDtos";
import { formatRupiah } from "@/utils/sparepart";
import { BRAND_TIER_LABEL, formatTolerance } from "@/utils/tireBrands";

interface TireBrandsTableProps {
  brands: TireBrandDto[];
  showPrice: boolean;
  /** Kosong = hanya melihat */
  onSelect?: (brand: TireBrandDto) => void;
}

const TIER_VARIANT: Record<BrandTierDto, BadgeVariant> = {
  TIER_1: "purple",
  TIER_2: "info",
  TIER_3: "neutral",
};

/** Daftar merk ban: tier, pengali toleransi KM, harga acuan (Admin & Finance) */
export default function TireBrandsTable({ brands, showPrice, onSelect }: TireBrandsTableProps) {
  const columns = 3 + (showPrice ? 1 : 0) + (onSelect ? 1 : 0);
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="px-5!">Merk</TableHead>
          <TableHead>Tier</TableHead>
          <TableHead>Pengali toleransi KM</TableHead>
          {showPrice && <TableHead>Harga acuan</TableHead>}
          {onSelect && <TableHead className="w-8" />}
        </tr>
      </TableHeader>
      <TableBody>
        {brands.length === 0 && <TableEmptyRow colSpan={columns} message="Tidak ada merk yang cocok." />}
        {brands.map((brand) => (
          <TableRow key={brand.id} onClick={onSelect ? () => onSelect(brand) : undefined} className="h-[56px]">
            <TableCell className="px-5!">
              <strong className="text-[15px] font-extrabold text-slate-900">{brand.name}</strong>
            </TableCell>
            <TableCell>
              <Badge variant={TIER_VARIANT[brand.tier]}>{BRAND_TIER_LABEL[brand.tier]}</Badge>
            </TableCell>
            <TableCell className="text-sm font-bold text-slate-900">{formatTolerance(brand.toleranceMultiplier)}</TableCell>
            {showPrice && (
              <TableCell className="text-sm text-slate-900">
                {brand.standardPrice ? formatRupiah(brand.standardPrice) : <span className="text-slate-500">Belum diisi</span>}
              </TableCell>
            )}
            {onSelect && (
              <TableCell>
                <ChevronRight size={16} className="text-slate-400" />
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
