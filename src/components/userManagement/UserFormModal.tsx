// src/components/userManagement/UserFormModal.tsx
import { useState, type SubmitEvent } from "react";
import { Button, Modal } from "@/components/common";
import { FormInput } from "@/components/forms";
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from "@/hooks/mutations";
import type { UserDto } from "@/types/apiDtos";
import { ROLE_LABELS } from "@/types/auth/auth";
import type { Notify } from "@/types/SparepartView";
import type { UserFormValues } from "@/types/UserManagementView";
import { positionOf } from "@/utils/auth";
import {
  EMPTY_USER_FORM,
  MIN_PASSWORD_LENGTH,
  toUserForm,
} from "@/utils/userManagement";
import DivisionRoleField from "./DivisionRoleField";
import UserAccountActions from "./UserAccountActions";
import { isStaleDataError } from "@/lib/api-client";

interface UserFormModalProps {
  /** null = pengguna baru */
  user: UserDto | null;
  users: UserDto[];
  currentUserId: string;
  notify: Notify;
  onClose: () => void;
}

/** Tambah / ubah pengguna: data diri, divisi & jabatan, password, aktif / nonaktif */
export default function UserFormModal({
  user,
  users,
  currentUserId,
  notify,
  onClose,
}: UserFormModalProps) {
  const create = useCreateUserMutation();
  const update = useUpdateUserMutation();
  const [form, setForm] = useState<UserFormValues>(
    user ? toUserForm(user) : EMPTY_USER_FORM,
  );
  const isSelf = user?.id === currentUserId;
  const otherHead =
    positionOf(form.role) === "HEAD"
      ? users.find(
          (item) =>
            item.id !== user?.id &&
            item.status === "ACTIVE" &&
            item.role === form.role,
        )
      : undefined;

  const set = <K extends keyof UserFormValues>(
    key: K,
    value: UserFormValues[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const isValid =
    Boolean(form.name.trim() && form.email.trim()) &&
    (user !== null || form.password.length >= MIN_PASSWORD_LENGTH);

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isValid) {
      return;
    }
    const profile = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      nik: form.nik.trim(),
      poolLocation: form.poolLocation.trim(),
    };
    const result = {
      onSuccess: (saved: UserDto) => {
        notify("success", `${saved.name} disimpan`, ROLE_LABELS[saved.role]);
        onClose();
      },
      onError: (error: Error) => {
        notify("warning", "Pengguna gagal disimpan", error.message);
        if (isStaleDataError(error)) {
          onClose();
        }
      },
    };
    if (user) {
      update.mutate(
        {
          id: user.id,
          payload: { ...profile, expectedUpdatedAt: user.updatedAt },
        },
        result,
      );
    } else {
      create.mutate({ ...profile, password: form.password }, result);
    }
  };

  const footer = (
    <div className="flex justify-end gap-2">
      <Button variant="outline" type="button" onClick={onClose}>
        Batal
      </Button>
      <Button
        variant="primary"
        type="submit"
        form="user-form"
        isLoading={create.isPending || update.isPending}
        disabled={!isValid}>
        Simpan
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={user ? `Ubah ${user.name}` : "Tambah pengguna"}
      description={
        user
          ? ROLE_LABELS[user.role]
          : "Pengguna bisa langsung masuk dengan email dan password ini."
      }
      size="2xl"
      footer={footer}>
      <div className="space-y-5">
        <form id="user-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Nama"
              value={form.name}
              maxLength={120}
              onChange={(e) => set("name", e.target.value)}
              required
            />
            <FormInput
              label="Email (untuk masuk)"
              type="email"
              autoComplete="off"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              required
            />
            <FormInput
              label="NIK"
              value={form.nik}
              maxLength={50}
              onChange={(e) => set("nik", e.target.value)}
            />
            <FormInput
              label="Lokasi"
              placeholder="mis. Pool Cakung"
              value={form.poolLocation}
              maxLength={120}
              onChange={(e) => set("poolLocation", e.target.value)}
            />
            {!user && (
              <FormInput
                label="Password awal"
                type="password"
                autoComplete="new-password"
                helperText={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                required
              />
            )}
          </div>
          <DivisionRoleField
            role={form.role}
            disabled={isSelf}
            onChange={(role) => set("role", role)}
          />
          {isSelf && (
            <p className="text-sm text-slate-500">
              Role akun sendiri hanya bisa diubah oleh Admin lain.
            </p>
          )}
          {otherHead && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              {otherHead.name} juga {ROLE_LABELS[form.role]}. Keduanya akan
              sama-sama bisa memutuskan.
            </p>
          )}
        </form>
        {user && (
          <UserAccountActions
            user={user}
            isSelf={isSelf}
            notify={notify}
            onDone={onClose}
          />
        )}
      </div>
    </Modal>
  );
}
