// src/components/sparepart/PurchaseRequestDetailModal.tsx
import type { ReactNode } from "react";
import { DataStatus, FactCard, Modal } from "@/components/common";
import type { PurchaseRequestDto } from "@/types/apiDtos";
import { ROLE_LABELS, type UserRole } from "@/types/auth/auth";
import { formatDayMonthYear, getTodayDateOnly } from "@/utils/dateLabels";
import { PO_STATUS, REQUEST_STATUS, describeNeeded, formatQty } from "@/utils/sparepart";
import { formatDateTime } from "@/utils/userManagement";
import StatusBadge from "./StatusBadge";

interface PurchaseRequestDetailModalProps {
  request: PurchaseRequestDto | undefined;
  isLoading: boolean;
  error: { message: string } | null;
  footer?: ReactNode;
  onClose: () => void;
}

interface HistoryEntry {
  title: string;
  who: string;
  at: string;
  note?: string;
}

const person = (name: string | null, role: UserRole | null): string =>
  `${name ?? "-"}${role ? ` · ${ROLE_LABELS[role]}` : ""}`;

const DECISION_TITLE: Partial<Record<PurchaseRequestDto["status"], string>> = {
  REJECTED: "Ditolak Purchasing",
  CANCELLED: "Dibatalkan",
};

/** Riwayat ringkas dari kolom permintaan; log lengkap ada di Log Aktivitas */
function toHistory(request: PurchaseRequestDto): HistoryEntry[] {
  const creator = person(request.createdByName, request.createdByRole);
  const entries: HistoryEntry[] = [{ title: "Permintaan dibuat", who: creator, at: request.createdAt }];
  if (request.submittedAt) {
    entries.push({ title: "Dikirim ke Purchasing", who: creator, at: request.submittedAt });
  }
  const decision = DECISION_TITLE[request.status];
  if (decision && request.decidedAt) {
    entries.push({
      title: decision,
      who: person(request.decidedByName, request.decidedByRole),
      at: request.decidedAt,
      note: request.statusReason ?? undefined,
    });
  }
  return entries;
}

function LinesTable({ request }: { request: PurchaseRequestDto }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2">Barang</th>
            <th className="px-4 py-2">Jumlah</th>
            <th className="px-4 py-2">Keperluan</th>
            <th className="px-4 py-2">PO</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {request.items.map((line) => (
            <tr key={line.id}>
              <td className="px-4 py-2">
                <strong className="block text-slate-900">{line.item.name}</strong>
                <span className="text-xs text-slate-500">
                  {line.item.itemCode}
                  {line.item.partNumber ? ` · PN ${line.item.partNumber}` : ""}
                </span>
                {line.tires.length > 0 && (
                  <span className="block text-xs text-slate-600">Ban: {line.tires.map((tire) => tire.serialNumber).join(", ")}</span>
                )}
              </td>
              <td className="px-4 py-2">{formatQty(line.quantity, line.item.unit)}</td>
              <td className="px-4 py-2 text-slate-700">{line.notes ?? "-"}</td>
              <td className="px-4 py-2">
                {line.order ? (
                  <div className="flex flex-col items-start gap-1">
                    <span className="font-bold text-slate-900">{line.order.poNumber}</span>
                    <span className="text-xs text-slate-500">{line.order.supplierName}</span>
                    <StatusBadge style={PO_STATUS[line.order.status]} />
                  </div>
                ) : (
                  <span className="text-slate-500">Belum di-PO</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function History({ request }: { request: PurchaseRequestDto }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-extrabold text-slate-900">Riwayat</h3>
      <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
        {toHistory(request).map((entry) => (
          <li key={`${entry.title}-${entry.at}`} className="text-sm">
            <span className="block font-bold text-slate-900">{entry.title}</span>
            <span className="text-xs text-slate-500">
              {entry.who} · {formatDateTime(entry.at)}
            </span>
            {entry.note && <span className="block text-slate-700">Alasan: {entry.note}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Detail permintaan pembelian: barang, PO tiap baris, riwayat; aksi lewat footer */
export default function PurchaseRequestDetailModal({ request, isLoading, error, footer, onClose }: PurchaseRequestDetailModalProps) {
  const late = request ? describeNeeded(request, getTodayDateOnly()) : null;
  return (
    <Modal
      isOpen
      onClose={onClose}
      title={request ? request.requestNumber : "Permintaan pembelian"}
      description={request ? `Dibuat ${person(request.createdByName, request.createdByRole)}` : undefined}
      size="2xl"
      footer={footer}>
      <DataStatus isLoading={isLoading} error={error} />
      {request && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <StatusBadge style={REQUEST_STATUS[request.status]} />
            {request.statusReason && <span className="text-sm text-slate-600">Alasan: {request.statusReason}</span>}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FactCard
              label="Dibutuhkan"
              value={formatDayMonthYear(request.neededDate)}
              sub={late ?? undefined}
              valueClassName={late ? "text-red-700" : "text-slate-900"}
            />
            <FactCard label="Barang" value={`${request.lineCount} barang`} sub={`${request.orderedLineCount} sudah di-PO`} />
            <FactCard label="Dikirim" value={request.submittedAt ? formatDateTime(request.submittedAt) : "Belum dikirim"} />
          </div>
          {request.notes && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Catatan: {request.notes}</p>}
          <LinesTable request={request} />
          <History request={request} />
        </div>
      )}
    </Modal>
  );
}
