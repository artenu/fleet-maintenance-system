// src/components/userManagement/UsersPanel.tsx
import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { Button, DataStatus, SearchInput } from "@/components/common";
import { useCurrentUser } from "@/hooks/auth";
import { useUsersQuery } from "@/hooks/queries";
import type { UserDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { groupByDivision } from "@/utils/userManagement";
import DivisionUsersTable from "./DivisionUsersTable";
import UserFormModal from "./UserFormModal";

type Editing = { user: UserDto | null } | null;

/** Pengguna per divisi (Admin Sistem) */
export default function UsersPanel({ notify }: { notify: Notify }) {
  const currentUser = useCurrentUser();
  const query = useUsersQuery(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const users = useMemo(() => query.data ?? [], [query.data]);
  const groups = useMemo(() => groupByDivision(users, search), [users, search]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari nama, email, atau NIK…" className="max-w-[420px]" />
        <Button variant="primary" icon={UserPlus} onClick={() => setEditing({ user: null })}>
          Tambah pengguna
        </Button>
      </div>
      <DataStatus isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />
      {query.data &&
        groups.map((group) => (
          <DivisionUsersTable key={group.division.id} group={group} onSelect={(user) => setEditing({ user })} />
        ))}
      {query.data && groups.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">Tidak ada pengguna yang cocok dengan “{search}”.</p>
      )}
      {editing && (
        <UserFormModal
          key={editing.user?.id ?? "new"}
          user={editing.user}
          users={users}
          currentUserId={currentUser.id}
          notify={notify}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
