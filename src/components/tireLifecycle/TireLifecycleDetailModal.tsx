// src/components/tireLifecycle/TireLifecycleDetailModal.tsx
import { getConditionText } from "@/utils/tireManagement";
import {
  Calendar,
  Truck,
  Sparkles,
  Gavel,
  Flame,
  Banknote,
  Clock,
  User,
  Gauge,
} from "lucide-react";
import { Modal, Button, Badge } from "@/components/common";
import { usePermissions } from "@/hooks/auth";
import { getTireCasingBadge } from "@/constants/tireInventory";
import {
  TIRE_EVENT_CONFIGS,
  getTireEventBadge,
  getTireLifecycleStatusBadge,
} from "@/constants/tireLifecycle";
import type { TireLifecycleDetailModalProps } from "@/types/TireLifecycleView";

/**
 * Modal Paspor & Timeline Lengkap Sejarah Hidup Ban (MOM 23-11-2026 #7)
 */
export default function TireLifecycleDetailModal({
  isOpen,
  onClose,
  record,
  canViewFinancials,
  onOpenDisposalModal,
}: TireLifecycleDetailModalProps) {
  const { canDisposeTire } = usePermissions();
  if (!isOpen || !record) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      title={
        <div className="flex flex-wrap items-center gap-2">
          <span>Paspor Historical Unit Ban • {record.serialNumber}</span>
          {getTireLifecycleStatusBadge(record.currentLocationStatus)}
        </div>
      }
      description={`${record.brand} (${record.size}) • Tahun Pembuatan ${record.productionYear}`}
      footer={
        <div className="flex items-center justify-between w-full pt-2">
          {!record.finalDisposition ? (
            canDisposeTire ? (
              <Button
                variant="danger"
                size="sm"
                icon={Gavel}
                onClick={() => {
                  onClose();
                  onOpenDisposalModal(record);
                }}>
                Tetapkan Status Akhir (Dimusnahkan / Dijual)
              </Button>
            ) : (
              <span className="text-[11px] font-semibold text-slate-500">
                Penetapan status akhir oleh Kepala Mekanik / Admin Gudang /
                Finance
              </span>
            )
          ) : (
            <span className="text-[11px] font-bold text-slate-500">
              Siklus hidup ban ini telah ditutup (
              {record.finalDisposition === "SOLD"
                ? "Dijual"
                : "Diafkirkan / Dimusnahkan"}
              )
            </span>
          )}
          <Button variant="outline" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }>
      <div className="space-y-4 text-xs">
        {/* 1. Ringkasan Identitas, Awal Pemasangan & Kondisi Terakhir */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Kartu A: Identitas Pembelian */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Sparkles size={12} className="text-blue-600" />
              Identitas &amp; Pembelian
            </span>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Merk:</span>
                <strong className="text-slate-900">{record.brand}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tahun Buat:</span>
                <strong className="text-slate-900">
                  {record.productionYear}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waktu Beli:</span>
                <strong className="text-slate-900">
                  {record.purchaseDate}
                </strong>
              </div>
              {canViewFinancials && record.purchasePrice && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Harga Beli:</span>
                  <strong className="text-slate-900">
                    Rp {record.purchasePrice.toLocaleString("id-ID")}
                  </strong>
                </div>
              )}
            </div>
          </div>

          {/* Kartu B: Pemasangan & Kondisi Awal */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 flex items-center gap-1">
              <Truck size={12} />
              Pemakaian &amp; Kondisi Awal
            </span>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">Nopol Pengguna Awal:</span>
                <strong className="text-slate-900">
                  {record.initialPlateNumber || "Belum Dipasang"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Posisi Awal:</span>
                <strong className="text-blue-800">
                  {record.initialPosition || "-"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Kondisi Awal:</span>
                <strong className="text-emerald-700">
                  {record.initialPhysicalPercent !== null
                    ? `${record.initialPhysicalPercent}%`
                    : "-"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tgl Pasang Awal:</span>
                <strong className="text-slate-900">
                  {record.initialInstallDate || "-"}
                </strong>
              </div>
            </div>
          </div>

          {/* Kartu C: Status Terakhir */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Gauge size={12} className="text-emerald-600" />
              Status Terakhir Ban
            </span>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Casing Terakhir:</span>
                {getTireCasingBadge(record.currentRetreadStatus)}
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fisik / Tambalan:</span>
                <strong className="text-slate-900">
                  {getConditionText(record.sourceTire)} • {record.totalPunctures}x Bocor
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Akumulasi KM:</span>
                <strong className="text-slate-900">
                  {record.accumulatedKm.toLocaleString("id-ID")} KM
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Inspeksi Terakhir:</span>
                <strong className="text-slate-900">
                  {record.lastInspectionDate || "-"}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Kartu Status Akhir (Jika sudah SCRAPPED atau SOLD) */}
        {record.finalDisposition && (
          <div
            className={`rounded-xl border p-3.5 flex flex-wrap items-start justify-between gap-3 ${
              record.finalDisposition === "SOLD"
                ? "border-purple-200 bg-purple-50/70 text-purple-950"
                : "border-rose-200 bg-rose-50/70 text-rose-950"
            }`}>
            <div className="flex items-start gap-2.5">
              <div
                className={`grid h-9 w-9 place-items-center rounded-xl shrink-0 ${
                  record.finalDisposition === "SOLD"
                    ? "bg-purple-600 text-white"
                    : "bg-rose-600 text-white"
                }`}>
                {record.finalDisposition === "SOLD" ? (
                  <Banknote size={18} />
                ) : (
                  <Flame size={18} />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-xs font-black">
                    Status Akhir:{" "}
                    {record.finalDisposition === "SOLD"
                      ? "DIJUAL"
                      : "DIAFKIRKAN / DIMUSNAHKAN"}
                  </strong>
                  <Badge variant="neutral" className="text-[10px]">
                    {record.disposedAt || "-"}
                  </Badge>
                </div>
                <p className="text-[11px] mt-1 leading-relaxed">
                  {record.disposalReason}
                </p>
                {record.finalDisposition === "SOLD" && (
                  <p className="text-[11px] font-bold mt-1">
                    Pembeli: {record.buyerName || "-"}
                    {canViewFinancials && record.salePrice
                      ? ` • Nilai Penjualan: Rp ${record.salePrice.toLocaleString("id-ID")}`
                      : ""}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. Timeline Kronologis Peristiwa Ban */}
        <div className="rounded-xl border border-slate-200 p-3.5 space-y-3 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h4 className="font-black text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Clock size={13} className="text-blue-600" />
              Kronologi Peristiwa Ban (Timeline Lengkap)
            </h4>
            <Badge variant="info">{record.events.length} Kejadian</Badge>
          </div>

          <div className="space-y-3 relative pl-4 border-l-2 border-slate-200 ml-2">
            {record.events.map((evt) => {
              const cfg = TIRE_EVENT_CONFIGS[evt.eventType];
              const IconComp = cfg.icon;
              return (
                <div key={evt.id} className="relative pl-4">
                  <span
                    className={`absolute -left-[25px] top-0.5 grid h-6 w-6 place-items-center rounded-full border shadow-2xs ${cfg.iconBg}`}>
                    <IconComp size={12} />
                  </span>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {getTireEventBadge(evt.eventType)}
                        {evt.plateNumberSnapshot && (
                          <Badge variant="neutral" className="text-[10px]">
                            {evt.plateNumberSnapshot}
                            {evt.toPosition ? ` • ${evt.toPosition}` : ""}
                          </Badge>
                        )}
                        {evt.retreadStatusAfter && (
                          <span className="text-[10px] font-bold text-blue-700">
                            [{evt.retreadStatusAfter}]
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                        <Calendar size={10} /> {evt.eventDate}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-800 font-medium leading-relaxed">
                      {evt.notes}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 pt-0.5">
                      <span className="flex items-center gap-1">
                        <User size={10} /> {evt.actorName}
                      </span>
                      {evt.odometerKm !== undefined && (
                        <span>
                          Odo: {evt.odometerKm.toLocaleString("id-ID")} KM
                        </span>
                      )}
                      {evt.physicalPercent !== undefined && (
                        <span>Fisik: {evt.physicalPercent}%</span>
                      )}
                      {canViewFinancials && evt.amount !== undefined && (
                        <span className="font-bold text-slate-700">
                          Nominal: Rp {evt.amount.toLocaleString("id-ID")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
