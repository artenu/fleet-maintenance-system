// src/components/userManagement/DivisionRoleField.tsx
import { FilterChips, type FilterChipItem } from "@/components/common";
import type { UserRole } from "@/types/auth/auth";
import {
  DIVISIONS,
  divisionOf,
  positionOf,
  roleFor,
  type DivisionId,
  type DivisionPosition,
} from "@/utils/auth";

interface DivisionRoleFieldProps {
  role: UserRole;
  disabled?: boolean;
  onChange: (role: UserRole) => void;
}

const DIVISION_CHIPS: FilterChipItem<DivisionId>[] = DIVISIONS.map(
  ({ id, label }) => ({ id, label }),
);

const POSITION_CHIPS: FilterChipItem<DivisionPosition>[] = [
  { id: "HEAD", label: "Kepala" },
  { id: "STAFF", label: "Staf" },
];

/** Pilih divisi lalu jabatan; penjelasan tugasnya tampil di bawah */
export default function DivisionRoleField({
  role,
  disabled = false,
  onChange,
}: DivisionRoleFieldProps) {
  const division = divisionOf(role);
  const position = positionOf(role);
  const duty = position === "HEAD" ? division.headDuty : division.staffDuty;

  const changeDivision = (id: DivisionId) => {
    const next = DIVISIONS.find((item) => item.id === id);
    if (next && next !== division) {
      onChange(roleFor(next, "STAFF"));
    }
  };

  return (
    <fieldset disabled={disabled} className="space-y-3 disabled:opacity-60">
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-slate-700">Divisi</span>
        <FilterChips
          items={DIVISION_CHIPS}
          activeId={division.id}
          onChange={changeDivision}
        />
      </div>
      {division.headRole && (
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-700">Jabatan</span>
          <FilterChips
            items={POSITION_CHIPS}
            activeId={position}
            onChange={(next) => onChange(roleFor(division, next))}
          />
        </div>
      )}
      <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{duty}</p>
    </fieldset>
  );
}
