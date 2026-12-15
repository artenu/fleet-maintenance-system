// src/components/tireLifecycle/TireDisposalModal.tsx
import { useState, type FormEvent } from "react";
import { Flame, Banknote, AlertTriangle } from "lucide-react";
import { Modal, Button } from "@/components/common";
import {
  DateInput,
  FormInput,
  NumberInput,
  TextArea,
} from "@/components/forms";
import { EvidenceFilesInput } from "@/components/sparepart";
import { usePermissions } from "@/hooks/auth";
import type {
  TireDisposalModalProps,
  TireFinalDisposition,
} from "@/types/TireLifecycleView";

function TireDisposalFormContent({
  onClose,
  record,
  canViewFinancials,
  onConfirmDisposal,
}: Omit<TireDisposalModalProps, "isOpen"> & {
  record: NonNullable<TireDisposalModalProps["record"]>;
}) {
  const { canDisposeScrapped, canDisposeSold } = usePermissions();
  const [disposition, setDisposition] = useState<TireFinalDisposition>(
    canDisposeScrapped ? "SCRAPPED" : "SOLD",
  );
  const [disposedAt, setDisposedAt] = useState<string>(
    new Date().toISOString().split("T")[0],
  );
  const [reason, setReason] = useState<string>(
    record.totalPunctures >= 3
      ? `Ban telah bocor/tambal ${record.totalPunctures}x (batas maks. 3x) sehingga tidak dapat di-retread.`
      : "",
  );
  const [buyerName, setBuyerName] = useState<string>("");
  const [salePrice, setSalePrice] = useState<number>(350000);
  const [proofFiles, setProofFiles] = useState<File[]>([]);
  const isProofMissing = disposition === "SOLD" && proofFiles.length === 0;

  const isChosenDispositionAllowed =
    (disposition === "SCRAPPED" && canDisposeScrapped) ||
    (disposition === "SOLD" && canDisposeSold);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isChosenDispositionAllowed || !reason.trim()) {
      return;
    }
    if (isProofMissing || (disposition === "SOLD" && !buyerName.trim())) {
      return;
    }

    onConfirmDisposal({
      tireId: record.tireId,
      serialNumber: record.serialNumber,
      disposition,
      disposedAt,
      reason: reason.trim(),
      buyerName: disposition === "SOLD" ? buyerName.trim() : undefined,
      salePrice:
        disposition === "SOLD" && canViewFinancials ? salePrice : undefined,
      proofFiles: disposition === "SOLD" ? proofFiles : undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {/* Pilihan Status Akhir (RBAC: SCRAPPED = Admin/Kepala Mekanik/Admin Gudang; SOLD = Admin/Finance) */}
      <div className="space-y-1.5">
        <label className="block font-bold text-slate-700 text-xs">
          Pilih Status Akhir Unit Ban <span className="text-rose-600">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!canDisposeScrapped}
            onClick={() => {
              if (canDisposeScrapped) {
                setDisposition("SCRAPPED");
              }
            }}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition ${
              !canDisposeScrapped
                ? "border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed"
                : disposition === "SCRAPPED"
                  ? "border-rose-500 bg-rose-50 ring-2 ring-rose-500/20 cursor-pointer"
                  : "border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
            }`}>
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-rose-100 text-rose-700 shrink-0">
              <Flame size={16} />
            </div>
            <div>
              <strong className="block text-xs font-black text-slate-900">
                1. Diafkirkan / Dimusnahkan
              </strong>
              <span className="text-[11px] text-slate-500">
                {canDisposeScrapped
                  ? "Ban tidak layak pakai / dibelah dan dikirim ke area pemusnahan scrap."
                  : "Hanya Kepala Mekanik, Admin Gudang, atau Admin."}
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled={!canDisposeSold}
            onClick={() => {
              if (canDisposeSold) {
                setDisposition("SOLD");
              }
            }}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition ${
              !canDisposeSold
                ? "border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed"
                : disposition === "SOLD"
                  ? "border-purple-500 bg-purple-50 ring-2 ring-purple-500/20 cursor-pointer"
                  : "border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
            }`}>
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-purple-100 text-purple-700 shrink-0">
              <Banknote size={16} />
            </div>
            <div>
              <strong className="block text-xs font-black text-slate-900">
                2. Dijual (Sold)
              </strong>
              <span className="text-[11px] text-slate-500">
                {canDisposeSold
                  ? "Ban dilepas / dijual ke pembeli atau pengepul limbah karet."
                  : "Hanya role Finance atau Admin."}
              </span>
            </div>
          </button>
        </div>
      </div>

      <DateInput
        label="Tanggal Penetapan Status Akhir"
        value={disposedAt}
        onChange={(e) => setDisposedAt(e.target.value)}
        required
      />

      {disposition === "SOLD" && canDisposeSold && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-purple-200 bg-purple-50/40 p-3">
          <FormInput
            label="Nama Pembeli / Pelapak"
            placeholder="Contoh: CV Karet Bekas Jaya"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            required
          />

          <NumberInput
            label="Harga Penjualan (Rp)"
            prefixText="Rp"
            min={0}
            value={salePrice}
            onChange={setSalePrice}
            required
          />
          <div className="sm:col-span-2">
            <EvidenceFilesInput
              label="Bukti penjualan"
              description="Kuitansi atau bukti transfer dari pembeli. Wajib."
              files={proofFiles}
              onChange={setProofFiles}
            />
          </div>
        </div>
      )}

      <TextArea
        label="Alasan / Keterangan Berita Acara"
        placeholder={
          disposition === "SCRAPPED"
            ? "Contoh: Kawat baja terbuka & sudah 3x bocor sehingga wajib dimusnahkan"
            : "Contoh: Dijual borongan setelah mencapai batas retread R3"
        }
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
      />

      {record.currentLocationStatus === "MOUNTED" && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-amber-900 text-[11px]">
          <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            Ban ini saat ini masih terpasang di{" "}
            <strong>
              {record.currentPlateNumber} ({record.currentPosition})
            </strong>
            . Menetapkan status akhir akan otomatis melepas ban ini dari slot
            roda truk terkait.
          </span>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button variant="outline" size="sm" type="button" onClick={onClose}>
          Batal
        </Button>
        <Button
          variant={disposition === "SOLD" ? "secondary" : "danger"}
          size="sm"
          type="submit"
          disabled={!isChosenDispositionAllowed || isProofMissing}>
          {disposition === "SOLD"
            ? "Simpan Status Akhir: Dijual"
            : "Simpan Status Akhir: Diafkirkan / Dimusnahkan"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Modal Penetapan Status Akhir Unit Ban (Dimusnahkan / Dijual)
 */
export default function TireDisposalModal({
  isOpen,
  onClose,
  record,
  canViewFinancials,
  onConfirmDisposal,
}: TireDisposalModalProps) {
  if (!isOpen || !record) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={`Tetapkan Status Akhir • ${record.serialNumber}`}
      description={`${record.brand} (${record.size}) • Casing Terakhir: ${record.currentRetreadStatus} • Akumulasi: ${record.accumulatedKm.toLocaleString("id-ID")} KM`}>
      <TireDisposalFormContent
        key={record.tireId}
        onClose={onClose}
        record={record}
        canViewFinancials={canViewFinancials}
        onConfirmDisposal={onConfirmDisposal}
      />
    </Modal>
  );
}
