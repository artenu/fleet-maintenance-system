// src/components/userManagement/DivisionUsersTable.tsx
import { ChevronRight } from "lucide-react";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/common";
import type { UserDto } from "@/types/apiDtos";
import { positionLabel, positionOf } from "@/utils/auth";
import { formatDateTime, type DivisionGroup } from "@/utils/userManagement";

interface DivisionUsersTableProps {
  group: DivisionGroup;
  onSelect: (user: UserDto) => void;
}

function UserRow({ user, onSelect }: { user: UserDto; onSelect: (user: UserDto) => void }) {
  const isActive = user.status === "ACTIVE";
  const position = positionLabel(user.role);
  return (
    <TableRow onClick={() => onSelect(user)} className={`h-[60px] ${isActive ? "" : "opacity-60"}`}>
      <TableCell className="px-5!">
        <strong className="block text-[15px] font-extrabold text-slate-900">{user.name}</strong>
        <span className="text-xs text-slate-500">{user.email}</span>
      </TableCell>
      <TableCell>
        {position ? (
          <Badge variant={positionOf(user.role) === "HEAD" ? "purple" : "neutral"}>{position}</Badge>
        ) : (
          <span className="text-sm text-slate-500">-</span>
        )}
      </TableCell>
      <TableCell className="text-sm text-slate-700">{user.poolLocation || "-"}</TableCell>
      <TableCell>
        <Badge variant={isActive ? "success" : "neutral"}>{isActive ? "Aktif" : "Nonaktif"}</Badge>
      </TableCell>
      <TableCell className="text-sm text-slate-700">
        {user.lastActivityAt ? formatDateTime(user.lastActivityAt) : "Belum pernah"}
      </TableCell>
      <TableCell className="text-right text-slate-400">
        <ChevronRight size={18} />
      </TableCell>
    </TableRow>
  );
}

/** Satu divisi: siapa Kepala, siapa staf, aktivitas terakhir */
export default function DivisionUsersTable({ group, onSelect }: DivisionUsersTableProps) {
  const { division, users, isMissingHead } = group;
  return (
    <section className="space-y-2">
      <div className="flex items-baseline gap-3">
        <h2 className="text-base font-extrabold text-slate-900">
          {division.label} <span className="font-semibold text-slate-500">({users.length})</span>
        </h2>
        {isMissingHead && (
          <span className="text-sm font-semibold text-amber-700">Belum ada Kepala, sementara Admin Sistem yang memutuskan</span>
        )}
      </div>
      {users.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">Belum ada pengguna.</p>
      ) : (
        <Table className="table-fixed">
          <TableHeader>
            <tr>
              <TableHead className="w-[32%] px-5!">Nama</TableHead>
              <TableHead className="w-[12%]">Jabatan</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead className="w-[12%]">Status</TableHead>
              <TableHead className="w-[19%]">Aktivitas terakhir</TableHead>
              <TableHead className="w-12" />
            </tr>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <UserRow key={user.id} user={user} onSelect={onSelect} />
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
