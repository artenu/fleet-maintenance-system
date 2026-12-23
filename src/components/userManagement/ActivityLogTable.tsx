// src/components/userManagement/ActivityLogTable.tsx
import { useState } from "react";
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeader, TableRow } from "@/components/common";
import type { AuditLogDto } from "@/types/apiDtos";
import { actorRoleLabel, describeAction, describeDetailSummary, formatDateTime } from "@/utils/userManagement";
import ActivityDetailModal from "./ActivityDetailModal";

/** Nama & role di sini adalah saat kejadian, bukan role sekarang. Klik baris = detail lengkap */
export default function ActivityLogTable({ logs }: { logs: AuditLogDto[] }) {
  const [selected, setSelected] = useState<AuditLogDto | null>(null);
  return (
    <>
      <Table className="table-fixed">
        <TableHeader>
          <tr>
            <TableHead className="w-[17%] px-5!">Waktu</TableHead>
            <TableHead className="w-[19%]">Pengguna</TableHead>
            <TableHead className="w-[23%]">Aktivitas</TableHead>
            <TableHead className="w-[20%]">Objek</TableHead>
            <TableHead>Rincian</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {logs.length === 0 && <TableEmptyRow colSpan={5} message="Tidak ada aktivitas yang cocok." />}
          {logs.map((log) => (
            <TableRow key={log.id} onClick={() => setSelected(log)}>
              <TableCell className="px-5! text-sm text-slate-700">{formatDateTime(log.createdAt)}</TableCell>
              <TableCell>
                <strong className="block text-sm font-bold text-slate-900">{log.actorName ?? "Tidak dikenal"}</strong>
                <span className="text-xs text-slate-500">{actorRoleLabel(log.actorRole)}</span>
              </TableCell>
              <TableCell className="text-sm font-semibold text-slate-900">{describeAction(log.action)}</TableCell>
              <TableCell className="text-sm break-words text-slate-700">{log.targetLabel ?? "-"}</TableCell>
              <TableCell className="text-sm text-slate-600">
                <span className="line-clamp-2 break-words">{describeDetailSummary(log) || "-"}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {selected && <ActivityDetailModal log={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
