// src/views/UserManagementView.tsx
import { useState } from "react";
import { Container } from "@/components/layout";
import { Tabs, type TabItem } from "@/components/common";
import { PageIntro } from "@/components/sparepart";
import { AccessMatrix, ActivityLogPanel, UsersPanel } from "@/components/userManagement";
import { usePermissions } from "@/hooks/auth";
import type { Notify } from "@/types/SparepartView";
import type { UserManagementTab } from "@/types/UserManagementView";

/** Pengaturan → Manajemen Pengguna: pengguna per divisi (Admin), log aktivitas, hak akses */
export default function UserManagementView({ notify }: { notify: Notify }) {
  const { canManageUsers } = usePermissions();
  const [tab, setTab] = useState<UserManagementTab>(canManageUsers ? "users" : "activity");
  const tabs: TabItem<UserManagementTab>[] = [
    ...(canManageUsers ? [{ id: "users" as const, label: "Pengguna" }] : []),
    { id: "activity", label: "Log aktivitas" },
    { id: "access", label: "Role & hak akses" },
  ];

  return (
    <Container className="flex flex-col gap-5 pb-12 animate-in fade-in duration-200">
      <PageIntro title="Manajemen Pengguna">
        Tiap divisi punya Kepala yang memutuskan dan staf yang mencatat. Semua perubahan tersimpan dengan nama dan role pelakunya.
      </PageIntro>
      <Tabs items={tabs} activeId={tab} onChange={setTab} />
      {tab === "users" && canManageUsers && <UsersPanel notify={notify} />}
      {tab === "activity" && <ActivityLogPanel notify={notify} />}
      {tab === "access" && <AccessMatrix />}
    </Container>
  );
}
