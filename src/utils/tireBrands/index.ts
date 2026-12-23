// src/utils/tireBrands/index.ts
// Master merk ban: label tier, cari, validasi form
import type { BrandTierDto, TireBrandDto } from "@/types/apiDtos";

export const BRAND_TIERS: BrandTierDto[] = ["TIER_1", "TIER_2", "TIER_3"];

export const BRAND_TIER_LABEL: Record<BrandTierDto, string> = {
  TIER_1: "Tier 1 (Premium)",
  TIER_2: "Tier 2 (Standard)",
  TIER_3: "Tier 3 (Budget)",
};

/** Pengali toleransi KM bawaan per tier (bisa diubah per merk) */
export const DEFAULT_TOLERANCE: Record<BrandTierDto, number> = {
  TIER_1: 1.2,
  TIER_2: 1,
  TIER_3: 0.8,
};

export const MIN_TOLERANCE = 0.5;
export const MAX_TOLERANCE = 2;

export interface TireBrandFormValues {
  name: string;
  tier: BrandTierDto;
  toleranceMultiplier: number;
  /** Rupiah; 0 = tidak diisi */
  standardPrice: number;
}

export type TireBrandFormErrors = Partial<Record<keyof TireBrandFormValues, string>>;

export function toBrandFormValues(brand: TireBrandDto | null): TireBrandFormValues {
  return {
    name: brand?.name ?? "",
    tier: brand?.tier ?? "TIER_2",
    toleranceMultiplier: brand?.toleranceMultiplier ?? DEFAULT_TOLERANCE.TIER_2,
    standardPrice: brand?.standardPrice ? Number(brand.standardPrice) : 0,
  };
}

const normalizeName = (name: string): string => name.trim().toLowerCase().replace(/\s+/g, " ");

export function validateBrandForm(
  values: TireBrandFormValues,
  brands: TireBrandDto[],
  editingId: string | null,
): TireBrandFormErrors {
  const errors: TireBrandFormErrors = {};
  const name = normalizeName(values.name);
  if (!name) {
    errors.name = "Nama merk wajib diisi";
  } else if (brands.some((brand) => brand.id !== editingId && normalizeName(brand.name) === name)) {
    errors.name = "Merk ini sudah terdaftar";
  }
  if (values.toleranceMultiplier < MIN_TOLERANCE || values.toleranceMultiplier > MAX_TOLERANCE) {
    errors.toleranceMultiplier = `Antara ${MIN_TOLERANCE} dan ${MAX_TOLERANCE}`;
  }
  return errors;
}

/** "Bridgestone" cocok dengan "bridge" */
export function filterBrands(brands: TireBrandDto[], search: string, tier: BrandTierDto | "ALL"): TireBrandDto[] {
  const term = normalizeName(search);
  return brands
    .filter((brand) => (tier === "ALL" || brand.tier === tier) && (!term || normalizeName(brand.name).includes(term)))
    .sort((a, b) => a.tier.localeCompare(b.tier) || a.name.localeCompare(b.name));
}

/** 1.2 ➔ "1,2×" */
export const formatTolerance = (value: number): string => `${value.toLocaleString("id-ID")}×`;
