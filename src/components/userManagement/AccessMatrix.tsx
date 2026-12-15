// src/components/userManagement/AccessMatrix.tsx
import { Fragment } from "react";
import { Check } from "lucide-react";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/common";
import { hasPermission } from "@/utils/auth";
import { ACCESS_COLUMNS, ACCESS_GROUPS, type AccessRow } from "@/utils/userManagement";

function AccessTableRow({ row }: { row: AccessRow }) {
  return (
    <TableRow>
      <TableCell className="px-5! text-sm text-slate-800">
        {row.label} {row.isDecision && <Badge variant="purple">Keputusan</Badge>}
      </TableCell>
      {ACCESS_COLUMNS.map((column) => (
        <TableCell key={column.role} className="text-center">
          {hasPermission(column.role, row.permission) ? (
            <Check size={18} className="mx-auto text-emerald-600" aria-label="Boleh" />
          ) : (
            <span className="text-slate-300" aria-label="Tidak boleh">
              –
            </span>
          )}
        </TableCell>
      ))}
    </TableRow>
  );
}

/** Role & hak akses: apa yang boleh dilakukan tiap divisi dan jabatan */
export default function AccessMatrix() {
  return (
    <div className="space-y-4">
      <Table className="table-fixed">
        <TableHeader>
          <tr>
            <TableHead className="w-[34%] px-5!">Hak akses</TableHead>
            {ACCESS_COLUMNS.map((column) => (
              <TableHead key={column.role} className="text-center">
                {column.label}
              </TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {ACCESS_GROUPS.map((group) => (
            <Fragment key={group.title}>
              <tr className="bg-slate-50">
                <td colSpan={ACCESS_COLUMNS.length + 1} className="px-5 py-2.5 text-sm font-extrabold text-slate-900">
                  {group.title}
                </td>
              </tr>
              {group.rows.map((row) => (
                <AccessTableRow key={row.label} row={row} />
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>Selama belum ada Kepala Gudang aktif, staf gudang boleh mengajukan PO dan mencatat stok opname.</li>
        <li>Yang menyetujui PO tidak boleh mencatat pembayaran PO itu sendiri, kecuali Admin Sistem.</li>
        <li>Semua pengguna bisa melihat data ban, truk, dan stok. Harga hanya untuk Finance, Direktur, dan Admin Sistem.</li>
      </ul>
    </div>
  );
}
