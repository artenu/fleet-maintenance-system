// src/components/sparepart/ReceiveLineInput.tsx
import { FormInput, NumberInput } from "@/components/forms";
import type { PurchaseOrderLineDto } from "@/types/apiDtos";
import {
  allowsDecimals,
  formatQty,
  receiveLineError,
  resizeSerials,
  type ReceiveLineState,
} from "@/utils/sparepart";
import RetreadReturnInput from "./RetreadReturnInput";

interface ReceiveLineInputProps {
  line: PurchaseOrderLineDto;
  value: ReceiveLineState;
  onChange: (value: ReceiveLineState) => void;
}

function LineSummary({ line }: { line: PurchaseOrderLineDto }) {
  return (
    <div>
      <strong className="block text-sm text-slate-900">{line.item.name}</strong>
      <span className="text-xs text-slate-500">
        Dipesan {formatQty(line.quantity, line.item.unit)}
        {line.receivedQuantity > 0 ? ` · sudah diterima ${formatQty(line.receivedQuantity, line.item.unit)}` : ""}
        {line.rejectedQuantity > 0 ? ` · ditolak vendor ${formatQty(line.rejectedQuantity, line.item.unit)}` : ""}
        {" · "}sisa {formatQty(line.remainingQuantity, line.item.unit)}
      </span>
    </div>
  );
}

/** Sparepart & ban: jumlah diterima; ban juga nomor seri; jasa vulkanisir: hasil per ban */
export default function ReceiveLineInput({ line, value, onChange }: ReceiveLineInputProps) {
  const unit = formatQty(0, line.item.unit).replace(/^0 /, "");
  const error = receiveLineError(line, value);

  if (line.item.kind === "SERVICE") {
    return (
      <div className="space-y-2 rounded-xl border border-slate-200 px-4 py-3">
        <LineSummary line={line} />
        <RetreadReturnInput line={line} value={value} onChange={onChange} />
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 px-4 py-2">
      <div className="grid grid-cols-[1fr_200px] items-center gap-3">
        <LineSummary line={line} />
        <NumberInput
          allowDecimals={allowsDecimals(line.item)}
          suffixText={unit}
          value={value.quantity}
          onChange={(quantity) => onChange({ ...value, quantity, serials: resizeSerials(value.serials, quantity) })}
          error={value.quantity > line.remainingQuantity ? "Melebihi sisa PO" : undefined}
        />
      </div>
      {line.item.kind === "TIRE" && value.quantity > 0 && (
        <div className="space-y-1 pb-1">
          <span className="block text-xs font-bold text-slate-700">Nomor seri ban (cocokkan dengan fisik ban & DO)</span>
          <div className="grid grid-cols-3 gap-2">
            {value.serials.map((serial, index) => (
              <FormInput
                key={index}
                placeholder={`Ban ${index + 1}`}
                value={serial}
                onChange={(e) =>
                  onChange({ ...value, serials: value.serials.map((old, i) => (i === index ? e.target.value : old)) })
                }
              />
            ))}
          </div>
          {error && error !== "Melebihi sisa PO" && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
