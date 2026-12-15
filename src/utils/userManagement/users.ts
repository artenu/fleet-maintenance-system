// src/utils/userManagement/users.ts
import type { UserDto } from "@/types/apiDtos";
import type { UserFormValues } from "@/types/UserManagementView";
import { DIVISIONS, divisionOf, positionOf, type Division } from "@/utils/auth";

export const MIN_PASSWORD_LENGTH = 8;

export interface DivisionGroup {
  division: Division;
  users: UserDto[];
  /** Divisi punya jabatan Kepala tetapi belum ada yang aktif */
  isMissingHead: boolean;
}

const isActive = (user: UserDto): boolean => user.status === "ACTIVE";

/** Yang aktif dulu, Kepala paling atas, lalu nama */
function compareUsers(a: UserDto, b: UserDto): number {
  const rank = (user: UserDto): number =>
    (isActive(user) ? 0 : 2) + (positionOf(user.role) === "HEAD" ? 0 : 1);
  return rank(a) - rank(b) || a.name.localeCompare(b.name);
}

function matches(user: UserDto, search: string): boolean {
  const needle = search.trim().toLowerCase();
  return [user.name, user.email, user.nik ?? ""].some((text) =>
    text.toLowerCase().includes(needle),
  );
}

/** Pengguna per divisi (saat mencari, divisi tanpa hasil disembunyikan) */
export function groupByDivision(
  users: UserDto[],
  search: string,
): DivisionGroup[] {
  return DIVISIONS.map((division) => {
    const members = users.filter((user) => divisionOf(user.role) === division);
    const hasHead = members.some(
      (user) => isActive(user) && user.role === division.headRole,
    );
    return {
      division,
      users: members.filter((user) => matches(user, search)).sort(compareUsers),
      isMissingHead: division.headRole !== null && !hasHead,
    };
  }).filter((group) => !search.trim() || group.users.length > 0);
}

export const EMPTY_USER_FORM: UserFormValues = {
  name: "",
  email: "",
  role: "FINANCE",
  nik: "",
  poolLocation: "",
  password: "",
};

export function toUserForm(user: UserDto): UserFormValues {
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    nik: user.nik ?? "",
    poolLocation: user.poolLocation ?? "",
    password: "",
  };
}
