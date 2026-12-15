// src/components/userManagement/UserAccountActions.tsx
import { useState, type FormEvent } from "react";
import { KeyRound, UserCheck, UserX } from "lucide-react";
import { Button } from "@/components/common";
import { FormInput } from "@/components/forms";
import { useResetPasswordMutation, useSetUserActiveMutation } from "@/hooks/mutations";
import type { UserDto } from "@/types/apiDtos";
import type { Notify } from "@/types/SparepartView";
import { MIN_PASSWORD_LENGTH } from "@/utils/userManagement";

interface UserAccountActionsProps {
  user: UserDto;
  isSelf: boolean;
  notify: Notify;
  onDone: () => void;
}

type OpenPanel = "password" | "deactivate" | null;

/** Ganti password & aktif / nonaktif. Pengguna tidak pernah dihapus supaya riwayatnya tetap ada. */
export default function UserAccountActions({ user, isSelf, notify, onDone }: UserAccountActionsProps) {
  const resetPassword = useResetPasswordMutation();
  const setActive = useSetUserActiveMutation();
  const [panel, setPanel] = useState<OpenPanel>(null);
  const [password, setPassword] = useState("");
  const isActive = user.status === "ACTIVE";

  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      return;
    }
    resetPassword.mutate(
      { id: user.id, password },
      {
        onSuccess: () => {
          notify("success", `Password ${user.name} diganti`, "Semua sesinya ditutup; masuk lagi dengan password baru.");
          onDone();
        },
        onError: (error) => notify("warning", "Password gagal diganti", error.message),
      },
    );
  };

  const changeStatus = () =>
    setActive.mutate(
      { id: user.id, isActive: !isActive },
      {
        onSuccess: () => {
          notify("success", `${user.name} ${isActive ? "dinonaktifkan" : "diaktifkan"}`);
          onDone();
        },
        onError: (error) => notify("warning", "Status gagal diubah", error.message),
      },
    );

  return (
    <div className="space-y-3 border-t border-slate-100 pt-4">
      <span className="block text-xs font-bold text-slate-700">Akun</span>
      <div className="flex gap-2">
        <Button variant="outline" icon={KeyRound} onClick={() => setPanel("password")}>
          Ganti password
        </Button>
        {isActive && !isSelf && (
          <Button variant="outline" icon={UserX} onClick={() => setPanel("deactivate")}>
            Nonaktifkan
          </Button>
        )}
        {!isActive && (
          <Button variant="outline" icon={UserCheck} isLoading={setActive.isPending} onClick={changeStatus}>
            Aktifkan lagi
          </Button>
        )}
      </div>
      {panel === "password" && (
        <form onSubmit={submitPassword} className="flex items-end gap-3 rounded-xl border border-slate-200 p-4">
          <FormInput
            label={`Password baru (minimal ${MIN_PASSWORD_LENGTH} karakter)`}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            variant="primary"
            type="submit"
            className="h-10 shrink-0"
            isLoading={resetPassword.isPending}
            disabled={password.length < MIN_PASSWORD_LENGTH}>
            Simpan password
          </Button>
        </form>
      )}
      {panel === "deactivate" && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-900">
            {user.name} langsung keluar dan tidak bisa masuk lagi. Riwayatnya tetap tersimpan.
          </p>
          <Button variant="danger" className="shrink-0" isLoading={setActive.isPending} onClick={changeStatus}>
            Ya, nonaktifkan
          </Button>
        </div>
      )}
    </div>
  );
}
