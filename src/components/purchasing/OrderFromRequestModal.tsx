// src/components/purchasing/OrderFromRequestModal.tsx
import { useState, type FormEvent } from "react";
import { Button, Modal } from "@/components/common";
import { Checkbox, DateInput, FormInput, NumberInput, Select, TextArea } from "@/components/forms";
import { useSaveDraftOrderMutation } from "@/hooks/mutations";
import { useSuppliersQuery } from "@/hooks/queries";
import type { InventoryItemDto, PurchaseRequestDto, PurchaseRequestLineDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import {
  allowsDecimals,
  formatQty,
  itemGroupOf,
  itemInGroup,
  openRequestLines,
  toOrderLinesFromRequests,
} from "@/utils/sparepart";
import { orderSupplierChoice } from "@/utils/suppliers";

interface OrderFromRequestModalProps {
  /** Permintaan yang masih di Purchasing (menunggu / sebagian di-PO) */
  requests: PurchaseRequestDto[];
  initialRequestId: string;
  items: InventoryItemDto[];
  notify: Notify;
  onClose: () => void;
}

/** lineId ➔ jumlah yang dipesan */
type Picked = Record<string, number>;

const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

function initialPicked(request: PurchaseRequestDto | undefined): Picked {
  return Object.fromEntries((request ? openRequestLines(request) : []).map((line) => [line.id, line.quantity]));
}

function LineRow({
  line,
  item,
  quantity,
  onChange,
}: {
  line: PurchaseRequestLineDto;
  item: InventoryItemDto | undefined;
  quantity: number | undefined;
  onChange: (quantity: number | undefined) => void;
}) {
  const isOrdered = line.order !== null;
  const isPicked = quantity !== undefined;
  const isService = line.item.kind === "SERVICE";
  return (
    <div className="grid grid-cols-[1fr_160px] items-center gap-3 px-4 py-2">
      <Checkbox
        checked={isPicked}
        disabled={isOrdered}
        onChange={(checked) => onChange(checked ? line.quantity : undefined)}
        label={line.item.name}
        subLabel={
          isOrdered
            ? `Sudah di ${line.order?.poNumber} · ${line.order?.supplierName}`
            : [
                `Diminta ${formatQty(line.quantity, line.item.unit)}`,
                line.notes,
                line.tires.length > 0 ? `Ban: ${line.tires.map((tire) => tire.serialNumber).join(", ")}` : null,
              ]
                .filter(Boolean)
                .join(" · ")
        }
      />
      {isPicked && (
        <NumberInput
          aria-label={`Jumlah ${line.item.name}`}
          allowDecimals={allowsDecimals(item)}
          disabled={isService}
          suffixText={formatQty(0, line.item.unit).replace(/^0 /, "")}
          value={quantity}
          onChange={(value) => onChange(value)}
        />
      )}
    </div>
  );
}

/** Purchasing: pilih baris dari satu / beberapa permintaan gudang lalu jadikan satu draft PO */
export default function OrderFromRequestModal({ requests, initialRequestId, items, notify, onClose }: OrderFromRequestModalProps) {
  const suppliers = useSuppliersQuery();
  const save = useSaveDraftOrderMutation();
  const today = getTodayDateOnly();
  const initial = requests.find((request) => request.id === initialRequestId);
  const group = itemGroupOf(initial?.items[0]?.item ?? { kind: "PART" });
  const [picked, setPicked] = useState<Picked>(() => initialPicked(initial));
  const [supplierId, setSupplierId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(
    initial && initial.neededDate >= today ? initial.neededDate : addDays(today, 3),
  );
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // satu PO = satu kelompok barang; permintaan yang diklik tampil paling atas
  const shown = [...requests]
    .filter((request) => request.items.some((line) => itemInGroup(line.item, group)))
    .sort((a, b) => Number(b.id === initialRequestId) - Number(a.id === initialRequestId));
  const allLines = shown.flatMap((request) => request.items);
  const pickedLines = allLines.flatMap((line) =>
    picked[line.id] === undefined ? [] : [{ line, quantity: picked[line.id] }],
  );
  const orderLines = toOrderLinesFromRequests(pickedLines);
  const supplierChoice = orderSupplierChoice({
    suppliers: suppliers.data ?? [],
    selectedId: supplierId,
    lineKinds: pickedLines.map(({ line }) => line.item.kind),
    availableKinds: items.map((item) => item.kind),
  });
  const isValid =
    Boolean(supplierId) &&
    deliveryDate >= today &&
    orderLines.length > 0 &&
    pickedLines.every(({ quantity }) => quantity > 0) &&
    !supplierChoice.error;

  const setLine = (lineId: string, quantity: number | undefined) =>
    setPicked((prev) =>
      quantity === undefined
        ? Object.fromEntries(Object.entries(prev).filter(([id]) => id !== lineId))
        : { ...prev, [lineId]: quantity },
    );

  const submit = (andSubmit: boolean) => (event?: FormEvent) => {
    event?.preventDefault();
    if (!isValid) {
      return;
    }
    save.mutate(
      {
        id: null,
        submit: andSubmit,
        payload: {
          supplierId,
          requestedDeliveryDate: deliveryDate,
          deliveryAddress: address || undefined,
          notes: notes || undefined,
          items: orderLines,
        },
      },
      {
        onSuccess: (saved) => {
          notify(
            "success",
            andSubmit ? `${saved.poNumber} diajukan ke Kepala Finance` : `Draft ${saved.poNumber} tersimpan`,
            "Status permintaan gudang ikut diperbarui.",
          );
          onClose();
        },
        onError: (error) => notify("warning", "PO gagal disimpan", error.message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Buat draft PO dari permintaan"
      description="Pilih barang yang dipesan ke satu supplier. Barang lain bisa dibuatkan PO terpisah."
      size="2xl">
      <form onSubmit={submit(true)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Supplier"
            isSearchable
            placeholder="Pilih supplier"
            options={supplierChoice.options}
            error={supplierChoice.error}
            helperText="Vendor belum ada? Tambahkan di Master Data → Suppliers."
            emptyText="Belum ada supplier untuk barang ini"
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
          />
          <DateInput
            label="Tanggal kirim diminta"
            helperText="Tertulis di PO untuk supplier dan gudang"
            min={today}
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            required
          />
        </div>
        <FormInput label="Alamat kirim (opsional)" placeholder="mis. Gudang Pool Cakung" value={address} onChange={(e) => setAddress(e.target.value)} />

        <div className="space-y-3">
          <span className="block text-xs font-bold text-slate-700">Barang dari permintaan gudang</span>
          {shown.map((request) => (
            <section key={request.id} className="overflow-hidden rounded-xl border border-slate-200">
              <header className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-2 text-xs">
                <strong className="text-slate-900">{request.requestNumber}</strong>
                <span className={request.isOverdue ? "font-bold text-red-700" : "text-slate-500"}>
                  Dibutuhkan {formatDayMonthYear(request.neededDate)} · {request.createdByName ?? "-"}
                </span>
              </header>
              <div className="divide-y divide-slate-100">
                {request.items
                  .filter((line) => itemInGroup(line.item, group))
                  .map((line) => (
                    <LineRow
                      key={line.id}
                      line={line}
                      item={items.find((item) => item.id === line.item.id)}
                      quantity={picked[line.id]}
                      onChange={(quantity) => setLine(line.id, quantity)}
                    />
                  ))}
              </div>
              {request.notes && <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-600">Catatan gudang: {request.notes}</p>}
            </section>
          ))}
        </div>

        <TextArea label="Catatan untuk Kepala Finance (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <span className="mr-auto text-sm text-slate-600">{orderLines.length} barang dipilih</span>
          <Button variant="outline" type="button" onClick={onClose}>
            Batal
          </Button>
          <Button variant="outline" type="button" disabled={!isValid || save.isPending} onClick={() => submit(false)()}>
            Simpan draft PO
          </Button>
          <Button variant="primary" type="submit" className="shrink-0 whitespace-nowrap" isLoading={save.isPending} disabled={!isValid}>
            Ajukan ke Kepala Finance
          </Button>
        </div>
      </form>
    </Modal>
  );
}
