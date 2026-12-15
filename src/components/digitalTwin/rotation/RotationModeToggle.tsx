// src/components/digitalTwin/rotation/RotationModeToggle.tsx
import { PackageMinus, RotateCw, Warehouse } from "lucide-react";
import { Button } from "@/components/common";
import { USE_API_DATA } from "@/lib/api-client";
import type { RotationModeToggleProps } from "@/types/DigitalTwinView/DigitalTwinViewTypes";

/**
 * Sakelar mode rotasi: Tukar Antar Roda Truk vs Ganti dari Stok Gudang vs Lepas Saja
 */
export default function RotationModeToggle({
  mode,
  onChangeMode,
}: RotationModeToggleProps) {
  return (
    <div className="flex gap-2 text-xs">
      <Button
        type="button"
        variant={mode === "SWAP_POSITION" ? "primary" : "outline"}
        icon={RotateCw}
        onClick={() => onChangeMode("SWAP_POSITION")}
        className="flex-1">
        Tukar Antar Roda Truk
      </Button>
      <Button
        type="button"
        variant={mode === "REPLACE_FROM_WAREHOUSE" ? "primary" : "outline"}
        icon={Warehouse}
        onClick={() => onChangeMode("REPLACE_FROM_WAREHOUSE")}
        className="flex-1">
        Ganti dari Stok Gudang
      </Button>
      {USE_API_DATA && (
        <Button
          type="button"
          variant={mode === "REMOVE_ONLY" ? "primary" : "outline"}
          icon={PackageMinus}
          onClick={() => onChangeMode("REMOVE_ONLY")}
          className="flex-1">
          Lepas Saja
        </Button>
      )}
    </div>
  );
}

