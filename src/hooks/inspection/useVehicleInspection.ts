// src/hooks/inspection/useVehicleInspection.ts
// State form BAP per unit. Data truk, sasis, supir & odometer dari armada; simpan lewat useBapPersistence (API).
import { useMemo, useState, type ChangeEvent } from "react";
import { useCurrentUser } from "@/hooks/auth";
import type { VehicleInspectionDto } from "@/types/apiDtos";
import type {
  BapFormState,
  BatteryCheckData,
  ComponentConditionStatus,
  InspectionTab,
  PhysicalCheckItem,
  PhysicalSectionFilter,
  ToolDocItem,
  UseVehicleInspectionProps,
  VehicleInspectionHeader,
} from "@/types/VehicleInspection";
import {
  buildBapHeader,
  createBapForm,
  getBapFormError,
  getBapGaps,
  getBapMetrics,
  getUnsavedParts,
  toBapForm,
  toBapPayload,
  toRevisionForm,
} from "@/utils/vehicleInspection";
import { useBapPersistence } from "./useBapPersistence";
import { useBapRevision } from "./useBapRevision";

const PHOTO_TYPES = new Set(["image/jpeg", "image/png"]);

/** Ubah satu item checklist berdasarkan id */
function patchItem<T extends { id: string }>(
  items: T[],
  id: string,
  patch: Partial<T>,
): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function useVehicleInspection({
  initialUnitCode,
  truckList,
  chassisList,
  isApi,
  notify,
  onSubmitted,
  revision,
  onRevisionDone,
}: UseVehicleInspectionProps) {
  const currentUser = useCurrentUser();
  const [activeTab, setActiveTab] = useState<InspectionTab>("HEADER");
  const [physicalSection, setPhysicalSection] =
    useState<PhysicalSectionFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedNumber, setSubmittedNumber] = useState<string | null>(null);

  const createHeader = (unitCode: string): VehicleInspectionHeader => {
    const truck =
      truckList.find((item) => item.unitCode === unitCode) ?? truckList[0];
    const chassis = chassisList.find(
      (item) => item.attachedHeadId === truck?.id,
    );
    return buildBapHeader(truck, chassis, currentUser);
  };

  const revisionApi = useBapRevision(revision ?? null, notify);
  const [form, setForm] = useState<BapFormState>(() =>
    revision
      ? toRevisionForm(
          revision,
          createHeader(revision.vehicle.code),
          revisionApi.originalPhotoUrl,
        )
      : createBapForm(createHeader(initialUnitCode)),
  );
  const { header } = form;
  const truck = truckList.find((item) => item.unitCode === header.unitCode);
  const chassis = chassisList.find((item) => item.attachedHeadId === truck?.id);
  const bap = useBapPersistence({ vehicleId: truck?.id, isApi, notify });

  const patchForm = (patch: Partial<BapFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  /** Form kosong untuk satu unit (ganti unit, reset, atau BAP berikutnya) */
  const startForm = (unitCode: string) => {
    setForm(createBapForm(createHeader(unitCode)));
    setSubmittedNumber(null);
    bap.closeDraft();
    setActiveTab("HEADER");
  };

  /** Mode revisi: kembali ke isi BAP semula, bukan form kosong */
  const handleResetForm = () => {
    if (!revision) {
      startForm(header.unitCode);
      return;
    }
    setForm(
      toRevisionForm(
        revision,
        createHeader(revision.vehicle.code),
        revisionApi.originalPhotoUrl,
      ),
    );
    setActiveTab("HEADER");
  };

  const resumeDraft = (draft: VehicleInspectionDto) => {
    const { photo } = bap.openDraft(draft);
    setForm(
      toBapForm(draft, createHeader(draft.vehicle.code), photo?.url ?? null),
    );
    setSubmittedNumber(null);
    setActiveTab("HEADER");
  };

  const updateToolDoc = (id: string, patch: Partial<ToolDocItem>) => {
    setForm((prev) => ({
      ...prev,
      toolDocs: patchItem(prev.toolDocs, id, patch),
    }));
  };

  const updatePhysicalCheck = (
    id: string,
    patch: Partial<PhysicalCheckItem>,
  ) => {
    setForm((prev) => ({
      ...prev,
      physicalChecks: patchItem(prev.physicalChecks, id, patch),
    }));
  };

  /** Item yang sudah ditandai rusak/hilang tidak ditimpa */
  const setAllPhysicalChecksGood = () => {
    setForm((prev) => ({
      ...prev,
      physicalChecks: prev.physicalChecks.map((item) =>
        item.status === null ? { ...item, status: "B" as const } : item,
      ),
    }));
  };

  const handleDriverPhotoCapture = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    if (!PHOTO_TYPES.has(file.type)) {
      notify("warning", "Foto tidak didukung", "Pakai foto JPG atau PNG.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => patchForm({ driverPhotoUrl: reader.result as string });
    reader.readAsDataURL(file);
  };

  const physicalChecks = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return form.physicalChecks.filter(
      (item) =>
        (physicalSection === "ALL" || item.section === physicalSection) &&
        item.name.toLowerCase().includes(keyword),
    );
  }, [form.physicalChecks, physicalSection, searchQuery]);

  /** Simpan isian ke draft BE; null = belum valid atau ditolak */
  const persist = async () => {
    const problem = getBapFormError(form, new Date());
    if (problem || !truck) {
      notify("warning", "BAP belum bisa disimpan", problem ?? "Pilih unit dulu.");
      return null;
    }
    const saved = await bap.saveDraft({
      payload: toBapPayload(form, truck.id, chassis?.id),
      photoUrl: form.driverPhotoUrl,
    });
    if (saved) {
      patchForm({ driverPhotoUrl: saved.photo?.url ?? null });
    }
    return saved;
  };

  const handleSaveDraft = async () => {
    const saved = await persist();
    if (!saved) {
      return;
    }
    const unsaved = getUnsavedParts(form);
    notify(
      unsaved.length > 0 ? "warning" : "success",
      `Draft ${saved.number} tersimpan`,
      unsaved.length > 0
        ? `Belum ikut tersimpan: ${unsaved.join(", ")}.`
        : undefined,
    );
  };

  const finishSubmit = (bapNumber: string) => {
    setSubmittedNumber(bapNumber);
    onSubmitted?.(header.unitCode, bapNumber, header.inspectionDate);
  };

  /** Mode revisi: simpan dengan alasan; true = tersimpan */
  const handleSaveRevision = async (reason: string): Promise<boolean> => {
    const problem = getBapFormError(form, new Date());
    if (problem) {
      notify("warning", "Revisi belum bisa disimpan", problem);
      return false;
    }
    const revised = await revisionApi.saveRevision(form, reason);
    if (!revised) {
      return false;
    }
    notify(
      "success",
      `${revised.inspectionNumber} direvisi`,
      revision?.status === "APPROVED"
        ? "Perlu disetujui ulang oleh Kepala Mekanik."
        : "Perubahan tercatat di riwayat aktivitas.",
    );
    onRevisionDone?.();
    return true;
  };

  const handleSubmitInspection = async () => {
    const [gap] = getBapGaps(form);
    if (gap) {
      notify("warning", "BAP belum lengkap", `${gap.text} belum diisi.`);
      setActiveTab(gap.tab);
      return;
    }
    if (!isApi) {
      finishSubmit(`BAP-${header.unitCode}-${Date.now().toString().slice(-6)}`);
      return;
    }
    const saved = await persist();
    const submitted = saved && (await bap.submitDraft(saved));
    if (submitted) {
      bap.closeDraft();
      finishSubmit(submitted.inspectionNumber);
      notify(
        "success",
        `${submitted.inspectionNumber} terkirim`,
        "Menunggu persetujuan Kepala Mekanik.",
      );
    }
  };

  return {
    activeTab,
    setActiveTab,
    physicalSection,
    setPhysicalSection,
    searchQuery,
    setSearchQuery,
    form,
    truck,
    truckOptions: truckList.map((item) => ({
      value: item.unitCode,
      label: `${item.unitCode} • ${item.plateNumber} (${item.brand})`,
      subLabel: `Supir: ${item.driver} • ${item.capacity}`,
    })),
    updateHeader: (patch: Partial<VehicleInspectionHeader>) =>
      setForm((prev) => ({ ...prev, header: { ...prev.header, ...patch } })),
    selectTruck: startForm,
    updateToolDocStatus: (id: string, status: ToolDocItem["status"]) =>
      updateToolDoc(id, { status }),
    updateToolDocExpiry: (id: string, expiryDate: string) =>
      updateToolDoc(id, { expiryDate }),
    updateToolDocNotes: (id: string, notes: string) =>
      updateToolDoc(id, { notes }),
    physicalChecks,
    updatePhysicalCheckStatus: (id: string, status: ComponentConditionStatus) =>
      updatePhysicalCheck(id, { status }),
    updatePhysicalCheckNotes: (id: string, notes: string) =>
      updatePhysicalCheck(id, { notes }),
    setAllPhysicalChecksGood,
    updateBattery: (patch: Partial<BatteryCheckData>) =>
      setForm((prev) => ({ ...prev, battery: { ...prev.battery, ...patch } })),
    handleDriverPhotoCapture,
    removeDriverPhoto: () => patchForm({ driverPhotoUrl: null }),
    setOverallNotes: (overallNotes: string) => patchForm({ overallNotes }),
    metrics: getBapMetrics(form),
    submittedNumber,
    isSaving: bap.isSaving || revisionApi.isSaving,
    draftNumber: revision?.inspectionNumber ?? bap.draft?.number ?? null,
    resumableDraft: submittedNumber || revision ? null : bap.resumableDraft,
    revision: revision ?? null,
    handleSaveRevision,
    cancelRevision: () => onRevisionDone?.(),
    resumeDraft,
    handleSaveDraft,
    handleSubmitInspection,
    handleResetForm,
  };
}
