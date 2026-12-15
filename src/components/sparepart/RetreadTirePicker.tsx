// src/components/sparepart/RetreadTirePicker.tsx
import { Checkbox } from "@/components/forms";
import { DataStatus } from "@/components/common";
import { useTiresByStatusQuery } from "@/hooks/queries";
import type { TireDto } from "@/types/apiDtos";
import { canRetreadFromWarehouse } from "@/utils/sparepart";

interface RetreadTirePickerProps {
  selected: string[];
  onChange: (tireIds: string[]) => void;
}

interface TireGroupProps extends RetreadTirePickerProps {
  title: string;
  tires: TireDto[];
}

const toggle = (list: string[], id: string, checked: boolean): string[] =>
  checked ? [...list, id] : list.filter((value) => value !== id);

function TireGroup({ title, tires, selected, onChange }: TireGroupProps) {
  if (tires.length === 0) {
    return null;
  }
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-slate-600">{title}</span>
      <div className="grid grid-cols-2 gap-2">
        {tires.map((tire) => (
          <Checkbox
            key={tire.id}
            label={tire.serialNumber}
            subLabel={`${tire.brand.name}${tire.size ? ` · ${tire.size}` : ""} · ${tire.retreadStatus} → vulkanisir`}
            checked={selected.includes(tire.id)}
            onChange={(checked) => onChange(toggle(selected, tire.id, checked))}
          />
        ))}
      </div>
    </div>
  );
}

/** Ban untuk satu baris PO vulkanisir: yang sudah dilepas untuk vulkanisir + ban bekas di gudang */
export default function RetreadTirePicker({ selected, onChange }: RetreadTirePickerProps) {
  const waiting = useTiresByStatusQuery("RETREAD");
  const warehouse = useTiresByStatusQuery("WAREHOUSE");
  const waitingTires = waiting.data ?? [];
  const warehouseTires = (warehouse.data ?? []).filter(canRetreadFromWarehouse);
  const isLoaded = Boolean(waiting.data && warehouse.data);

  const retry = () => {
    void waiting.refetch();
    void warehouse.refetch();
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <span className="block text-xs font-bold text-slate-700">
        Ban yang dikirim ke vendor ({selected.length} dipilih = jumlah jasa)
      </span>
      <DataStatus
        isLoading={waiting.isLoading || warehouse.isLoading}
        error={waiting.error ?? warehouse.error}
        onRetry={retry}
      />
      {isLoaded && waitingTires.length + warehouseTires.length === 0 && (
        <p className="text-xs text-slate-500">
          Tidak ada ban bekas di gudang atau ban yang dilepas untuk vulkanisir.
        </p>
      )}
      <TireGroup title="Sudah dilepas untuk vulkanisir" tires={waitingTires} selected={selected} onChange={onChange} />
      <TireGroup title="Ban bekas di gudang (keluar dari stok saat PO disetujui)" tires={warehouseTires} selected={selected} onChange={onChange} />
    </div>
  );
}
