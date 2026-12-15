// src/components/sparepart/RetreadReturnInput.tsx
import { FormInput, Select } from "@/components/forms";
import type { PurchaseOrderLineDto } from "@/types/apiDtos";
import {
  setRetreadOutcome,
  retreadOutcomeOf,
  tiresAwaitingReturn,
  type ReceiveLineState,
  type RetreadOutcome,
} from "@/utils/sparepart";

interface RetreadReturnInputProps {
  line: PurchaseOrderLineDto;
  value: ReceiveLineState;
  onChange: (value: ReceiveLineState) => void;
}

const OUTCOME_OPTIONS: Array<{ value: RetreadOutcome; label: string }> = [
  { value: "WAITING", label: "Belum kembali" },
  { value: "DONE", label: "Berhasil" },
  { value: "REJECTED", label: "Ditolak vendor" },
];

/** Hasil per ban saat kembali dari vendor: berhasil (R+1), ditolak (AFKIR), atau belum kembali */
export default function RetreadReturnInput({ line, value, onChange }: RetreadReturnInputProps) {
  return (
    <div className="space-y-2">
      <span className="block text-xs text-slate-600">
        <strong>Berhasil:</strong> status naik satu tingkat dan masuk gudang. <strong>Ditolak vendor:</strong> masuk Area Afkir
        dan tidak ditagih.
      </span>
      {tiresAwaitingReturn(line).map((tire) => {
        const outcome = retreadOutcomeOf(value, tire.id);
        return (
          <div key={tire.id} className="grid grid-cols-[1fr_170px_1.4fr] items-center gap-2">
            <div>
              <strong className="block text-sm text-slate-900">{tire.serialNumber}</strong>
              <span className="text-xs text-slate-500">
                {tire.size ?? "-"} · {tire.retreadStatus}
              </span>
            </div>
            <Select
              isSearchable={false}
              options={OUTCOME_OPTIONS}
              value={outcome}
              onChange={(e) => onChange(setRetreadOutcome(value, tire.id, e.target.value as RetreadOutcome))}
            />
            {outcome === "REJECTED" ? (
              <FormInput
                aria-label={`Alasan ${tire.serialNumber} ditolak`}
                placeholder="Alasan, mis. casing retak"
                maxLength={300}
                value={value.rejected[tire.id] ?? ""}
                onChange={(e) => onChange({ ...value, rejected: { ...value.rejected, [tire.id]: e.target.value } })}
              />
            ) : (
              <span />
            )}
          </div>
        );
      })}
    </div>
  );
}
