// src/components/userManagement/ActivityDetailModal.tsx
import { AlertTriangle } from "lucide-react";
import {
  Button,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/common";
import { LabeledValue } from "@/components/sparepart";
import type { AuditLogDto } from "@/types/apiDtos";
import {
  actorRoleLabel,
  describeAction,
  formatDateTime,
  toActivityDetailView,
} from "@/utils/userManagement";
import type { ChangeRow } from "@/utils/vehicleInspection";

interface ActivityDetailModalProps {
  log: AuditLogDto;
  onClose: () => void;
}

function ChangesTable({ rows }: { rows: ChangeRow[] }) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <tr>
          <TableHead className="w-[40%]">Field</TableHead>
          <TableHead>Sebelum</TableHead>
          <TableHead>Sesudah</TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label}>
            <TableCell className="text-sm break-words text-slate-700">{row.label}</TableCell>
            <TableCell className="text-sm break-words text-slate-500">{row.before}</TableCell>
            <TableCell className="text-sm font-semibold break-words text-slate-900">{row.after}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Detail satu log aktivitas: siapa, kapan, alasan, dan apa yang berubah */
export default function ActivityDetailModal({ log, onClose }: ActivityDetailModalProps) {
  const view = toActivityDetailView(log);
  return (
    <Modal
      isOpen
      onClose={onClose}
      title={describeAction(log.action)}
      description={log.targetLabel ?? undefined}
      size="2xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-4">
          <LabeledValue label="Pengguna">
            {log.actorName ?? "Tidak dikenal"} · {actorRoleLabel(log.actorRole)}
          </LabeledValue>
          <LabeledValue label="Waktu">{formatDateTime(log.createdAt)}</LabeledValue>
          {view.facts.map((fact) => (
            <LabeledValue key={fact.label} label={fact.label}>
              {fact.value}
            </LabeledValue>
          ))}
        </div>
        {view.reason && <LabeledValue label="Alasan">"{view.reason}"</LabeledValue>}
        {view.notes.map((note) => (
          <p
            key={note}
            className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
            <AlertTriangle size={14} className="shrink-0" />
            {note}
          </p>
        ))}
        {view.changes.length > 0 && (
          <section className="space-y-2">
            <h4 className="text-sm font-extrabold text-slate-900">Perubahan ({view.changes.length})</h4>
            <ChangesTable rows={view.changes} />
          </section>
        )}
        {view.files.length > 0 && (
          <LabeledValue label="Lampiran">
            <span className="flex flex-col">
              {view.files.map((file) => (
                <span key={file}>{file}</span>
              ))}
            </span>
          </LabeledValue>
        )}
      </div>
    </Modal>
  );
}
